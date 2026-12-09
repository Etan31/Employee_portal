import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { ROUTES, WORKSPACES } from '../client/src/data/nav.js';
import { DEMO_ROLES } from '../client/src/data/demoAccess.js';
import { canAccess } from '../client/src/utils/access.js';

const origin = 'http://127.0.0.1:5189';
const service = 'http://127.0.0.1:59999';
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5189', '--strictPort'], {
  env: { ...process.env, VITE_SUPABASE_URL: service, VITE_SUPABASE_PUBLISHABLE_KEY: 'test-only-key' }, stdio: 'pipe', windowsHide: true,
});
let browser, page;
const pageErrors = [];
const focused = locator => locator.evaluate(element => element === document.activeElement);
try {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Shell preview did not start')), 20000);
    server.stdout.on('data', chunk => { if (chunk.toString().includes('127.0.0.1')) { clearTimeout(timer); resolve(); } });
    server.on('exit', code => { clearTimeout(timer); reject(new Error(`Preview exited ${code}`)); });
  });
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const serviceRequests = [];
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === service || url.pathname.startsWith('/api/')) serviceRequests.push(url.href);
    return url.origin === origin ? route.continue() : route.abort();
  });
  page = await context.newPage(); page.setDefaultTimeout(15000); page.setDefaultNavigationTimeout(30000);
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('nx:f04-started')) {
      sessionStorage.setItem('nx:demoRole', 'multi'); sessionStorage.setItem('nx:f04-started', 'yes');
      sessionStorage.setItem('nx:demoBannerDismissed', '1');
    }
  });
  await page.goto(`${origin}/#/dashboard`);
  await page.getByRole('heading', { name: 'HR Administration', exact: true }).waitFor();
  const sidebarWorkspace = page.getByLabel('Sidebar workspace', { exact: true });
  const dashboardWorkspace = page.getByLabel('Workspace', { exact: true });
  await sidebarWorkspace.selectOption('manager');
  await page.getByRole('heading', { name: 'Manager Workspace', exact: true }).waitFor();
  assert.equal(await dashboardWorkspace.inputValue(), 'manager');
  await dashboardWorkspace.selectOption('hr');
  assert.equal(await sidebarWorkspace.inputValue(), 'hr');
  await page.reload();
  assert.equal(await sidebarWorkspace.inputValue(), 'hr');
  await page.goto(`${origin}/#/team`);
  await page.getByRole('heading', { name: 'Team Overview', exact: true }).waitFor();
  assert.equal(await sidebarWorkspace.inputValue(), 'manager');
  await page.goto(`${origin}/#/dashboard`);
  await page.getByRole('heading', { name: 'Manager Workspace', exact: true }).waitFor();
  await sidebarWorkspace.selectOption('hr');
  await page.getByRole('region', { name: 'Isolated demo session' }).waitFor();
  assert.equal(await page.getByRole('button', { name: 'Dismiss', exact: true }).count(), 0);

  const search = page.getByRole('combobox', { name: 'Search pages and people' });
  await search.fill('Employee Records');
  await page.getByRole('option', { name: 'Employee Records Page' }).waitFor();
  await search.press('ArrowDown'); await search.press('Enter');
  await page.waitForURL('**/#/employee-records');
  await page.getByRole('heading', { name: 'Employee Records', exact: true }).waitFor();
  await search.fill('Maya');
  await page.getByRole('listbox', { name: 'Search results' }).getByRole('option', { name: /Maya Solis/ }).waitFor();
  await search.press('ArrowDown'); await search.press('Enter');
  const personPanel = page.getByRole('dialog', { name: 'Maya Solis' });
  await personPanel.waitFor();
  await personPanel.getByText('Demo mode · Fictional records', { exact: true }).waitFor();
  await personPanel.getByText('demo-emp-001', { exact: false }).waitFor();
  assert.equal(await personPanel.getByText('demo-emp-001@personal.invalid', { exact: true }).count(), 0);
  assert.equal(await personPanel.getByRole('link').count(), 0, 'demo work email is text, not an email action');
  await page.keyboard.press('Escape'); assert.equal(await focused(search), true);
  assert.equal(await search.inputValue(), 'Maya');
  await search.press('Escape');
  await search.fill('no such fictional person');
  await page.getByText('No matches for “no such fictional person”. Try a name or page title.').waitFor();
  await search.press('Escape');
  await page.evaluate(async () => {
    const { dispatchDemoOperation } = await import('/client/src/data/demoStore.js');
    dispatchDemoOperation('manager', { type: 'employment.update', payload: { employee_id: 'demo-emp-001', changes: { job_title: 'F04 demo coordinator' }, reason: 'Check current shared search projection' } });
  });
  await search.fill('F04 demo coordinator');
  await page.getByRole('listbox', { name: 'Search results' }).getByRole('option', { name: /Maya Solis/ }).waitFor();
  await search.press('Escape');

  for (const [persona, role] of Object.entries(DEMO_ROLES)) {
    await page.getByLabel('Demo role', { exact: true }).selectOption(persona);
    await page.getByRole('region', { name: 'Isolated demo session' }).waitFor();
    const options = await page.getByLabel('Sidebar workspace', { exact: true }).count() ? await page.getByLabel('Sidebar workspace', { exact: true }).locator('option').evaluateAll(items => items.map(item => item.value)) : ['employee'];
    assert.deepEqual(options, [...WORKSPACES.filter(item => role.capabilities.includes(item.permission)).map(item => item.id), 'employee']);
    for (const href of await page.locator('.nx-sidebar a').evaluateAll(items => items.map(item => item.getAttribute('href')))) {
      assert.equal(canAccess(ROUTES.find(item => item.route === href), role.capabilities), true);
    }
    await search.fill('Accounts');
    assert.equal(await page.getByRole('option', { name: 'Accounts Page', exact: true }).count(), persona === 'admin' ? 1 : 0);
    await search.press('Escape');
  }

  await page.getByLabel('Demo role', { exact: true }).selectOption('employee');
  await page.goto(`${origin}/#/accounts`);
  await page.getByRole('heading', { name: "You don't have access to this page" }).waitFor();
  await page.getByRole('region', { name: 'Isolated demo session' }).waitFor();
  await page.getByRole('button', { name: 'Account menu', exact: true }).click();
  assert.equal(await focused(page.getByRole('menuitem', { name: 'My Profile', exact: true })), true);
  await page.keyboard.press('End'); assert.equal(await focused(page.getByRole('menuitem', { name: 'Exit demo', exact: true })), true);
  await page.keyboard.press('Home'); await page.keyboard.press('ArrowDown');
  assert.equal(await focused(page.getByRole('menuitem', { name: 'Settings', exact: true })), true);
  await page.keyboard.press('Escape'); assert.equal(await focused(page.getByRole('button', { name: 'Account menu', exact: true })), true);

  await page.getByRole('button', { name: 'Notifications, 1 unread' }).click();
  await page.getByText('Fictional notifications for Maya Solis.', { exact: false }).waitFor();
  await page.getByRole('button', { name: 'Mark all read', exact: true }).click();
  await page.getByRole('button', { name: 'Notifications, 0 unread' }).waitFor();
  await page.keyboard.press('Escape'); assert.equal(await focused(page.getByRole('button', { name: 'Notifications, 0 unread' })), true);
  await page.getByLabel('Demo role', { exact: true }).selectOption('manager');
  await page.getByRole('button', { name: 'Notifications, 1 unread' }).waitFor();
  await page.getByLabel('Demo role', { exact: true }).selectOption('employee');
  await page.reload(); await page.getByRole('button', { name: 'Notifications, 0 unread' }).waitFor();
  await page.evaluate(async () => {
    const { updateDemoSession } = await import('/client/src/data/demoSession.js');
    updateDemoSession(state => ({ ...state, notifications: state.notifications.filter(row => row.employee_id !== 'demo-emp-001') }));
  });
  await page.getByRole('button', { name: 'Notifications, 0 unread' }).click();
  await page.getByText('No notifications for Maya Solis.', { exact: true }).waitFor();
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Reset demo', exact: true }).click();
  const reset = page.getByRole('dialog', { name: 'Reset fictional demo records?' });
  await reset.waitFor();
  await reset.getByText('Demo mode · Fictional records', { exact: true }).waitFor();
  assert.equal(await focused(reset.getByRole('button', { name: 'Cancel', exact: true })), true);
  await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab');
  assert.equal(await reset.evaluate(element => element.contains(document.activeElement)), true);
  await page.keyboard.press('Escape'); assert.equal(await focused(page.getByRole('button', { name: 'Reset demo', exact: true })), true);
  await page.getByRole('button', { name: 'Reset demo', exact: true }).click();
  await reset.getByRole('button', { name: 'Confirm demo reset' }).click();
  await page.getByText('Demo reset. All fictional records were restored for this tab.').waitFor();
  await page.getByRole('button', { name: 'Notifications, 1 unread' }).waitFor();

  await mkdir('tests/artifacts', { recursive: true });
  await page.screenshot({ path: 'tests/artifacts/f04-desktop.png', fullPage: true });
  for (const width of [900, 560, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await search.waitFor({ state: 'visible' });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    const menu = page.getByRole('button', { name: 'Open menu', exact: true });
    await menu.click();
    const drawer = page.getByRole('dialog', { name: 'Navigation menu', exact: true }); await drawer.waitFor();
    for (let i = 0; i < 18; i++) { await page.keyboard.press('Tab'); assert.equal(await drawer.evaluate(element => element.contains(document.activeElement)), true); }
    await page.keyboard.press('Escape'); assert.equal(await focused(menu), true);
    await menu.click();
    await drawer.getByRole('link', { name: 'Employees', exact: true }).click();
    await page.getByRole('heading', { name: 'Employees', exact: true }).waitFor();
    assert.equal(await page.getByRole('dialog', { name: 'Navigation menu' }).count(), 0);
    await menu.click();
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.setViewportSize({ width, height: 900 });
    assert.equal(await page.getByRole('dialog', { name: 'Navigation menu' }).count(), 0, 'drawer stays closed after resize');
    if (width === 390) {
      await page.screenshot({ path: 'tests/artifacts/f04-phone.png', fullPage: true });
      await menu.click(); await page.screenshot({ path: 'tests/artifacts/f04-drawer.png', fullPage: true }); await page.keyboard.press('Escape');
    }
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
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
  assert.deepEqual(serviceRequests, [], 'demo controls never call live services');
  assert.deepEqual(pageErrors, []);
  await context.close();

  const live = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const user = { id: '00000000-0000-0000-0000-000000000001', email: 'live@example.test', aud: 'authenticated', role: 'authenticated' };
  let directoryAttempts = 0, logoutAttempts = 0, notificationAccess = false;
  await live.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.continue();
    if (url.origin !== service) return route.abort();
    let status = 200, body = {};
    if (url.pathname === '/auth/v1/token') body = { access_token: 'test-token', refresh_token: 'test-refresh', expires_in: 3600, token_type: 'bearer', user };
    else if (url.pathname === '/auth/v1/user') body = user;
    else if (url.pathname.endsWith('/get_access_context')) body = { active: true, profile: { ...user, first_name: 'Live', last_name: 'Fixture' }, roles: [{ code: 'custom', name: 'Limited access' }], permissions: ['dashboard.read', 'admin.workspace', 'system.health', 'team.read', 'profile.self', 'directory.read', ...(notificationAccess ? ['notification.read'] : [])] };
    else if (url.pathname.endsWith('/staff_directory')) {
      directoryAttempts++;
      if (directoryAttempts === 1) { status = 503; body = { message: 'Unavailable' }; }
      else body = [{ id: 'work-person-1', first_name: 'Live', last_name: 'Directory', job_title: 'Live job title', department: 'Operations', work_email: 'work@example.test' }];
    } else if (url.pathname === '/auth/v1/logout') { logoutAttempts++; status = 503; body = { message: 'Unavailable' }; }
    else { status = 404; body = { message: 'Unexpected test request' }; }
    return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  });
  page = await live.newPage(); page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto(`${origin}/#/login`);
  await page.getByLabel('Email', { exact: true }).fill(user.email); await page.getByLabel('Password', { exact: true }).fill('test-password');
  await page.getByRole('button', { name: 'Log In', exact: true }).click();
  await page.waitForURL('**/#/dashboard');
  assert.equal(await page.getByRole('button', { name: /^Notifications,/ }).count(), 0);
  assert.equal(await page.getByRole('region', { name: 'Isolated demo session' }).count(), 0);
  assert.equal(await page.locator('.nx-header__mode').textContent(), 'Live mode');
  const liveSearch = page.getByRole('combobox', { name: 'Search pages and people' });
  await liveSearch.fill('Live');
  await page.getByRole('button', { name: 'Retry people search' }).waitFor();
  assert.equal(await liveSearch.inputValue(), 'Live');
  await page.getByRole('button', { name: 'Retry people search' }).click();
  await page.getByRole('option', { name: /Live Directory/ }).waitFor();
  await liveSearch.fill('Maya'); assert.equal(await page.getByRole('listbox', { name: 'Search results' }).getByRole('option', { name: /Maya Solis/ }).count(), 0);
  await liveSearch.fill('Team Overview'); assert.equal(await page.getByRole('option', { name: /Team Overview/ }).count(), 0, 'page capability alone does not grant workspace access');
  await liveSearch.press('Escape');
  await page.getByRole('button', { name: 'Account menu', exact: true }).click();
  assert.equal(await page.getByRole('menuitem', { name: 'Settings', exact: true }).count(), 0);
  await page.getByRole('menuitem', { name: 'Logout', exact: true }).click();
  await page.getByRole('alert').getByText('Sign out failed. Your session is still open. Try again.').waitFor();
  assert.ok(logoutAttempts > 0); assert.ok(directoryAttempts >= 2);
  notificationAccess = true;
  let failNotificationModule = true;
  await live.route(`${origin}/client/src/data/notifications.js`, route => {
    if (failNotificationModule) { failNotificationModule = false; return route.abort(); }
    return route.continue();
  });
  await page.reload();
  await page.getByRole('button', { name: /^Notifications,/ }).click();
  await page.getByText('Notifications could not be loaded. Reload to retry the sample data.').waitFor();
  await page.getByRole('button', { name: 'Reload sample data' }).click();
  await page.getByRole('button', { name: /^Notifications,/ }).click();
  await page.getByRole('button', { name: 'Mark all read', exact: true }).waitFor();
  await page.getByText('Sample notifications. Read state lasts until refresh.').waitFor();
  assert.deepEqual(pageErrors, []);
  await live.close();
  console.info('F04 shell: workspace synchronization, role-scoped navigation/search, fictional people, persistent mode, persona notifications, keyboard/focus, shared controls, responsive drawer, isolated demo services and mocked live behavior passed. Peer-page workflows remain unverified.');
} catch (error) {
  if (page && !page.isClosed()) { await mkdir('tests/artifacts', { recursive: true }); await page.screenshot({ path: 'tests/artifacts/f04-failure.png', fullPage: true }); console.error(await page.locator('body').innerText()); }
  throw error;
} finally { await browser?.close(); server.kill(); }
