import assert from 'node:assert/strict';
import { openSession, startPortal } from '../helpers/portal-browser.mjs';

const portal = await startPortal();
const button = (page, name) => page.getByRole('button', { name, exact: typeof name === 'string' });
const focused = element => element.evaluate(node => node === document.activeElement);

async function checkPreview(path, permissions, check) {
  const session = await openSession(portal, { permissions: ['dashboard.read', ...permissions] });
  const { page } = session;
  await session.signIn(path);
  await page.waitForURL('**/#/' + path);
  await page.getByText('Sample data', { exact: true }).first().waitFor();
  await check(page);
  assert.doesNotMatch(await page.locator('main').innerText(), /private@example.test|Secret emergency contact|Save demo changes/);
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await session.assertIsolation();
  await session.context.close();
  console.log('PASS restricted ' + path + ' preview');
}

async function invitation() {
  let accepted = 0, passwords = 0;
  const session = await openSession(portal, { active: false, onboarding: true }, {
    allowed: ['PUT /auth/v1/user', 'POST /rest/v1/rpc/accept_staff_invitation'],
    respond({ method, path }) {
      if (method === 'PUT' && path === '/auth/v1/user') passwords++;
      if (path.endsWith('/accept_staff_invitation')) {
        if (++accepted === 1) return { status: 503, json: { message: 'Please retry account setup.' } };
        session.setAccess({ permissions: ['dashboard.read'] });
        return { status: 204 };
      }
    },
  });
  const { page } = session;
  await page.goto(portal.origin + '/#/accept-invitation');
  await page.getByRole('link', { name: 'Back to sign in' }).waitFor();
  assert.equal(await page.getByLabel('New password').count(), 0);
  await session.signIn();
  await page.getByRole('heading', { name: 'Complete your account setup' }).waitFor();
  await page.getByLabel('New password').fill('long-enough-password');
  const complete = button(page, 'Complete account setup');
  assert.ok(await complete.isDisabled());
  await page.getByRole('checkbox').check();
  await complete.click();
  await page.getByRole('alert').getByText('Please retry account setup.').waitFor();
  assert.equal(await page.getByLabel('New password').count(), 0);
  await complete.click();
  await page.waitForURL('**/#/dashboard');
  await page.getByRole('heading', { name: 'Employee dashboard' }).waitFor();
  assert.equal(passwords, 1, 'retry must not change an already accepted password');
  assert.equal(accepted, 2);
  await session.assertIsolation();
  await session.context.close();
  console.log('PASS unauthenticated invitation, account setup and acceptance retry');
}

try {
  await invitation();
  await checkPreview('employees', ['directory.read'], async page => {
    const details = button(page, /^View work details for /).first();
    await details.press('Enter');
    const dialog = page.getByRole('dialog');
    assert.doesNotMatch(await dialog.innerText(), /private@example.test|Emergency|Phone|Address/);
    await page.keyboard.press('Escape');
    assert.ok(await focused(details));
    await page.setViewportSize({ width: 320, height: 640 });
    await details.click();
    const box = await dialog.boundingBox();
    assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= 320 && box.y + box.height <= 640);
    assert.ok(await dialog.evaluate(node => node.scrollWidth <= node.clientWidth));
    await page.keyboard.press('Escape');
  });
  await checkPreview('profile', ['profile.self'], async page => {
    await page.getByText('staff@example.test', { exact: true }).first().waitFor();
    await button(page, 'Edit personal info').click();
    assert.ok(await button(page, 'Save changes').isDisabled());
    await page.keyboard.press('Escape');
  });
  await checkPreview('team', ['manager.workspace', 'team.read'], async page => {
    assert.equal(await page.locator('main a[href="#/team-tasks"], main a[href="#/attendance-exceptions"]').count(), 0);
    await page.setViewportSize({ width: 390, height: 844 });
    await button(page, /^View details for /).first().click();
    assert.doesNotMatch(await page.getByRole('dialog').innerText(), /private@example.test|Secret emergency contact|Save demo changes/);
    await page.keyboard.press('Escape');
  });
  await checkPreview('people-administration', ['hr.workspace', 'employee.read_private'], async page => {
    await button(page, /^View work details for /).first().click();
    await page.getByRole('dialog').waitFor();
    assert.equal(await button(page, 'Edit employment').count(), 0);
    await page.keyboard.press('Escape');
  });
  await checkPreview('employee-lifecycle', ['hr.workspace', 'employee.update_employment'], async page => {
    await button(page, 'Add staff member').click();
    const field = page.getByLabel('Staff number', { exact: true });
    assert.equal(await field.isEditable(), false);
    await field.press('Enter');
    assert.ok(await button(page, 'Save staff record').isDisabled());
    await page.keyboard.press('Escape');
  });
  await checkPreview('knowledge-base', ['support.workspace', 'knowledge.read'], async page => {
    await page.getByRole('article').waitFor();
    assert.equal(await button(page, 'Edit article preview').count(), 0);
  });
  for (const elevated of [false, true]) {
    await checkPreview('accounts', ['admin.workspace', 'account.read', ...(elevated ? ['account.invite', 'account.deactivate'] : [])], async page => {
      for (const [account, action] of [[/^View account for Mateo /, 'Send invitation'], ['View account for Maya Chen', 'Suspend access']]) {
        await button(page, account).click();
        await page.getByRole('dialog').waitFor();
        if (elevated) {
          await button(page, action).click();
          const confirmation = page.getByRole('dialog', { name: new RegExp('^' + action) });
          assert.ok(await button(confirmation, action).isDisabled());
          await page.keyboard.press('Escape');
        } else assert.equal(await button(page, action).count(), 0);
        await page.keyboard.press('Escape');
      }
    });
  }
  await checkPreview('roles-permissions', ['admin.workspace', 'role.assign'], async page => {
    const opener = button(page, /^Preview role assignment for /).first();
    await opener.press('Enter');
    assert.equal(await page.getByLabel('Reason for change').isEditable(), false);
    const review = button(page, 'Review assignment');
    await review.press('Enter');
    assert.ok(await button(page, 'Confirm role assignment').isDisabled());
    await page.keyboard.press('Escape');
    assert.ok(await focused(review));
    await page.keyboard.press('Escape');
    assert.ok(await focused(opener));
  });
} finally {
  await portal.close();
}
