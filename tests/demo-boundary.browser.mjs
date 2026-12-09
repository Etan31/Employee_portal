import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { ROUTES } from '../client/src/data/nav.js';
import { DEMO_ROLES } from '../client/src/data/demoAccess.js';
import { canAccess } from '../client/src/utils/access.js';

const origin = 'http://127.0.0.1:5186';
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5186', '--strictPort'], {
  env: { ...process.env, VITE_SUPABASE_URL: 'http://127.0.0.1:59999', VITE_SUPABASE_PUBLISHABLE_KEY: 'test-only-key' },
  stdio: 'pipe', windowsHide: true,
});
let browser;
let productionServer;
try {
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Demo preview did not start')), 20000);
    server.stdout.on('data', data => { if (data.toString().includes('127.0.0.1')) { clearTimeout(timeout); resolve(); } });
    server.on('exit', code => { clearTimeout(timeout); reject(new Error(`Preview exited ${code}`)); });
  });
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const liveRequests = [], errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === 'http://127.0.0.1:59999' || url.pathname.startsWith('/api/')) {
      liveRequests.push(route.request().url());
      return route.abort();
    }
    return url.origin === origin ? route.continue() : route.abort();
  });
  await context.addInitScript(() => {
    if (!sessionStorage.getItem('nx:boundary-test-started')) {
      sessionStorage.setItem('nx:demoRole', 'employee');
      sessionStorage.setItem('nx:boundary-test-started', 'yes');
    }
    localStorage.setItem('sb-127-auth-token', JSON.stringify({
      access_token: 'expired-live-token', refresh_token: 'never-use-this', expires_at: 1,
      user: { id: 'real-user', email: 'real@example.test' },
    }));
  });
  await page.goto(`${origin}/#/profile`);
  const liveStorage = await page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
  await page.getByRole('heading', { name: 'Maya Solis', exact: true }).waitFor();
  await page.getByRole('button', { name: 'Edit display name' }).click();
  await page.getByLabel('First name', { exact: true }).fill('   ');
  await page.getByRole('button', { name: 'Save display name' }).click();
  await page.getByText('Enter a first and last name of 1–100 characters.').waitFor();
  assert.equal(await page.getByLabel('First name', { exact: true }).inputValue(), '   ');
  await page.getByLabel('First name', { exact: true }).fill('Maya Edited');
  await page.getByRole('button', { name: 'Save display name' }).click();
  await page.getByText('Demo display name saved in this tab session.').waitFor();
  await page.getByLabel('Demo role', { exact: true }).selectOption('manager');
  await page.getByLabel('Demo role', { exact: true }).selectOption('employee');
  await page.goto(`${origin}/#/profile`);
  await page.getByRole('heading', { name: 'Maya Edited Solis', exact: true }).waitFor();

  await page.goto(`${origin}/#/settings`);
  await page.getByRole('tab', { name: 'Preferences', exact: true }).click();
  await page.getByLabel('Date format', { exact: true }).selectOption({ index: 1 });
  const dateFormat = await page.getByLabel('Date format', { exact: true }).inputValue();
  await page.reload();
  await page.getByRole('tab', { name: 'Preferences', exact: true }).click();
  assert.equal(await page.getByLabel('Date format', { exact: true }).inputValue(), dateFormat);
  await page.goto(`${origin}/#/profile`);
  await page.reload();
  await page.getByRole('heading', { name: 'Maya Edited Solis', exact: true }).waitFor();

  // Existing shared app data retains per-persona changes without a service call.
  await page.goto(`${origin}/#/task-box`);
  await page.getByRole('button', { name: 'Create', exact: true }).click();
  await page.getByLabel('Title', { exact: true }).fill('F02 tab-session task');
  await page.locator('button[form="nx-create-task-form"]').click();
  await page.getByRole('heading', { name: 'F02 tab-session task', exact: true }).waitFor();
  await page.reload();
  await page.getByRole('heading', { name: 'F02 tab-session task', exact: true }).waitFor();
  await page.getByLabel('Demo role', { exact: true }).selectOption('manager');
  await page.goto(`${origin}/#/task-box`);
  assert.equal(await page.getByRole('heading', { name: 'F02 tab-session task', exact: true }).count(), 0);
  await page.getByLabel('Demo role', { exact: true }).selectOption('employee');
  await page.goto(`${origin}/#/task-box`);
  await page.getByRole('heading', { name: 'F02 tab-session task', exact: true }).waitFor();

  for (const [key, entry] of Object.entries(DEMO_ROLES)) {
    await page.getByLabel('Demo role', { exact: true }).selectOption(key);
    for (const route of ROUTES.filter(item => canAccess(item, entry.capabilities))) {
      await page.goto(`${origin}/${route.route}`);
      await page.locator('main h1').first().waitFor();
      assert.equal(await page.getByRole('region', { name: 'Isolated demo session' }).count(), 1);
      assert.equal(await page.getByText('real@example.test', { exact: true }).count(), 0);
    }
    await page.goto(`${origin}/#/profile`);
    const search = page.getByRole('combobox', { name: 'Search pages and people' });
    await search.fill('Maya');
    await page.getByRole('listbox', { name: 'Search results' }).getByRole('option', { name: /Maya Solis.*Operations Specialist/ }).waitFor();
    await search.fill('zzzzzz');
    await page.getByText('No matches for “zzzzzz”. Try a name or page title.').waitFor();
    await search.press('Escape');
  }
  await page.getByLabel('Demo role', { exact: true }).selectOption('admin');
  const rejected = await page.evaluate(async () => {
    const staff = await import('/client/src/api/staff.api.js');
    const auth = await import('/client/src/api/auth.api.js');
    const { supabase } = await import('/client/src/lib/supabaseClient.js');
    const actions = [() => staff.staffRpc('unknown_demo_write'), () => staff.sendInvitation('demo-emp-001'),
      () => auth.setUserRoles('demo-user-employee', ['admin'], 'Try demo write'),
      () => auth.loginUser({ email: 'employee@demo.nexus.invalid', password: 'unused' }),
      () => auth.logoutUser(), () => auth.getAccessContext(), () => supabase.auth.updateUser({ password: 'unused' })];
    return Promise.all(actions.map(async action => { try { await action(); return false; } catch { return true; } }));
  });
  assert.deepEqual(rejected, Array(7).fill(true));
  await page.goto(`${origin}/#/accept-invitation`);
  await page.getByRole('heading', { name: 'Account setup is unavailable in demo' }).waitFor();
  assert.equal(await page.getByLabel('New password').count(), 0);
  await page.goto(`${origin}/#/dashboard`);
  await page.getByRole('button', { name: 'Reset demo', exact: true }).click();
  await page.getByRole('dialog', { name: 'Reset fictional demo records?' }).getByRole('button', { name: 'Cancel', exact: true }).click();
  assert.match(await page.evaluate(() => sessionStorage.getItem('nx:demoSession:v1')), /Maya Edited/);
  await page.getByRole('button', { name: 'Reset demo', exact: true }).click();
  await page.getByRole('button', { name: 'Confirm demo reset' }).click();
  await page.getByText('Demo reset. All fictional records were restored for this tab.').waitFor();
  assert.equal(await page.getByRole('button', { name: 'Reset demo', exact: true }).evaluate(el => el === document.activeElement), true);
  assert.doesNotMatch(await page.evaluate(() => sessionStorage.getItem('nx:demoSession:v1')), /Maya Edited|F02 tab-session task/);

  await page.goto(`${origin}/#/accounts`);
  await page.getByText('Fictional account preview.', { exact: false }).waitFor();
  await mkdir('tests/artifacts', { recursive: true });
  await page.screenshot({ path: 'tests/artifacts/f02-desktop.png', fullPage: true });
  for (const width of [900, 560, 390]) {
    await page.setViewportSize({ width, height: 900 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `overflow at ${width}`);
  }
  await page.screenshot({ path: 'tests/artifacts/f02-phone.png', fullPage: true });
  await page.evaluate(() => sessionStorage.setItem('nx:demoSession:v1', '{broken'));
  await page.reload();
  await page.getByRole('heading', { name: 'Demo session unavailable' }).waitFor();
  await page.getByRole('button', { name: 'Reset demo', exact: true }).click();
  await page.getByRole('heading', { name: 'Invitations & Accounts' }).waitFor();
  assert.deepEqual(liveRequests, [], 'demo must never call live data or auth services, even with an expired live token');
  assert.equal(await page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort())), liveStorage, 'demo must not change live preferences or auth storage');
  assert.deepEqual(errors, []);
  await context.close();
  const fresh = await browser.newContext();
  const freshPage = await fresh.newPage();
  await fresh.route('http://127.0.0.1:59999/**', route => route.fulfill({ json: { session: null } }));
  await freshPage.goto(`${origin}/#/login`);
  await freshPage.getByRole('button', { name: 'Open isolated demo' }).click();
  await freshPage.goto(`${origin}/#/profile`);
  await freshPage.getByRole('heading', { name: 'Maya Solis', exact: true }).waitFor();
  await freshPage.getByRole('button', { name: 'Exit demo', exact: true }).click();
  await freshPage.getByRole('button', { name: 'Log In', exact: true }).waitFor();
  assert.equal(await freshPage.evaluate(() => sessionStorage.getItem('nx:demoRole')), null);
  await fresh.close();

  const live = await browser.newContext();
  const livePage = await live.newPage();
  livePage.setDefaultTimeout(15000);
  const liveUser = { id: 'live-user-test', email: 'live@example.test', aud: 'authenticated', role: 'authenticated' };
  const serviceCalls = [];
  await live.route('http://127.0.0.1:59999/**', route => {
    const path = new URL(route.request().url()).pathname;
    serviceCalls.push(path);
    let body = {};
    if (path.endsWith('/token')) body = { access_token: 'live-test-token', refresh_token: 'live-test-refresh', expires_in: 3600, token_type: 'bearer', user: liveUser };
    else if (path.endsWith('/user')) body = liveUser;
    else if (path.endsWith('/get_access_context')) body = {
      active: true, profile: { ...liveUser, first_name: 'Live', last_name: 'Tester' },
      roles: [{ code: 'employee', name: 'Employee' }], permissions: DEMO_ROLES.employee.capabilities,
    };
    else if (path.endsWith('/my_staff_record')) body = null;
    return route.fulfill({ json: body });
  });
  await livePage.goto(`${origin}/#/login`);
  await livePage.getByLabel('Email', { exact: true }).fill(liveUser.email);
  await livePage.getByLabel('Password', { exact: true }).fill('test-password');
  await livePage.getByRole('button', { name: 'Log In', exact: true }).click();
  await livePage.getByLabel('Demo role', { exact: true }).waitFor();
  await livePage.evaluate(async () => { window.retainedLiveAuth = (await import('/client/src/lib/supabaseClient.js')).supabase.auth; });
  await livePage.getByLabel('Demo role', { exact: true }).selectOption('employee');
  await livePage.getByRole('region', { name: 'Isolated demo session' }).waitFor();
  const callsBeforeDemo = serviceCalls.length;
  const retainedAuthBlocked = await livePage.evaluate(async () => {
    try { const result = await window.retainedLiveAuth.updateUser({ data: { first_name: 'Must not write' } }); return Boolean(result.error); }
    catch { return true; }
  });
  assert.equal(retainedAuthBlocked, true, 'a retained live auth client must also be blocked during demo');
  assert.equal(serviceCalls.length, callsBeforeDemo);
  await livePage.goto(`${origin}/#/profile`);
  await livePage.getByRole('heading', { name: 'Maya Solis', exact: true }).waitFor();
  await livePage.evaluate(() => window.dispatchEvent(new Event('focus')));
  assert.equal(serviceCalls.length, callsBeforeDemo);
  await livePage.getByRole('button', { name: 'Exit demo', exact: true }).click();
  await livePage.getByLabel('Demo role', { exact: true }).waitFor();
  await livePage.goto(`${origin}/#/profile`);
  await livePage.getByRole('heading', { name: 'Live Tester', exact: true }).waitFor();
  assert.ok(serviceCalls.length > callsBeforeDemo, 'exiting demo restores the existing live session');
  assert.equal(serviceCalls.filter(path => path.endsWith('/logout')).length, 0, 'exiting demo must not sign out the live session');
  await live.close();

  const productionOrigin = 'http://127.0.0.1:5187';
  productionServer = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '5187', '--strictPort'], { stdio: 'pipe', windowsHide: true });
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Production preview did not start')), 20000);
    productionServer.stdout.on('data', data => { if (data.toString().includes('127.0.0.1')) { clearTimeout(timeout); resolve(); } });
    productionServer.on('exit', code => { clearTimeout(timeout); reject(new Error(`Production preview exited ${code}`)); });
  });
  const production = await browser.newContext();
  await production.route('**/*', route => new URL(route.request().url()).origin === productionOrigin ? route.continue() : route.abort());
  await production.addInitScript(() => sessionStorage.setItem('nx:demoRole', 'admin'));
  const productionPage = await production.newPage();
  productionPage.setDefaultTimeout(15000);
  await productionPage.goto(`${productionOrigin}/#/accounts`);
  try { await productionPage.getByRole('button', { name: 'Log In', exact: true }).waitFor(); }
  catch (error) { console.error('Production boundary state:', await productionPage.locator('body').innerText()); throw error; }
  assert.equal(await productionPage.getByRole('button', { name: 'Open isolated demo' }).count(), 0);
  assert.equal(await productionPage.getByLabel('Demo role', { exact: true }).count(), 0);
  assert.equal(await productionPage.getByRole('region', { name: 'Isolated demo session' }).count(), 0);
  await production.close();
  console.log('PASS F02 persona/session/reset/privacy/service boundary, all permitted demo routes, responsive checks and fresh session');
  console.log('PASS F02 live session restoration and production demo exclusion');
} finally {
  await browser?.close();
  productionServer?.kill();
  server.kill();
}
