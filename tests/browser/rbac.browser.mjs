import assert from 'node:assert/strict';
import { ROUTES, WORKSPACES } from '../../client/src/data/nav.js';
import { canAccess } from '../../client/src/utils/access.js';
import { test } from '../helpers/browser-test.mjs';
import { openSession, waitForDashboardHeading } from '../helpers/portal-browser.mjs';

const heading = (page, name) => page.getByRole('heading', { level: 1, name, exact: true });
const focus = page => page.evaluate(() => window.dispatchEvent(new Event('focus')));
const noOverflow = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

async function verifyRoute(portal, visited, session, item, access, home) {
  const { page, assertIsolation } = session;
  await page.goto(portal.origin + '/' + item.route);
  const title = item.pageTitle;
  if (!canAccess(item, access.permissions)) {
    await page.locator('.nx-shell-breadcrumb').filter({ hasText: 'Page unavailable' }).waitFor();
    await heading(page, "You don't have access to this page").waitFor();
    assert.equal(await heading(page, title).count(), 0, 'denied child rendered on ' + item.route);
    assert.equal(await page.getByText('Sample data', { exact: true }).count(), 0);
  } else {
    if (item.id === 'dashboard' || item.id === 'my-dashboard') {
      await waitForDashboardHeading(page, item.id === 'dashboard' ? home : undefined);
      await page.locator('.edash, .nx-workspace-preview').waitFor();
    } else {
      const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb', exact: true });
      const parent = WORKSPACES.find(workspace => workspace.id === item.workspace)?.label ?? 'Employee portal';
      await breadcrumb.getByText(parent, { exact: true }).waitFor();
      const pageHeading = breadcrumb.getByRole('heading', { level: 1, name: title, exact: true });
      await pageHeading.waitFor();
      assert.equal(await pageHeading.getAttribute('aria-current'), 'page');
      assert.equal(await pageHeading.evaluate(node => getComputedStyle(node).fontSize), '18px');
      await page.locator('.nx-page-loading, .nx-workspace-load').waitFor({ state: 'hidden' });
    }
    assert.doesNotMatch(await page.getByRole('main').innerText(),
      /Sample data|fictional|Maya Chen|TKT-200[0-9]/i, item.route);
    assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1);
    for (const link of await page.locator('a[href^="#/"]').evaluateAll(links => links.map(link => link.hash))) {
      assert.doesNotMatch(link, /^#\/(admin|manager|hr|support)(\/|$)/);
      const [hash] = link.split('?');
      assert.ok(canAccess(ROUTES.find(route => route.route === hash), access.permissions), item.route + ' linked to ' + link);
    }
    if (item.id === 'time-management' && !visited.has(item.route)) {
      for (const name of ['Attendance', 'Corrections', 'Leave']) {
        const tab = page.getByRole('tab', { name, exact: true });
        await tab.press('Enter');
        await page.getByRole('tabpanel', { name, exact: true }).waitFor();
        assert.equal(await tab.getAttribute('aria-selected'), 'true');
      }
    }
    if (!visited.has(item.route)) {
      for (const width of [820, 390, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await noOverflow(page), item.route + ' overflow at ' + width);
      }
    }
    visited.add(item.route);
  }
  await assertIsolation();
}

async function reviewAccount(portal, visited, access, home) {
  const session = await openSession(portal, access);
  const { page, context, requests } = session;
  await session.signIn();
  await page.waitForURL('**/#/dashboard');
  await waitForDashboardHeading(page, home);
  const links = await page.locator('.nx-sidebar a').evaluateAll(links => links.map(link => link.hash));
  for (const route of ROUTES.filter(route => !route.hidden || route.workspace)) {
    assert.equal(links.includes(route.route), canAccess(route, access.permissions), route.route + ' sidebar visibility');
  }
  for (const item of ROUTES) await verifyRoute(portal, visited, session, item, access, home);
  await page.goto(portal.origin + '/#/not-a-route');
  await heading(page, "We couldn't find that page").waitFor();
  await page.getByRole('button', { name: 'Go to workspace', exact: true }).click();
  await waitForDashboardHeading(page, home);
  await page.reload();
  await waitForDashboardHeading(page, home);
  session.setAccess({ active: false, roles: [], permissions: [] });
  await focus(page);
  await page.locator('.nx-error__code').filter({ hasText: '403' }).waitFor();
  assert.equal(await page.locator('.nx-sidebar').count(), 0);
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await page.getByRole('button', { name: 'Log In', exact: true }).waitFor();
  assert.ok(requests.some(request => request.path === '/auth/v1/logout'));
  assert.equal(await page.evaluate(() => sessionStorage.getItem('nx:identity')), null);
  await session.assertIsolation();
  await context.close();
  console.log('PASS', home, 'all registered hashes, unknown hash, reload, focus revocation and sign-out');
}

async function verifyReturn(portal, access, requested, expected, slow = false) {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const session = await openSession(portal, access, {
    async respond({ path }) { if (slow && path.endsWith('/get_access_context')) await gate; },
  });
  await session.signIn(requested);
  if (slow) {
    await session.page.getByText('Signing you in…', { exact: true }).waitFor();
    assert.equal(await session.page.locator('.nx-sidebar').count(), 0);
    release();
  }
  await session.page.waitForURL('**/#/' + expected);
  await session.page.locator('main h1').waitFor();
  await session.assertIsolation();
  await session.context.close();
}

async function verifyRecovery(portal, access, failed) {
  let unavailable = failed;
  const session = await openSession(portal, { ...access, active: false }, {
    respond({ path }) {
      if (unavailable && path.endsWith('/get_access_context')) return { status: 503, json: { message: 'Unavailable' } };
    },
  });
  const { page } = session;
  await session.signIn();
  await page.locator('.nx-error__code').filter({ hasText: failed ? '503' : '403' }).waitFor();
  assert.equal(await page.locator('.nx-sidebar').count(), 0);
  unavailable = false;
  session.setAccess(access);
  await page.getByRole('button', { name: 'Retry', exact: true }).click();
  await waitForDashboardHeading(page);
  await session.assertIsolation();
  await session.context.close();
}

test('Workspace routes enforce role grants and recover from access failures', async ({ portal, authorization }) => {
  const visited = new Set();
  const employee = await authorization.accessFor('employee');
  const admin = await authorization.accessFor('admin');
  await test.step('Review Employee dashboard access', () => reviewAccount(portal, visited, employee, 'Employee portal'));
  for (const workspace of WORKSPACES) {
    const code = ({ hr: 'hr_administrator', support: 'support_agent' })[workspace.id] ?? workspace.id;
    await test.step(`Review ${workspace.label} access`, async () => {
      await reviewAccount(portal, visited, await authorization.accessFor(code), workspace.label);
    });
  }
  // The original authorization export predates the fallback grant. Exercise it separately.
  const fallback = { ...admin, permissions: [...admin.permissions, 'leave.approve_fallback'] };
  const session = await openSession(portal, fallback);
  await session.signIn();
  await waitForDashboardHeading(session.page, 'System Administration');
  await verifyRoute(portal, visited, session, ROUTES.find(route => route.id === 'admin/fallback-approvals'), fallback);
  await session.context.close();
  assert.equal(ROUTES.length, 40);
  assert.equal(visited.size, 40);
  await test.step('Return to a permitted route after sign-in', async () => {
    await verifyReturn(portal, employee, 'settings', 'settings', true);
    await verifyReturn(portal, employee, 'accounts', 'dashboard');
    await verifyReturn(portal, admin, 'accounts', 'accounts');
  });
  await test.step('Recover after a 403 or 503 access response', async () => {
    await verifyRecovery(portal, employee, false);
    await verifyRecovery(portal, employee, true);
  });
  console.log('PASS 40 permitted destinations, fallback grant fixture, return destinations and 403/503 recovery');
});
