import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { ROUTES } from '../../client/src/data/nav.js';
import { exportedAuthorizationFixture } from '../helpers/exported-authorization.mjs';
import { openSession } from '../helpers/portal-browser.mjs';

// Exercise actual hashed route chunks from pnpm build, with only identity and
// the selected network failure intercepted. All guards run in the compiled SPA.
const server = await preview({ preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
const origin = new URL(server.resolvedUrls.local[0]).origin;
let browser, fixture;
const heading = (page, name) => page.getByRole('heading', { level: 1, name, exact: true });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const sidebar = (page, path) => page.locator(`nav a[href="#/${path}"]`);
const hash = page => new URL(page.url()).hash;
const error = page => page.getByRole('alert').filter({ hasText: 'This page could not load.' });
const focused = target => target.evaluate(node => document.activeElement === node);

async function sessionFor(role) {
  return openSession({ browser, origin }, await fixture.accessFor(role));
}

async function blockedDownload(role, path, chunk, title) {
  const session = await sessionFor(role);
  const { page } = session;
  const route = ROUTES.find(item => item.route === '#/' + path);
  const asset = '**/assets/' + chunk + '-*.js';
  const gate = Promise.withResolvers();
  let blocked = false;
  // Keep the asset blocked across browser retries until the error has rendered.
  await page.route(asset, async request => {
    blocked = true;
    await gate.promise;
    await request.fulfill({ status: 503, body: 'Unavailable' });
  });

  await session.signIn();
  await page.locator('main h1').waitFor();
  const shell = await page.locator('.nx-layout').elementHandle();
  await page.clock.install();
  await sidebar(page, path).press('Enter');
  const status = page.getByRole('status').filter({ hasText: 'Loading ' + route.label });
  await status.waitFor({ state: 'attached' });
  await page.clock.fastForward(10001);
  await button(page, 'Reload page').waitFor();
  assert.equal(await error(page).count(), 0);
  gate.resolve();
  await error(page).waitFor();
  assert.ok(blocked);
  await page.unroute(asset);
  await heading(page, route.label).waitFor();
  assert.equal(await sidebar(page, path).getAttribute('aria-current'), 'page');
  assert.equal(await page.locator('main h1').count(), 1);
  assert.doesNotMatch(await page.locator('main').innerText(), /assets\/|TypeError|Sample data|503/);
  await button(page, 'Account menu').press('Enter');
  await page.getByRole('menuitem', { name: 'Logout' }).waitFor();
  await page.keyboard.press('Escape');
  if (role === 'employee') {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.addStyleTag({ content: 'html {font-size: 200%}' });
    // The desktop sidebar is replaced in response to a media query change.
    await button(page, 'Open menu').waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.ok(await page.locator('main').evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    await button(page, 'Open menu').press('Enter');
  }
  await sidebar(page, 'profile').press('Enter');
  await heading(page, 'My profile').waitFor();
  assert.equal(await error(page).count(), 0);
  assert.ok(await shell.evaluate(el => el.isConnected), 'navigation kept the same shell');
  await page.goBack();
  // React.lazy still holds the rejection. Reload must fetch the restored asset.
  await error(page).waitFor();
  const restored = page.waitForResponse(asset);
  await button(page, 'Reload page').press('Enter');
  assert.ok((await restored).ok());
  await heading(page, title).waitFor();
  await page.locator('main').getByText('Sample data', { exact: true }).first().waitFor();
  assert.equal(hash(page), route.route);
  assert.equal(await error(page).count(), 0);
  assert.equal(session.requests.filter(r => r.path === '/auth/v1/token').length, 1);
  await session.assertIsolation();
  await session.context.close();
  console.log('PASS delayed, blocked, healthy navigation, Back and restored bundle', role, title);
}

async function checkSlowNavigation() {
  const session = await sessionFor('employee');
  const { page } = session;
  await session.signIn();
  await heading(page, 'Employee dashboard').waitFor();
  const gate = Promise.withResolvers();
  await page.route('**/assets/TaskBoxPreview-*.js', async route => {
    await gate.promise;
    await route.continue();
  });
  await sidebar(page, 'task-box').press('Enter');
  await page.getByRole('status').filter({ hasText: 'Loading Task Box' }).waitFor({ state: 'attached' });
  await sidebar(page, 'calendar').press('Enter');
  await heading(page, 'Calendar').waitFor();
  const loaded = page.waitForResponse('**/assets/TaskBoxPreview-*.js');
  gate.resolve();
  assert.ok((await loaded).ok());
  assert.ok(await heading(page, 'Calendar').isVisible());
  await page.goBack();
  await heading(page, 'Task Box').waitFor();
  await session.assertIsolation();
  await session.context.close();
  console.log('PASS navigation while a feature download is pending and successful return');
}

async function checkRenderingAndGrants() {
  const session = await sessionFor('employee');
  const { page } = session;
  const failure = '#/task-box?item=TSK-1151';
  await page.route('**/assets/TaskBoxPreview-*.js', route => route.fulfill({
    contentType: 'application/javascript',
    body: `export default function Page({ initialItemId }) {
      if (initialItemId) throw new Error('private diagnostic');
      return 'List rendered';
    }`,
  }));
  await session.signIn(failure.slice(2));
  await error(page).waitFor();
  assert.equal(await page.getByText(/private diagnostic|TSK-1151/).count(), 0);
  await sidebar(page, 'task-box').press('Enter');
  await page.getByText('List rendered').waitFor();
  await page.goBack();
  await error(page).waitFor();
  session.setAccess({ permissions: ['dashboard.read'] });
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await heading(page, "You don't have access to this page").waitFor();
  assert.equal(await error(page).count(), 0);
  assert.equal(await sidebar(page, 'task-box').count(), 0);
  assert.doesNotMatch(await page.locator('main').innerText(), /Task Box|TSK-1151/);
  await sidebar(page, 'dashboard').press('Enter');
  await heading(page, 'Employee dashboard').waitFor();
  await session.assertIsolation();
  await session.context.close();
  console.log('PASS page render failure, same-route reset and grant revocation during recovery');
}

async function checkEscalations() {
  const session = await sessionFor('support_agent');
  const { page } = session;
  await session.signIn();
  const vpn = button(page, 'View ticket TKT-1991, VPN outage');
  const next = page.getByRole('button', { name: /^View ticket TKT-2004/ });
  const link = page.getByRole('region', { name: 'SLA risk' }).getByRole('link', { name: /VPN outage/ });
  const dialog = page.getByRole('dialog', { name: 'VPN outage' });
  const clean = '#/escalations';
  const linked = clean + '?item=TKT-1991';

  for (const [width, key] of [[1440, 'Escape'], [390, 'Enter']]) {
    await page.setViewportSize({ width, height: 844 });
    await link.press('Enter');
    await dialog.waitFor();
    assert.equal(hash(page), linked);
    if (key === 'Enter') {
      // Back while the dialog is open must keep the record for Forward.
      await page.goBack();
      await link.waitFor();
      await page.goForward();
      await dialog.waitFor();
      assert.equal(hash(page), linked);
    }
    const entries = await page.evaluate(() => history.length);
    const close = button(dialog, 'Close');
    assert.ok(await focused(close));
    await page.keyboard.press('Tab');
    assert.ok(await focused(close));
    await page.keyboard.press(key);
    await dialog.waitFor({ state: 'hidden' });
    assert.equal(hash(page), clean);
    assert.equal(await page.evaluate(() => history.length), entries);
    assert.ok(await focused(vpn));
    assert.ok(await vpn.evaluate(el => {
      const rect = el.getBoundingClientRect();
      return rect.top >= 0 && rect.bottom <= innerHeight && el.matches(':focus-visible');
    }));
    await page.keyboard.press('Tab');
    assert.ok(await focused(next));
    await page.keyboard.press('Enter');
    await button(page, 'Preview escalation').waitFor();
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    assert.ok(await focused(next));
    assert.equal(hash(page), clean);
    await page.reload();
    await vpn.waitFor();
    assert.equal(await page.locator('main dialog').count(), 0);
    await page.goBack();
    await link.waitFor();
    assert.equal(hash(page), '#/dashboard');
    await page.goForward();
    await vpn.waitFor();
    assert.equal(hash(page), clean);
    assert.equal(await page.locator('main dialog').count(), 0);
    await page.goBack();
    await link.waitFor();
    console.log('PASS VPN outage, history, direct row and', key === 'Escape' ? 'Escape' : 'Close', width);
  }

  await page.goto(origin + '/#/escalations?item=TKT-2004');
  const preview = button(page, 'Preview escalation');
  await preview.press('Enter');
  await page.getByRole('dialog', { name: 'Escalation preview' }).waitFor();
  await page.keyboard.press('Escape');
  await page.getByRole('dialog', { name: 'Escalation preview' }).waitFor({ state: 'hidden' });
  assert.ok(await focused(preview));
  assert.equal(hash(page), '#/escalations?item=TKT-2004');
  await button(page, 'Close').click();
  await next.waitFor();
  assert.ok(await focused(next));
  assert.equal(hash(page), clean);
  await session.assertIsolation();
  await session.context.close();
  console.log('PASS nested confirmation, mouse close and direct escalation link');
}

try {
  browser = await chromium.launch({ channel: process.platform === 'win32' ? 'msedge' : undefined });
  fixture = await exportedAuthorizationFixture();
  for (const example of [
    ['employee', 'task-box', 'TaskBoxPreview', 'Task Box'],
    ['manager', 'team', 'TeamOverview', 'Team Overview'],
    ['hr_administrator', 'employee-lifecycle', 'EmployeeLifecycle', 'Employee Lifecycle'],
    ['support_agent', 'queues', 'QueueInbox', 'Queue Inbox'],
    ['admin', 'accounts', 'Accounts', 'Invitations & Accounts'],
  ]) await blockedDownload(...example);
  await checkSlowNavigation();
  await checkRenderingAndGrants();
  await checkEscalations();
} finally {
  await fixture?.db.close();
  await browser?.close();
  await server.close();
}
