import assert from 'node:assert/strict';
import { openSession, setBrowserTextSize } from '../helpers/portal-browser.mjs';
import { test } from '../helpers/browser-test.mjs';

const button = (page, name) => page.getByRole('button', { name, exact: true });

async function readDocuments({ page, requests }) {
  const route = page.url();
  const before = requests.length;
  const privacy = button(page, 'Privacy Policy');
  const terms = button(page, 'Terms of Use');
  const dialog = page.getByRole('dialog');
  const article = dialog.getByRole('article');
  const read = async name => {
    await dialog.getByRole('heading', { name, exact: true }).waitFor();
    await dialog.locator('article:focus').waitFor();
    assert.ok(await dialog.evaluate(node => {
      const box = node.getBoundingClientRect();
      return box.left >= 0 && box.right <= innerWidth && box.height <= innerHeight &&
        [...node.querySelectorAll('article, div')].every(el => el.scrollWidth <= el.clientWidth + 1);
    }), name + ' fits the viewport');
    assert.ok(await article.locator('time').first().getAttribute('datetime'));
    return article.textContent();
  };

  await privacy.press('Enter');
  const overview = await read('Privacy Policy');
  await button(dialog, 'Read full privacy notice').click();
  const notice = await read('Employee Privacy Notice');
  assert.ok(notice.length > overview.length);
  await page.keyboard.press('End');
  await button(dialog, 'Back to overview').click();
  assert.equal(await read('Privacy Policy'), overview);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'detached' });
  assert.ok(await privacy.evaluate(node => node === document.activeElement));

  await terms.click();
  const rules = await read('Terms of Use');
  assert.notEqual(rules, notice);
  await button(dialog, 'Close').click();
  await dialog.waitFor({ state: 'detached' });
  assert.ok(await terms.evaluate(node => node === document.activeElement));
  assert.equal(page.url(), route);
  assert.equal(requests.length, before, 'reading documents makes no account requests');
  return { overview, notice, rules };
}

test('Privacy and terms across sign-in, settings and account setup', async ({ portal }) => {
  const session = await openSession(portal, { permissions: ['dashboard.read', 'preferences.self'] });
  const { page, context } = session;
  await page.goto(portal.origin + '/#/login');
  const email = page.getByLabel('Email', { exact: true });
  const password = page.getByLabel('Password', { exact: true });
  await email.fill('staff@example.test');
  await password.fill('fixture-password');
  const documents = await readDocuments(session);
  assert.equal(await email.inputValue(), 'staff@example.test');
  assert.equal(await password.inputValue(), 'fixture-password');
  await button(page, 'Log In').click();
  await page.waitForURL('**/#/dashboard');
  await page.goto(portal.origin + '/#/settings');
  await page.getByRole('tab', { name: 'Date & time' }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  assert.deepEqual(await readDocuments(session), documents);
  assert.equal(await page.getByRole('tab', { selected: true }).innerText(), 'Date & time');
  await session.assertIsolation();
  await context.close();

  const invitation = await openSession(portal, { active: false, onboarding: true });
  await invitation.signIn();
  const field = invitation.page.getByLabel('New password');
  await field.fill('fixture-new-password');
  const confirm = invitation.page.getByRole('checkbox');
  await confirm.check();
  await invitation.page.setViewportSize({ width: 320, height: 400 });
  const client = await invitation.context.newCDPSession(invitation.page);
  await setBrowserTextSize(invitation.page, client, 32);
  assert.deepEqual(await readDocuments(invitation), documents);
  assert.equal(await field.inputValue(), 'fixture-new-password');
  assert.ok(await confirm.isChecked());
  await invitation.assertIsolation();
  await invitation.context.close();
  console.log('PASS shared privacy and terms on login, Settings and activation');
});
