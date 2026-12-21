import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { ROUTES, WORKSPACES } from '../client/src/data/nav.js';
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
  const userMulti = { id: '00000000-0000-0000-0000-000000000002', email: 'multi@example.test', aud: 'authenticated', role: 'authenticated' };
  const multiPermissions = ['dashboard.read', 'hr.workspace', 'employee.read_private', 'manager.workspace', 'team.read', 'profile.self', 'preferences.self', 'directory.read'];
  const serviceRequests = [];
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.continue();
    if (url.origin !== service) return route.abort();
    serviceRequests.push({ path: url.pathname, method: route.request().method() });
    let body = {};
    if (url.pathname === '/auth/v1/token') body = { access_token: 'multi-token', refresh_token: 'multi-refresh', expires_in: 3600, token_type: 'bearer', user: userMulti };
    else if (url.pathname === '/auth/v1/user') body = userMulti;
    else if (url.pathname.endsWith('/get_access_context')) body = { active: true, profile: { ...userMulti, first_name: 'Multi', last_name: 'Fixture' }, roles: [{code:'custom', name:'Multi workspace'}], permissions: multiPermissions };
    else if (url.pathname.endsWith('/staff_directory')) body = [{id:'work-person',first_name:'Directory',last_name:'Person',job_title:'Specialist',department:'Operations',work_email:'work@example.test'}];
    else if (url.pathname.endsWith('/my_staff_record')) body = null;
    else return route.fulfill({status:404,json:{message:'Unexpected request'}});
    return route.fulfill({json:body});
  });
  page = await context.newPage(); page.setDefaultTimeout(15000); page.setDefaultNavigationTimeout(30000);
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto(origin + '/#/login');
  await page.getByLabel('Email', {exact:true}).fill(userMulti.email);
  await page.getByLabel('Password', {exact:true}).fill('test-password');
  await page.getByRole('button', {name:'Log In',exact:true}).click();
  await page.waitForURL('**/#/dashboard');
  await page.getByRole('heading', {name:'HR Administration',exact:true}).waitFor();
  const sidebarWorkspace = page.getByLabel('Sidebar workspace', {exact:true});
  const dashboardWorkspace = page.getByLabel('Workspace', {exact:true});
  await sidebarWorkspace.selectOption('manager');
  await page.getByRole('heading', {name:'Manager Workspace',exact:true}).waitFor();
  assert.equal(await dashboardWorkspace.inputValue(), 'manager');
  await dashboardWorkspace.selectOption('hr');
  assert.equal(await sidebarWorkspace.inputValue(), 'hr');
  await page.reload();
  assert.equal(await sidebarWorkspace.inputValue(), 'hr');
  assert.equal(await page.getByLabel('Demo role').count(), 0);
  assert.deepEqual(await sidebarWorkspace.locator('option').evaluateAll(items => items.map(item => item.value)), ['hr','manager','employee']);
  for (const href of await page.locator('.nx-sidebar a').evaluateAll(items => items.map(item => item.getAttribute('href')))) {
    assert.equal(canAccess(ROUTES.find(item => item.route === href), multiPermissions), true);
  }
  const search = page.getByRole('combobox', {name:'Search pages and people'});
  await search.fill('Accounts');
  assert.equal(await page.getByRole('option', {name:'Accounts Page',exact:true}).count(), 0);
  await search.fill('Directory Person');
  await page.getByRole('option', {name:/Directory Person/}).waitFor();
  await search.press('ArrowDown'); await search.press('Enter');
  const personPanel = page.getByRole('dialog', {name:'Directory Person'});
  await personPanel.waitFor();
  assert.equal(await personPanel.getByText('personal@example.test').count(), 0);
  await page.keyboard.press('Escape'); assert.equal(await focused(search), true);
  await page.goto(origin + '/#/accounts');
  await page.getByRole('heading', {name:"You don't have access to this page"}).waitFor();
  assert.equal(await page.getByRole('heading', {name:'Invitations & Accounts'}).count(), 0);
  await page.getByRole('button', {name:'Account menu',exact:true}).click();
  assert.equal(await focused(page.getByRole('menuitem', {name:'My Profile',exact:true})), true);
  await page.keyboard.press('End'); assert.equal(await focused(page.getByRole('menuitem', {name:'Logout',exact:true})), true);
  await page.keyboard.press('Escape'); assert.equal(await focused(page.getByRole('button', {name:'Account menu',exact:true})), true);
  for (const width of [900, 560, 390, 320]) {
    await page.setViewportSize({width, height:900});
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    const menu = page.getByRole('button', {name:'Open menu',exact:true});
    await menu.click();
    const drawer = page.getByRole('dialog', {name:'Navigation menu',exact:true}); await drawer.waitFor();
    for (let i=0; i<18; i++) { await page.keyboard.press('Tab'); assert.equal(await drawer.evaluate(el => el.contains(document.activeElement)), true); }
    await page.keyboard.press('Escape'); assert.equal(await focused(menu), true);
    await menu.click(); await drawer.getByRole('link', {name:'Employees',exact:true}).click();
    await page.getByRole('heading', {name:'Employees',exact:true}).waitFor();
    assert.equal(await page.getByRole('dialog', {name:'Navigation menu'}).count(), 0);
    await menu.click(); await page.setViewportSize({width:1440,height:1000}); await page.setViewportSize({width,height:900});
    assert.equal(await page.getByRole('dialog', {name:'Navigation menu'}).count(), 0);
  }
  await page.setViewportSize({width:1440,height:1000});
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
  console.info('PASS live shell workspace synchronization, authorization, directory, keyboard, responsive drawer, shared controls and recovery');
} catch (error) {
  if (page && !page.isClosed()) { await mkdir('tests/artifacts', { recursive: true }); await page.screenshot({ path: 'tests/artifacts/f04-failure.png', fullPage: true }); console.error(await page.locator('body').innerText()); }
  throw error;
} finally { await browser?.close(); server.kill(); }
