import assert from 'node:assert/strict';
import { openSession, waitForDashboardHeading } from '../helpers/portal-browser.mjs';
import { test } from '../helpers/browser-test.mjs';

const focused = element => element.evaluate(node => node === document.activeElement);
const button = (page, name) => page.getByRole('button', { name, exact: typeof name === 'string' });
const heading = (page, name) => page.getByRole('heading', { name, exact: true });

async function checkDisclosure(page, trigger, title, closeName) {
  const panel = page.getByRole('region', { name: title, exact: true });
  await trigger.press('Enter');
  await panel.waitFor();
  assert.ok(await focused(panel));
  await page.keyboard.press('Tab');
  assert.ok(await focused(button(page, closeName)));
  await page.keyboard.press('Escape');
  assert.ok(await focused(trigger));
  await trigger.press('Space');
  await panel.waitFor();
  for (let i = 0; i < 4 && await panel.isVisible(); i++) await page.keyboard.press('Tab');
  assert.equal(await panel.count(), 0, 'Tab should leave a nonmodal disclosure');
  await trigger.click();
  return panel;
}

async function checkEnlargedHeader(page, search, bell) {
  const style = await page.addStyleTag({ content: 'html { font-size: 200% }' });
  for (const width of [320, 360, 361, 390, 561, 1280]) {
    await page.setViewportSize({ width, height: 760 });
    await page.evaluate(() => document.fonts.ready);
    const bounds = await search.boundingBox();
    assert.ok(bounds.x + bounds.width <= (await bell.boundingBox()).x, 'Search overlaps Notifications');
    assert.ok(await search.evaluate(el => el.scrollWidth <= el.clientWidth + 1), 'Search overflow at ' + width);
    if (width === 1280) {
      assert.ok(await button(page, 'Collapse sidebar').evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    }
    // Click the painted label edge, where the Preview text used to extend over the bell.
    const label = search.locator('span:visible').last();
    const { x, y, width: w, height: h } = await (await label.count() ? label : search).boundingBox();
    await page.mouse.click(x + w - 8, y + h / 2);
    assert.equal(await search.getAttribute('aria-expanded'), 'true', 'Search hit target at ' + width);
    assert.equal(await bell.getAttribute('aria-expanded'), 'false');
    await page.keyboard.press('Escape');
    await bell.click();
    assert.equal(await bell.getAttribute('aria-expanded'), 'true');
    await page.keyboard.press('Escape');
  }
  await style.evaluate(el => el.remove());
  await page.setViewportSize({ width: 1440, height: 960 });
}

async function verifyShell(portal) {
  const session = await openSession(portal, { permissions: [
    'dashboard.read', 'hr.workspace', 'employee.read_private', 'manager.workspace', 'team.read',
    'support.workspace', 'ticket.assigned', 'profile.self', 'preferences.self', 'directory.read', 'notification.read',
  ] });
  const { page } = session;
  await session.signIn();
  await waitForDashboardHeading(page, 'HR Administration');
  await page.getByRole('link', { name: 'Skip to main content' }).press('Enter');
  assert.ok(await focused(page.getByRole('main')));
  const sidebar = page.getByLabel('Sidebar workspace', { exact: true });
  const workspace = page.getByLabel('Workspace', { exact: true });
  assert.deepEqual(await sidebar.locator('option').evaluateAll(items => items.map(item => item.value)), ['hr', 'manager', 'support', 'employee']);
  await sidebar.selectOption('manager');
  await waitForDashboardHeading(page, 'Manager Workspace');
  assert.equal(await workspace.inputValue(), 'manager');
  await workspace.selectOption('support');
  await waitForDashboardHeading(page, 'Support Operations');
  assert.equal(await sidebar.inputValue(), 'support');
  await page.reload();
  await waitForDashboardHeading(page, 'Support Operations');
  assert.equal(await sidebar.inputValue(), 'support');
  await workspace.selectOption('employee');
  await waitForDashboardHeading(page);
  assert.equal(new URL(page.url()).hash, '#/dashboard');
  await workspace.selectOption('hr');
  await waitForDashboardHeading(page, 'HR Administration');
  assert.equal(await page.getByLabel('Demo role').count(), 0);
  const active = page.locator('.nx-sidebar [aria-current="page"]');
  assert.equal(await active.getAttribute('href'), '#/dashboard');
  await button(page, 'Collapse sidebar').click();
  assert.equal(await active.getAttribute('aria-label'), 'Dashboard');
  await button(page, 'Expand sidebar').click();
  const search = button(page, 'Search pages and people');
  const results = await checkDisclosure(page, search, 'Search pages and people', 'Close search preview');
  await results.getByText('Search unavailable').waitFor();
  await button(page, 'Close search preview').click();
  assert.ok(await focused(search));
  const bell = button(page, 'Notifications');
  await checkEnlargedHeader(page, search, bell);
  const notices = await checkDisclosure(page, bell, 'Notifications', 'Close notifications');
  await notices.getByText('No notifications').waitFor();
  await notices.getByRole('link', { name: 'Notification settings' }).click();
  await heading(page, 'Settings').waitFor();
  assert.equal(await notices.count(), 0);
  const account = button(page, 'Account menu');
  await account.click();
  assert.ok(await focused(page.getByRole('menuitem', { name: 'My Profile' })));
  await page.keyboard.press('End');
  assert.ok(await focused(page.getByRole('menuitem', { name: 'Logout' })));
  await page.keyboard.press('Escape');
  assert.ok(await focused(account));
  for (const width of [900, 560, 390, 320]) {
    await page.setViewportSize({ width, height: 400 });
    const menu = button(page, 'Open menu');
    const drawer = page.getByRole('dialog', { name: 'Navigation menu' });
    await menu.click();
    await drawer.waitFor();
    for (let i = 0; i < 18; i++) {
      await page.keyboard.press('Tab');
      assert.ok(await drawer.evaluate(node => node.contains(document.activeElement)));
    }
    await page.keyboard.press('Escape');
    assert.ok(await focused(menu));
    await menu.click();
    await drawer.getByRole('link', { name: 'Employees', exact: true }).click();
    await heading(page, 'Employee directory').waitFor();
    assert.ok(await focused(page.getByRole('main')));
    assert.equal(await drawer.count(), 0);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await menu.click();
    assert.equal(await active.getAttribute('href'), '#/employees');
    await page.setViewportSize({ width: 1440, height: 960 });
    await button(page, 'Collapse sidebar').waitFor();
    await page.setViewportSize({ width, height: 400 });
    await menu.waitFor();
    assert.equal(await drawer.count(), 0);
  }
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.getByRole('link', { name: 'Nexus dashboard' }).click();
  await waitForDashboardHeading(page, 'HR Administration');
  await session.assertIsolation();
  await checkSharedControls(portal, session);
  await session.assertIsolation();
  await session.context.close();
}

async function checkSharedControls(portal, { page, requests: serviceRequests }) {
  const { origin } = portal;
  const callsBeforeFixture = serviceRequests.length;
  await page.goto(`${origin}/tests/fixtures/shell-controls.html`);
  const details = page.getByRole('button', { name: 'View details for Fictional record', exact: true });
  await page.getByRole('button', { name: 'Inline action', exact: true }).click();
  await page.getByText('Inline actions: 1').waitFor(); assert.equal(await page.getByRole('dialog').count(), 0);
  await details.focus(); await details.press('Enter');
  const panel = page.getByRole('dialog', { name: 'Fictional record', exact: true }); await panel.waitFor();
  await page.getByLabel('Reason', { exact: true }).fill('Keep this draft after rejection');
  await page.getByRole('button', { name: 'Save fictional change' }).click();
  const confirmation = page.getByRole('dialog', { name: 'Confirm fictional change' });
  await confirmation.getByRole('button', { name: 'Confirm', exact: true }).click();
  await confirmation.getByRole('alert').getByText('Change rejected. Your reason is retained.').waitFor();
  await page.keyboard.press('Escape'); assert.equal(await focused(page.getByRole('button', { name: 'Save fictional change' })), true);
  assert.equal(await page.getByLabel('Reason', { exact: true }).inputValue(), 'Keep this draft after rejection');
  await page.keyboard.press('Escape'); assert.equal(await focused(details), true);
  for (const [mode, message] of [['loading', 'Loading fictional records…'], ['empty', 'No records to show.'], ['error', 'Records failed to load.']]) {
    await page.getByLabel('Table state', { exact: true }).selectOption(mode); await page.getByText(message, { exact: true }).waitFor();
  }
  await page.getByRole('button', { name: 'Try again' }).click(); await details.waitFor();
  assert.deepEqual(serviceRequests.slice(callsBeforeFixture).filter(({ path, method }) =>
    !(path.endsWith('/get_access_context') && method === 'POST') && !(path === '/auth/v1/user' && method === 'GET')), [], 'local shared controls do not write to services');
}

async function verifyPartialAccess(portal) {
  const permissions = ['admin.workspace', 'system.health', 'team.read', 'dashboard.read'];
  const session = await openSession(portal, { permissions }, {
    respond({ path }) {
      if (path === '/auth/v1/logout') return { status: 503, json: { message: 'Unavailable' } };
    },
  });
  const { page, requests } = session;
  await session.signIn();
  await waitForDashboardHeading(page, 'System Administration');
  assert.equal(await page.getByRole('region', { name: 'Isolated demo session' }).count(), 0);
  const bell = button(page, 'Notifications');
  assert.equal(await bell.count(), 0);
  await button(page, 'Search pages and people').click();
  const results = page.getByRole('region', { name: 'Search pages and people' });
  assert.doesNotMatch(await results.innerText(), /Team Overview|Accounts|People examples|Maya Chen/);
  await page.keyboard.press('Escape');
  await button(page, 'Account menu').click();
  assert.equal(await page.getByRole('menuitem', { name: /My Profile|Settings/ }).count(), 0);
  await page.getByRole('menuitem', { name: 'Logout' }).click();
  await page.getByRole('alert').getByText('Sign out failed. Your session is still open. Try again.').waitFor();
  assert.ok(requests.some(request => request.path === '/auth/v1/logout'));
  session.setAccess({ permissions: [...permissions, 'notification.read'] });
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await bell.click();
  await page.getByText('No notifications').waitFor();
  assert.equal(await page.getByRole('link', { name: 'Notification settings' }).count(), 0);
  await session.assertIsolation();
  await session.context.close();
}

test('Workspace navigation, header controls and sign-out', async ({ portal }) => {
  await test.step('Navigate workspaces and use shared header controls', () => verifyShell(portal));
  await test.step('Enforce partial grants and recover when sign-out fails', () => verifyPartialAccess(portal));
  console.log('PASS workspace selection, navigation, keyboard, F04/F05, partial grants and failed sign-out');
});
