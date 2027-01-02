import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { test } from '@playwright/test';

test('Production Express sign-in, session restore, recovery and invitation setup', async ({ browser }) => {
  // Serve the compiled SPA through Express. Only the upstream identity provider is a fixture.
  const user = { id: '00000000-0000-0000-0000-000000000101', email: 'staff@example.test', role: 'authenticated', aud: 'authenticated' };
  const key = 'sb_publishable_fixture';
  const calls = [];
  let onboarding = false;
  const provider = createServer((req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    calls.push(req.method + ' ' + path);
    req.resume();
    if (req.headers.apikey !== key || req.headers.cookie) return res.writeHead(403).end();
    res.setHeader('Set-Cookie', 'discard=' + key);
    res.setHeader('Content-Type', 'application/json');
    if (path === '/auth/v1/recover') return res.end('{}');
    if (path === '/auth/v1/token') return res.end(JSON.stringify({
      access_token: 'fixture-token', refresh_token: 'fixture-refresh', token_type: 'bearer', expires_in: 3600, user,
    }));
    if (!req.headers.authorization) return res.writeHead(401).end();
    if (path === '/auth/v1/user') return res.end(JSON.stringify(user));
    if (path === '/rest/v1/rpc/get_access_context') return res.end(JSON.stringify({
      active: !onboarding, onboarding, profile: user, roles: [{ code: 'employee', name: 'Employee' }],
      permissions: ['dashboard.read', 'org.read'],
    }));
    if (path === '/rest/v1/rpc/accept_staff_invitation') onboarding = false;
    else if (path !== '/auth/v1/logout') return res.writeHead(404).end();
    res.writeHead(204).end();
  });

  const environmentKeys = ['SUPABASE_URL', 'SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_SECRET_KEY', 'VERCEL'];
  const previousEnvironment = environmentKeys.map(key => [key, process.env[key]]);
  let api, context;
  try {
    provider.listen(0, '127.0.0.1');
    await once(provider, 'listening');
    process.env.SUPABASE_URL = 'http://127.0.0.1:' + provider.address().port;
    process.env.SUPABASE_PUBLISHABLE_KEY = key;
    process.env.SUPABASE_SECRET_KEY = 'server-only-fixture';
    delete process.env.VERCEL;
    const { default: app } = await import('../../server/app.js');
    api = app.listen(0, '127.0.0.1');
    await once(api, 'listening');
    const origin = 'http://127.0.0.1:' + api.address().port;
    context = await browser.newContext({ viewport: { width: 320, height: 400 }, reducedMotion: 'reduce' });
    const errors = [];
    await context.route('**/*', route => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin !== origin || request.headers().apikey || url.searchParams.has('apikey')) {
        errors.push('Unexpected external or keyed request');
        return route.abort();
      }
      return route.continue();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    page.on('pageerror', error => errors.push(error.message));
    async function checkStorage() {
      assert.equal(await page.evaluate(() => /sb_(publishable|secret)_|server-only-fixture|api[_-]?key/i.test(
        JSON.stringify([localStorage, sessionStorage]))), false);
      assert.deepEqual(await page.context().cookies(), []);
      assert.deepEqual(errors, []);
    }

    await page.goto(origin + '/#/org-view');
    await page.getByLabel('Email', { exact: true }).fill(user.email);
    await page.getByLabel('Password', { exact: true }).fill('fixture-password');
    await page.getByRole('button', { name: 'Log In' }).click();
    const summary = page.getByRole('status').filter({ hasText: 'No reporting lines to show' });
    await summary.waitFor();

    const sessionKey = await page.evaluate(() => Object.keys(localStorage).find(k => /^sb-.*-auth-token$/.test(k)));
    assert.ok(sessionKey);
    const lockName = `lock:${sessionKey}`;
    const otherTab = await context.newPage();
    await otherTab.goto(origin + '/health');
    // Hold the browser lock an older SDK would use until the other tab closes.
    await otherTab.evaluate(name => new Promise((acquired, reject) => {
      navigator.locks.request(name, { signal: AbortSignal.timeout(3000) }, () => new Promise(() => acquired())).catch(reject);
    }), lockName);
    await page.reload();
    await summary.waitFor();
    const stillHeld = await otherTab.evaluate(async name => {
      const { held } = await navigator.locks.query();
      return held.some(lock => lock.name === name);
    }, lockName);
    assert.ok(stillHeld, 'session restoration must leave the other tab holding its lock');
    await otherTab.close();

    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
      [...document.querySelectorAll('.org-preview-feedback')].every(el => el.scrollWidth <= el.clientWidth + 1)), true);
    await checkStorage();
    await page.getByRole('button', { name: 'Account menu' }).click();
    await page.getByRole('menuitem', { name: 'Logout' }).click();
    await page.getByRole('button', { name: 'Log In' }).waitFor();
    assert.ok(calls.includes('POST /auth/v1/logout'));

    // Go through the compiled client, Express and a synthetic Supabase callback.
    await page.getByRole('link', { name: 'Forgot password?' }).click();
    await page.getByLabel('Work email').fill(user.email);
    await page.getByRole('button', { name: 'Send reset link' }).click();
    await page.getByRole('heading', { name: 'Check your inbox' }).waitFor();
    assert.ok(calls.includes('POST /auth/v1/recover'));
    const start = calls.length;
    await page.goto(origin + '/?callback=1#access_token=reset&refresh_token=temp&expires_in=3600&token_type=bearer&type=recovery');
    await page.getByLabel('New password', { exact: true }).fill('new-example-password');
    await page.getByLabel('Confirm password', { exact: true }).fill('new-example-password');
    await page.getByRole('button', { name: 'Reset password' }).click();
    await page.getByRole('heading', { name: 'Password updated' }).waitFor();
    assert.equal(page.url(), origin + '/#/reset-password');
    assert.deepEqual(calls.slice(start), ['GET /auth/v1/user', 'PUT /auth/v1/user', 'POST /auth/v1/logout']);
    assert.equal(await page.evaluate(key => localStorage.getItem(key), sessionKey), null);
    await page.getByRole('link', { name: 'Back to login' }).click();
    await page.getByLabel('Email', { exact: true }).fill(user.email);
    await page.getByLabel('Password', { exact: true }).fill('new-example-password');
    await page.getByRole('button', { name: 'Log In' }).click();
    // The signed-out user originally requested the permitted organization page.
    await page.waitForURL('**/#/org-view');
    await summary.waitFor();
    await page.getByRole('button', { name: 'Account menu' }).click();
    await page.getByRole('menuitem', { name: 'Logout' }).click();
    await page.getByRole('button', { name: 'Log In' }).waitFor();
    await checkStorage();
    console.log('PASS production recovery through Express and fresh sign-in');

    // Supply a synthetic invitation callback without opening a mailbox or consuming a real invite.
    onboarding = true;
    await page.goto(origin + '/');
    await page.goto(origin + '/?callback=1#access_token=invite&refresh_token=refresh&expires_in=3600&token_type=bearer&type=invite');
    await page.getByLabel('New password').fill('example-password');
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Complete account setup' }).click();
    await page.getByRole('heading', { name: 'Employee dashboard' }).waitFor();
    assert.ok(calls.includes('GET /auth/v1/user') && calls.includes('PUT /auth/v1/user'));
    assert.equal(onboarding, false);
    assert.equal(page.url().includes('access_token'), false);
    await checkStorage();
    console.log('PASS production sign-in, narrow organization view, session reload, logout and invitation callback through Express');
  } finally {
    try {
      await context?.close();
    } finally {
      for (const [key, value] of previousEnvironment) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
      await Promise.all([api, provider].filter(Boolean).map(server => new Promise(done => server.close(() => done()))));
    }
  }
});
