import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';

/** Own a loopback-only Vite server per suite with an isolated session namespace. */
export async function startPortal(runnerBrowser) {
  const server = await createServer({
    envDir: false,
    define: { 'import.meta.env.AUTH_STORAGE_KEY': JSON.stringify('sb-nexus-auth-token') },
    server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
    logLevel: 'error',
  });
  let browser = runnerBrowser;
  const close = async () => {
    try {
      if (!runnerBrowser) await browser?.close();
    } finally {
      await server.close();
    }
  };
  try {
    await server.listen();
    const origin = new URL(server.resolvedUrls.local[0]).origin;
    browser ??= await chromium.launch({ channel: process.platform === 'win32' ? 'msedge' : undefined });
    return { browser, origin, close };
  } catch (error) {
    await close();
    throw error;
  }
}

const gateway = '/api/identity';
const accessRpc = '/rest/v1/rpc/get_access_context';
const sessionRoutes = new Set([
  'POST /auth/v1/token', 'GET /auth/v1/user', 'POST /auth/v1/logout', 'POST ' + accessRpc,
]);

export async function waitForDashboardHeading(page, parent = 'Employee portal') {
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb', exact: true });
  await breadcrumb.getByText(parent, { exact: true }).waitFor();
  await breadcrumb.getByRole('heading', { level: 1, name: 'Dashboard', exact: true }).waitFor();
}

export async function setBrowserTextSize(page, client, standard) {
  await client.send('Page.setFontSizes', { fontSizes: { standard } });
  // Chromium can acknowledge the preference before the renderer applies it.
  await page.waitForFunction(size => getComputedStyle(document.documentElement).fontSize === size, `${standard}px`);
  await page.evaluate(() => document.fonts.ready);
}

/** Supply synthetic identity responses. The real guard and route registry run in the app. */
export async function openSession({ browser, origin }, initialAccess, options = {}) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 960 }, reducedMotion: 'reduce', serviceWorkers: 'block',
    hasTouch: options.hasTouch ?? false,
  });
  const user = {
    id: initialAccess.profile?.id ?? '00000000-0000-0000-0000-000000000001',
    email: initialAccess.profile?.email ?? 'staff@example.test', aud: 'authenticated', role: 'authenticated',
  };
  let access = initialAccess;
  const requests = [], errors = [], violations = [];
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.setDefaultNavigationTimeout(45000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('filechooser', () => violations.push('Unexpected file picker'));
  await context.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();
    if (url.origin === origin && method === 'GET' && url.pathname === '/api/protected/invitations/directory') {
      if (request.headers().authorization !== 'Bearer test-token' || request.headers().apikey) {
        violations.push('Account directory request must use the current bearer token');
        return route.abort();
      }
      return route.fulfill({ json: { configured: false } });
    }
    if (url.origin === origin && url.pathname.startsWith(gateway + '/')) {
      const path = url.pathname.slice(gateway.length);
      requests.push({ path, method });
      if (request.headers().apikey || url.searchParams.has('apikey')) violations.push('API key sent by browser');
      if (!sessionRoutes.has(method + ' ' + path) && !options.allowed?.includes(method + ' ' + path)) {
        violations.push(method + ' ' + path);
        return route.abort();
      }
      const response = await options.respond?.({ path, method, user, request });
      if (response) return route.fulfill(response);
      if (path === '/auth/v1/token') return route.fulfill({ json: {
        access_token: 'test-token', refresh_token: 'test-refresh', expires_in: 3600, token_type: 'bearer', user,
      } });
      if (path === '/auth/v1/user') return route.fulfill({ json: user });
      if (path === '/auth/v1/logout') return route.fulfill({ status: 204 });
      if (path === accessRpc) return route.fulfill({ json: {
        active: true, roles: [{ code: 'employee', name: 'Employee' }], ...access,
        profile: { ...user, first_name: 'Test', last_name: 'Staff', ...access.profile },
      } });
    }
    if (url.origin === origin && method === 'GET' && !url.pathname.startsWith('/api/') &&
        !['fetch', 'xhr', 'eventsource'].includes(request.resourceType())) return route.continue();
    // Fonts and static assets outside this fixture are always blocked.
    if (url.origin === origin || ['fetch', 'xhr', 'eventsource'].includes(request.resourceType())) {
      violations.push(method + ' ' + url.pathname);
    }
    return route.abort();
  });
  const signIn = async (target = 'login') => {
    await page.goto(origin + '/#/' + target, { waitUntil: 'domcontentloaded' });
    await page.getByLabel('Email', { exact: true }).fill(user.email);
    await page.getByLabel('Password', { exact: true }).fill('fixture-password');
    await page.getByRole('button', { name: 'Log In', exact: true }).click();
  };
  const assertIsolation = async () => {
    const unexpected = await page.evaluate(() => {
      const navigation = new Set(['nx:identity', 'nx:workspace', 'nx:returnTo', 'nx:lastValidRoute']);
      const keys = [];
      for (const storage of [localStorage, sessionStorage]) {
        for (const key of Object.keys(storage)) {
          if (storage === sessionStorage && navigation.has(key)) continue;
          // The SDK session belongs to a user. It must never contain a service API key.
          const value = storage.getItem(key);
          if (/^sb-.*-auth-token$/.test(key) && !/api[_-]?key|fixture-password|sb_(secret|publishable)_/i.test(value)) continue;
          keys.push(key);
        }
      }
      return keys;
    });
    assert.deepEqual(unexpected, [], 'unexpected browser storage');
    assert.deepEqual((await context.cookies()).map(cookie => cookie.name), [], 'unexpected cookies');
    assert.deepEqual(errors, [], 'page errors');
    assert.deepEqual(violations, [], 'unexpected browser activity');
  };
  return { page, context, requests, errors, signIn, assertIsolation, setAccess(next) { access = next; } };
}
