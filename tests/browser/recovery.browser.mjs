import assert from 'node:assert/strict';
import { ROUTES } from '../../client/src/data/nav.js';
import { test } from '../helpers/browser-test.mjs';
import { openSession } from '../helpers/portal-browser.mjs';

// Exercise actual hashed route chunks from pnpm build, with only identity and
// the selected network failure intercepted. All guards run in the compiled SPA.
const heading = (page, name) => page.getByRole('heading', { level: 1, name, exact: true });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const sidebar = (page, path) => page.locator(`nav a[href="#/${path}"]`);
const hash = page => new URL(page.url()).hash;
const error = page => page.getByRole('alert').filter({ hasText: 'This page could not load.' });
const focused = target => target.evaluate(node => document.activeElement === node);

async function blockedDownload(sessionFor, role, path, chunk, title) {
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
  const status = page.getByRole('status').filter({ hasText: 'Loading ' + title });
  await status.waitFor({ state: 'attached' });
  await page.clock.fastForward(10001);
  await button(page, 'Reload page').waitFor();
  assert.equal(await error(page).count(), 0);
  gate.resolve();
  await error(page).waitFor();
  assert.ok(blocked);
  await page.unroute(asset);
  await heading(page, title).waitFor();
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
  await page.locator('.nx-page-loading, .nx-workspace-load').waitFor({ state: 'hidden' });
  assert.doesNotMatch(await page.locator('main').innerText(), /Sample data/);
  assert.equal(hash(page), route.route);
  assert.equal(await error(page).count(), 0);
  assert.equal(session.requests.filter(r => r.path === '/auth/v1/token').length, 1);
  await session.assertIsolation();
  await session.context.close();
  console.log('PASS delayed, blocked, healthy navigation, Back and restored bundle', role, title);
}

async function checkSlowNavigation(sessionFor) {
  const session = await sessionFor('employee');
  const { page } = session;
  await session.signIn();
  await heading(page, 'Dashboard').waitFor();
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

async function checkRenderingAndGrants(sessionFor) {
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
  await heading(page, 'Dashboard').waitFor();
  await session.assertIsolation();
  await session.context.close();
  console.log('PASS page render failure, same-route reset and grant revocation during recovery');
}


test('Production navigation recovers from chunk and render failures', async ({ builtPortal, authorization }) => {
  const sessionFor = async role => openSession(builtPortal, await authorization.accessFor(role));
  for (const example of [
    ['employee', 'task-box', 'TaskBoxPreview', 'Task Box'],
    ['manager', 'team', 'TeamOverview', 'Team Overview'],
    ['hr_administrator', 'employee-lifecycle', 'EmployeeLifecycle', 'Employee Lifecycle'],
    ['support_agent', 'queues', 'QueueInbox', 'Queue Inbox'],
    ['admin', 'accounts', 'Accounts', 'Invitations & Accounts'],
  ]) {
    await test.step(`Recover a blocked ${example[3]} download`, () => blockedDownload(sessionFor, ...example));
  }
  await test.step('Navigate away from a pending download and return', () => checkSlowNavigation(sessionFor));
  await test.step('Recover from a render failure and handle grant revocation', () => checkRenderingAndGrants(sessionFor));
});
