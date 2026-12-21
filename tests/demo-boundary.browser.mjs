import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const origin = 'http://127.0.0.1:5186';
const service = 'http://127.0.0.1:59999';
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5186', '--strictPort'], {
  env: { ...process.env, VITE_SUPABASE_URL: service, VITE_SUPABASE_PUBLISHABLE_KEY: 'test-only-key' }, stdio: 'pipe', windowsHide: true,
});
let browser, productionServer;
try {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Preview did not start')), 20000);
    server.stdout.on('data', data => { if (data.toString().includes('127.0.0.1')) { clearTimeout(timer); resolve(); } });
    server.on('exit', code => { clearTimeout(timer); reject(new Error(`Preview exited ${code}`)); });
  });
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const users = {
    a: { id: '00000000-0000-0000-0000-000000000001', email: 'a@example.test', aud: 'authenticated', role: 'authenticated' },
    b: { id: '00000000-0000-0000-0000-000000000002', email: 'b@example.test', aud: 'authenticated', role: 'authenticated' },
  };
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  const requests = [], pageErrors = [];
  let holdA = false, heldA = false, releaseA;
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.continue();
    if (url.origin !== service) return route.abort();
    const path = url.pathname;
    requests.push({ path, method: route.request().method(), body: route.request().postData() });
    let body = {}, status = 200;
    const auth = route.request().headers().authorization || '';
    const key = auth.includes('token-b') ? 'b' : 'a';
    if (path === '/auth/v1/token') {
      const email = route.request().postDataJSON()?.email;
      const selected = email === users.b.email ? 'b' : 'a';
      body = { access_token: `token-${selected}`, refresh_token: `refresh-${selected}`, expires_in: 3600, token_type: 'bearer', user: users[selected] };
    } else if (path === '/auth/v1/user') body = users[key];
    else if (path === '/auth/v1/logout') status = 204;
    else if (path.endsWith('/get_access_context')) {
      if (key === 'a' && holdA) {
        holdA = false; heldA = true;
        await new Promise(resolve => { releaseA = resolve; });
      }
      body = { active: true, profile: { ...users[key], first_name: key === 'a' ? 'First' : 'Second', last_name: 'Account' },
        roles: [{ code: key, name: key === 'a' ? 'Administrator' : 'Employee' }],
        permissions: ['dashboard.read', 'profile.self', ...(key === 'a' ? ['admin.workspace', 'account.read'] : [])] };
    } else if (path.endsWith('/my_staff_record')) body = null;
    else { status = 404; body = { message: 'Unexpected request' }; }
    await route.fulfill({ status, contentType: 'application/json', body: status === 204 ? '' : JSON.stringify(body) });
  });
  await context.addInitScript(() => {
    if (!sessionStorage.getItem('boundary-initialized')) {
      sessionStorage.setItem('boundary-initialized', '1');
      sessionStorage.setItem('nx:demoRole', 'admin');
      sessionStorage.setItem('nx:demoSession:v1', 'old fictional data');
      localStorage.setItem('unrelated-preference', 'keep');
    }
  });
  const page = await context.newPage();
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto(`${origin}/#/accounts`);
  await page.getByRole('button', { name: 'Log In', exact: true }).waitFor();
  assert.equal(await page.getByLabel('Demo role').count(), 0);
  assert.equal(await page.evaluate(() => sessionStorage.getItem('nx:demoRole')), null);
  assert.equal(await page.evaluate(() => sessionStorage.getItem('nx:demoSession:v1')), 'old fictional data');
  assert.equal(await page.evaluate(() => localStorage.getItem('unrelated-preference')), 'keep');
  assert.equal(requests.filter(item => item.path.endsWith('/get_access_context')).length, 0, 'a stored role cannot resolve grants');

  await page.getByLabel('Email', { exact: true }).fill(users.a.email);
  await page.getByLabel('Password', { exact: true }).fill('fixture-password');
  await page.getByRole('button', { name: 'Log In', exact: true }).click();
  await page.waitForURL('**/#/accounts');
  await page.goto(`${origin}/#/profile`);
  await page.getByRole('heading', { name: 'First Account', exact: true }).waitFor();
  await page.evaluate(() => sessionStorage.setItem('nx:demoRole', 'manager'));
  await page.reload();
  await page.getByRole('heading', { name: 'First Account', exact: true }).waitFor();
  assert.equal(await page.evaluate(() => sessionStorage.getItem('nx:demoRole')), null);
  assert.equal(requests.filter(item => item.path === '/auth/v1/logout').length, 0, 'discarding the obsolete role keeps the live session');
  await page.evaluate(() => { sessionStorage.setItem('nx:workspace', 'admin'); sessionStorage.setItem('nx:lastValidRoute', 'accounts'); });

  holdA = true;
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await page.waitForTimeout(100);
  for (let count = 0; count < 100 && !heldA; count++) await new Promise(resolve => setTimeout(resolve, 50));
  assert.equal(heldA, true, 'the first account refresh is in flight');
  await page.evaluate(async email => {
    const { supabase } = await import('/client/src/lib/supabaseClient.js');
    const { error } = await supabase.auth.signInWithPassword({ email, password: 'fixture-password' });
    if (error) throw error;
  }, users.b.email);
  await page.getByRole('heading', { name: 'Second Account', exact: true }).waitFor();
  releaseA();
  await page.waitForTimeout(300);
  assert.equal(await page.getByRole('heading', { name: 'First Account', exact: true }).count(), 0, 'stale access cannot restore the previous identity');
  assert.equal(await page.evaluate(() => sessionStorage.getItem('nx:workspace')), null, 'workspace preference is cleared on identity change');
  assert.notEqual(await page.evaluate(() => sessionStorage.getItem('nx:lastValidRoute')), 'accounts');
  await page.goto(`${origin}/#/accounts`);
  await page.getByRole('heading', { name: "You don't have access to this page" }).waitFor();
  assert.equal(await page.getByRole('heading', { name: 'Invitations & Accounts' }).count(), 0);
  assert.equal(await page.evaluate(() => sessionStorage.getItem('nx:demoSession:v1')), 'old fictional data');
  assert.equal(await page.evaluate(() => localStorage.getItem('unrelated-preference')), 'keep');
  assert.equal(requests.some(item => /demo-(?:emp|user)/.test(item.body || '')), false, 'fictional identifiers never reach live services');
  assert.deepEqual(pageErrors, []);
  await context.close();

  const blocked = await browser.newContext();
  await blocked.addInitScript(() => {
    sessionStorage.setItem('nx:demoRole', 'admin');
    const remove = Storage.prototype.removeItem;
    Storage.prototype.removeItem = function(key) { if (key === 'nx:demoRole') throw new Error('blocked'); return remove.call(this, key); };
  });
  await blocked.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  const blockedPage = await blocked.newPage();
  await blockedPage.goto(`${origin}/#/dashboard`);
  await blockedPage.getByRole('button', { name: 'Log In', exact: true }).waitFor();
  assert.equal(await blockedPage.getByLabel('Demo role').count(), 0, 'failure to remove an obsolete key cannot enable demo');
  await blocked.close();

  const expired = await browser.newContext();
  await expired.addInitScript(() => {
    sessionStorage.setItem('nx:demoRole', 'admin');
    localStorage.setItem('sb-127-auth-token', JSON.stringify({ access_token: 'expired', refresh_token: 'expired-refresh', expires_at: 1,
      user: { id: 'expired-user', email: 'expired@example.test', aud: 'authenticated', role: 'authenticated' } }));
  });
  await expired.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.continue();
    if (url.origin === service && url.pathname === '/auth/v1/token') return route.fulfill({ status: 400, json: { error: 'invalid_grant', error_description: 'Expired session' } });
    return route.abort();
  });
  const expiredPage = await expired.newPage();
  await expiredPage.goto(`${origin}/#/accounts`);
  await expiredPage.getByRole('button', { name: 'Log In', exact: true }).waitFor();
  assert.equal(await expiredPage.getByLabel('Demo role').count(), 0);
  assert.equal(await expiredPage.getByRole('heading', { name: 'Invitations & Accounts' }).count(), 0);
  await expired.close();

  const productionOrigin = 'http://127.0.0.1:5187';
  productionServer = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '5187', '--strictPort'], { stdio: 'pipe', windowsHide: true });
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Production preview did not start')), 20000);
    productionServer.stdout.on('data', data => { if (data.toString().includes('127.0.0.1')) { clearTimeout(timer); resolve(); } });
    productionServer.on('exit', code => { clearTimeout(timer); reject(new Error(`Production preview exited ${code}`)); });
  });
  const production = await browser.newContext();
  await production.addInitScript(() => sessionStorage.setItem('nx:demoRole', 'admin'));
  await production.route('**/*', route => new URL(route.request().url()).origin === productionOrigin ? route.continue() : route.abort());
  const productionPage = await production.newPage();
  await productionPage.goto(`${productionOrigin}/#/accounts`);
  await productionPage.getByRole('button', { name: 'Log In', exact: true }).waitFor();
  assert.equal(await productionPage.getByLabel('Demo role').count(), 0);
  assert.equal(await productionPage.getByRole('region', { name: 'Isolated demo session' }).count(), 0);
  await production.close();
  console.log('PASS live session boundary, stale response and identity isolation, obsolete storage, access denial and production entry');
} finally {
  await browser?.close();
  productionServer?.kill();
  server.kill();
}
