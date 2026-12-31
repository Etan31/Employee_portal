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

async function inviteFromDirectory(page) {
  const invite = button(page.getByRole('region', { name: 'Account directory' }), 'Invite user');
  const picker = page.getByRole('dialog', { name: 'Invite user' });
  const review = page.getByRole('dialog', { name: 'Review invitation' });
  const send = button(review, 'Send invitation');
  const role = review.getByRole('combobox', { name: 'Access role' });
  const staff = { id: '00000000-0000-0000-0000-000000000002', name: 'New Staff', email: 'new@example.test' };
  const recovery = { id: '00000000-0000-0000-0000-000000000003', name: 'Alex Williams', email: 'alex@example.test' };
  let queue = { configured: false };
  let attempts = 0;
  await page.route('**/api/protected/invitations', route => {
    assert.equal(route.request().headers().authorization, 'Bearer test-token');
    return route.fulfill(queue ? { json: queue } : { status: 503 });
  });
  await invite.press('Enter');
  await button(picker, /Mateo Reyes/).click();
  assert.deepEqual(await role.locator('option').allTextContents(),
    ['Employee', 'Manager', 'HR Administrator', 'Support Agent', 'System Administrator']);
  await role.selectOption('admin');
  await review.getByText(/grant roles and change system settings/).waitFor();
  assert.ok(await send.isDisabled());
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  assert.ok(await focused(invite));

  await page.setViewportSize({ width: 320, height: 480 });
  queue = null;
  await invite.click();
  await picker.getByRole('alert').waitFor();
  queue = { configured: true, recipients: [] };
  await button(picker, 'Try again').click();
  await picker.getByText(/No pending invitations/).waitFor();
  await page.keyboard.press('Escape');

  queue = { configured: true, recipients: [staff] };
  await page.route('**/api/protected/invitations/directory', route => {
    assert.equal(route.request().headers().authorization, 'Bearer test-token');
    return route.fulfill({ json: { configured: true, accounts: [{
      id: staff.id, first_name: 'New', last_name: 'Staff', work_email: staff.email, employee_no: 'NX-1201',
      account_status: 'invited',
      staff_invitations: { state: 'sent', initial_role: 'manager' },
    }, {
      id: recovery.id, first_name: 'Alex', last_name: 'Williams',
      work_email: recovery.email, employee_no: 'NX-1202', account_status: 'invited',
      staff_invitations: { state: attempts === 3 ? 'sent' : 'requested', initial_role: 'hr_administrator' },
    }] } });
  });
  await page.route('**/api/protected/invitations/*/send', route => {
    const request = route.request();
    assert.equal(request.method(), 'POST');
    assert.equal(request.headers().authorization, 'Bearer test-token');
    assert.ok(request.url().endsWith('/' + (attempts < 2 ? staff.id : recovery.id) + '/send'));
    assert.deepEqual(request.postDataJSON(), { role: attempts < 2 ? 'manager' : 'hr_administrator' });
    attempts++;
    if (attempts === 1) return route.fulfill({ status: 502 });
    return route.fulfill({ json: { sent: attempts === 2, reconciled: attempts === 3 } });
  });
  await invite.click();
  const search = picker.getByRole('searchbox');
  await search.fill('Mateo');
  await picker.getByText(/No pending requests match/).waitFor();
  await search.fill('NEW@');
  await button(picker, /New Staff/).press('Enter');
  await review.getByText(staff.email).waitFor();
  assert.equal(await role.inputValue(), 'employee');
  await role.selectOption('manager');
  assert.ok(await review.evaluate(node => node.scrollWidth <= node.clientWidth));
  assert.equal(attempts, 0);
  await send.click();
  await review.getByRole('alert').waitFor();
  assert.equal(await role.inputValue(), 'manager');
  await send.click();
  await review.getByText(/Invitation sent/).waitFor();
  assert.ok(await role.isDisabled());
  await button(review, 'Done').click();
  assert.ok(await focused(invite));
  const details = page.getByRole('dialog', { name: 'New Staff' });
  await button(page, 'View account for New Staff').click();
  await details.locator('dt').filter({ hasText: 'Invited role' }).waitFor();
  await details.getByText('Manager', { exact: true }).waitFor();
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 1440, height: 960 });
  const table = page.getByRole('table', { name: 'Account directory' });
  await table.getByRole('columnheader', { name: 'Invited role' }).waitFor();
  const sent = table.getByRole('row', { name: /New Staff/ });
  await sent.getByRole('cell', { name: 'Manager', exact: true }).waitFor();
  await sent.getByRole('cell', { name: 'Sent', exact: true }).waitFor();
  const requested = table.getByRole('row', { name: /Alex Williams/ });
  await requested.getByRole('cell', { name: 'HR Administrator', exact: true }).waitFor();
  await requested.getByRole('cell', { name: 'Requested', exact: true }).waitFor();
  queue = { configured: true, recipients: [{ ...recovery, lockedRole: 'hr_administrator' }] };
  await invite.click();
  await button(picker, /Alex Williams/).click();
  assert.equal(await role.inputValue(), 'hr_administrator');
  assert.ok(await role.isDisabled());
  await send.click();
  await review.getByText(/No new email was sent/).waitFor();
  await button(review, 'Done').click();
  await requested.getByRole('cell', { name: 'Sent', exact: true }).waitFor();
  assert.equal(attempts, 3);
}

try {
  await invitation();
  await checkPreview('employees', ['directory.read'], async page => {
    const details = button(page, /^View contact for /).first();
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
  await checkPreview('accounts', ['admin.workspace', 'account.read', 'account.invite'], async page => {
    await button(page, /^View account for Mateo /).click();
    await button(page, 'Send invitation').click();
    const role = page.getByRole('combobox', { name: 'Access role' });
    assert.ok(await role.isDisabled());
    assert.deepEqual(await role.locator('option').allTextContents(), ['Employee']);
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
  });
  for (const elevated of [false, true]) {
    await checkPreview('accounts', ['admin.workspace', 'account.read', ...(elevated ? ['account.invite', 'role.assign', 'account.deactivate'] : [])], async page => {
      if (!elevated) assert.equal(await button(page, 'Invite user').count(), 0);
      for (const [account, action] of [[/^View account for Mateo /, 'Send invitation'], ['View account for Maya Chen', 'Suspend access']]) {
        await button(page, account).click();
        await page.getByRole('dialog').waitFor();
        if (elevated) {
          await button(page, action).click();
          const confirmation = page.getByRole('dialog', { name: new RegExp('^' + action) });
          if (action === 'Send invitation') await confirmation.getByLabel('Access role').selectOption('hr_administrator');
          assert.ok(await button(confirmation, action).isDisabled());
          await page.keyboard.press('Escape');
        } else assert.equal(await button(page, action).count(), 0);
        await page.keyboard.press('Escape');
      }
      if (elevated) await inviteFromDirectory(page);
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
