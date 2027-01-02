import assert from 'node:assert/strict';
import { ROUTES, WORKSPACES } from '../../client/src/data/nav.js';
import { openSession, waitForDashboardHeading } from '../helpers/portal-browser.mjs';
import { test } from '../helpers/browser-test.mjs';

const permissions = [...new Set(ROUTES.flatMap(route => route.permissions))];
const switcher = page => page.getByLabel('Workspace', { exact: true });
const dashboard = page => page.locator('.nx-workspace-preview');

async function select(page, id) {
  await switcher(page).selectOption(id);
  const { label } = WORKSPACES.find(workspace => workspace.id === id);
  await waitForDashboardHeading(page, label);
  await dashboard(page).waitFor();
}

// Inject records only into the browser test that exercises populated rendering.
async function serveRecords(page, name, update) {
  await page.route('**/data/workspace/' + name + '.js*', async route => {
    const response = await route.fetch();
    await route.fulfill({ response, body: update((await response.text()) + '\n') });
  });
}

const supportTrend = `
  ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].forEach((day, i) => trend.push({
    day, date: day, received: [8, 7, 10, 9, 4][i], resolved: [6, 8, 9, 10, 3][i],
  }));
`;

async function checkLoading(portal) {
  const { page, context, signIn, assertIsolation } = await openSession(portal, { permissions });
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route('**/HRDashboard.jsx*', async route => {
    await gate;
    await route.fulfill({ status: 503, body: 'Unavailable' });
  }, { times: 1 });

  await signIn();
  await select(page, 'admin');
  await page.clock.install();
  await switcher(page).selectOption('hr');
  await page.getByRole('status').filter({ hasText: 'Loading HR Administration' }).waitFor();
  await page.clock.fastForward(10001);
  await page.getByRole('button', { name: 'Reload page' }).waitFor();
  await select(page, 'manager');
  release();
  await switcher(page).selectOption('hr');
  await page.getByRole('alert').filter({ hasText: 'dashboard could not load' }).waitFor();
  await waitForDashboardHeading(page, 'HR Administration');
  assert.equal(await page.locator('main h1').count(), 1);
  assert.equal(await dashboard(page).count(), 0);
  assert.ok(await switcher(page).isEnabled());
  await page.getByRole('button', { name: 'Reload page' }).press('Enter');
  await page.getByText('No HR requests to show.').waitFor();
  assert.equal(await switcher(page).inputValue(), 'hr');
  await assertIsolation();
  await context.close();
  console.log('PASS delayed and failed dashboard loads, switching during a load and reload recovery');
}

async function checkAccessChanges(portal) {
  const session = await openSession(portal, { permissions });
  const { page } = session;
  await serveRecords(page, 'manager', source => source + `
    pendingLeave.push({ id: 'LV-100', name: 'Test Employee', type: 'Annual leave', status: 'Pending' });
  `);
  await session.signIn();
  await page.setViewportSize({ width: 320, height: 400 });
  for (const { id } of WORKSPACES) {
    await select(page, id);
    await page.evaluate(() => document.fonts.ready);
    const heading = page.locator('main h1');
    assert.equal(await heading.count(), 1);
    assert.equal(await heading.getAttribute('aria-current'), 'page');
    assert.equal(await heading.evaluate(node => getComputedStyle(node).fontSize), '18px');
    assert.ok(await page.getByRole('navigation', { name: 'Breadcrumb' })
      .evaluate(node => node.scrollWidth <= node.clientWidth + 1), id + ' breadcrumb overflow at 320px');
    assert.ok(await dashboard(page).evaluate(el => [el, ...el.querySelectorAll('section, button, a, .support-trend-scroll')]
      .every(node => node.scrollWidth <= node.clientWidth + 1)), id + ' overflow at 320px');
  }
  await page.setViewportSize({ width: 1366, height: 700 });
  const main = page.getByRole('main');
  await main.evaluate(el => el.scrollTo(0, el.scrollHeight));
  await page.getByLabel('Sidebar workspace').selectOption('manager');
  await page.locator('.mdash').waitFor();
  assert.equal(await main.evaluate(el => el.scrollTop), 0);

  const refresh = async grants => {
    session.setAccess({ permissions: grants });
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  };
  const trigger = page.locator('[aria-labelledby="mdash-approvals"] button').first();
  await trigger.press('Enter');
  await page.getByRole('dialog').waitFor();
  await refresh(permissions.filter(grant => grant !== 'leave.approve'));
  await trigger.waitFor({ state: 'detached' });
  assert.equal(await page.getByRole('dialog').count(), 0);
  await refresh(permissions);
  await trigger.waitFor();
  assert.equal(await page.getByRole('dialog').count(), 0, 'restoring permission must not reopen a record');

  await refresh(WORKSPACES.map(item => item.permission));
  for (const { id } of WORKSPACES) {
    await select(page, id);
    await dashboard(page).getByRole('status').filter({ hasText: 'Contact your administrator' }).waitFor();
    assert.equal(await dashboard(page).locator('a, button, canvas').count(), 0);
    assert.doesNotMatch(await dashboard(page).innerText(), /Sample data/);
  }
  await session.assertIsolation();
  await session.context.close();
  console.log('PASS phone layout, sidebar switching, revoked and restored detail access and workspace-only grants');
}

async function checkChartTypography(portal) {
  const { page, context, signIn, assertIsolation } = await openSession(portal, { permissions });
  await serveRecords(page, 'time', source => source.replace(/export const attendanceWeek = null;/, `
    export const attendanceWeek = {
      period: 'This week', recordedHours: 8, scheduledHours: 8,
      days: [{ date: '2026-01-05', dateLabel: 'Monday', day: 'Mon', label: 'Mon', recorded: 8, scheduled: 8 }],
    };
  `));
  await serveRecords(page, 'manager', source => source + "attendanceTrend.push({ day: 'Mon', value: 2 });");
  await serveRecords(page, 'hr', source => source + "departments.push({ name: 'Operations', count: 2 });");
  await serveRecords(page, 'support', source => source + supportTrend);
  await serveRecords(page, 'admin', source => source + "roleDistribution.push({ role: 'Employee', count: 2 });");
  // Computed CSS alone doesn't tell us the font Chart.js passes to canvas.
  await page.addInitScript(() => {
    const draw = CanvasRenderingContext2D.prototype.fillText;
    const clear = CanvasRenderingContext2D.prototype.clearRect;
    CanvasRenderingContext2D.prototype.clearRect = function (...args) {
      this.canvas.drawnFonts = new Set();
      return clear.apply(this, args);
    };
    CanvasRenderingContext2D.prototype.fillText = function (...args) {
      (this.canvas.drawnFonts ??= new Set()).add(this.font);
      return draw.apply(this, args);
    };
  });
  await signIn();
  for (const scale of [1, 2]) {
    await page.setViewportSize({ width: scale === 1 ? 1366 : 320, height: 720 });
    await page.evaluate(value => { document.documentElement.style.fontSize = value + '%'; }, scale * 100);
    for (const id of ['employee', ...WORKSPACES.map(item => item.id)]) {
      await switcher(page).selectOption(id);
      await waitForDashboardHeading(page, WORKSPACES.find(item => item.id === id)?.label);
      await page.waitForFunction(() => document.querySelector('main canvas')?.drawnFonts?.size)
        .catch(async error => { throw new Error(`Chart for ${id} at ${scale * 100}%: ${await dashboard(page).innerText()}`, { cause: error }); });
      await page.evaluate(() => document.fonts.ready);
      const fonts = await page.locator('main canvas').evaluate(el => [...el.drawnFonts]);
      assert.ok(fonts.length, id + ' chart is missing labels');
      for (const font of fonts) {
        assert.match(font, /Plus Jakarta Sans Variable/, id + ' canvas font');
        assert.ok(parseFloat(font.match(/[\d.]+px/)[0]) >= 12 * scale, id + ' canvas size: ' + font);
      }
    }
  }
  await assertIsolation();
  await context.close();
  console.log('PASS canvas text on all five dashboards at 100% and 200%');
}

async function checkDashboardNavigation(portal) {
  const { page, context, signIn, assertIsolation } = await openSession(portal, { permissions });
  await signIn();
  await page.setViewportSize({ width: 1366, height: 370 });
  const sidebar = page.getByLabel('Sidebar workspace');
  const main = page.getByRole('main');
  const employee = page.locator('.edash');
  const current = page.locator('.nx-sidebar [aria-current="page"]');
  const scrollDown = () => main.evaluate(el => { el.scrollTop = el.scrollHeight; return el.scrollTop; });
  const atTop = async () => {
    assert.equal(await main.evaluate(el => el.scrollTop), 0);
    assert.ok((await main.locator('h1').boundingBox()).y >= (await main.boundingBox()).y);
  };

  // Preload each module so a transient loading state can't mask a stale scroll offset.
  for (const { id } of WORKSPACES) await select(page, id);
  await switcher(page).selectOption('employee');
  await employee.waitFor();
  for (const { id, label } of WORKSPACES) {
    for (const control of [switcher(page), sidebar]) {
      assert.ok(await scrollDown());
      await control.selectOption(id);
      await waitForDashboardHeading(page, label);
      await atTop();
      assert.ok(await scrollDown());
      await control.selectOption('employee');
      await employee.waitFor();
      await atTop();
    }
    await select(page, id);
    await main.getByRole('link', { name: 'My employee dashboard' }).click();
    await employee.waitFor();
    assert.equal(await sidebar.inputValue(), 'employee');
    assert.equal(await page.locator('.nx-sidebar__nav summary').filter({ hasText: label }).count(), 0);
    assert.equal(await current.innerText(), 'Dashboard');
    assert.equal(await current.getAttribute('href'), new URL(page.url()).hash);
    await waitForDashboardHeading(page);
    await atTop();
    await page.goBack();
    await waitForDashboardHeading(page, label);
    assert.equal(await sidebar.inputValue(), id);
    assert.equal(await switcher(page).inputValue(), id);
    assert.equal(await current.getAttribute('href'), '#/dashboard');
  }
  await assertIsolation();
  await context.close();
  console.log('PASS cached workspace changes, Employee shortcuts and browser Back in all four specialist roles');
}

async function checkSupportTrendText(portal) {
  const { page, context, signIn, assertIsolation } = await openSession(portal, { permissions });
  await serveRecords(page, 'support', source => source + supportTrend);
  await signIn();
  await page.addStyleTag({ content: 'html { font-size: 200% }' });
  const trend = page.getByRole('region', { name: 'Daily tickets received and resolved' });
  const expected = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', '8', '7', '10', '9', '4', '6', '8', '9', '10', '3'];

  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 400 });
    await select(page, 'manager');
    await select(page, 'support');
    await page.evaluate(() => document.fonts.ready);
    await page.getByRole('region', { name: 'Resolution trend' }).getByRole('link').focus();
    await page.keyboard.press('Tab');
    assert.ok(await trend.evaluate(el => document.activeElement === el), `Support trend focus at ${width}px`);

    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(() => document.activeElement.scrollLeft > 0);
    const readable = await trend.evaluate(el => {
      el.scrollLeft = 0;
      const { left } = el.getBoundingClientRect();
      const right = left + el.clientWidth;
      return Array.from(el.querySelectorAll('thead th:not(:first-child), tbody td'), cell => {
        const label = cell.parentElement.firstElementChild;
        const start = getComputedStyle(label).position === 'sticky' ? label.getBoundingClientRect().right : left;
        const range = document.createRange();
        range.selectNodeContents(cell);
        el.scrollLeft += range.getBoundingClientRect().left - start;
        const fragments = range.getClientRects();
        if (fragments.length === 1 && fragments[0].left >= start - 1 && fragments[0].right <= right + 1) {
          return cell.textContent;
        }
        return null;
      });
    });
    assert.deepEqual(readable, expected, `Support trend cells at ${width}px`);
    assert.ok(await page.getByRole('main').evaluate(el => el.scrollWidth <= el.clientWidth + 1));
  }
  await assertIsolation();
  await context.close();
  console.log('PASS Support trend weekdays and values at 320px and 390px with keyboard and 200% text');
}

// Alter only the modules served to this test tab. The portal has no runtime state switch.
const longName = 'علی‌رضا 👩🏽‍💻 ' + '非常に長い名前'.repeat(20) + 'A'.repeat(120);
const records = {
  manager: `
    Object.assign(coverage, { total: 2, onShift: 1, onLeave: 0, away: null });
    team.push({ id: '1', name: 'Test Employee', openTasks: null });
    pendingLeave.push({ id: 'invalid', name: ${JSON.stringify(longName)}, dates: null });
    attendanceTrend.push({ day: 'Mon', value: 1 });
  `,
  hr: `
    leaveDistribution.push({ label: 'Annual leave', hours: -1 });
    departments.push({ name: 'Operations', count: 0 });
    requestSummary.cases = Array.from({ length: 1001 }, (_, i) => ({
      id: 'HR-' + i, subject: i === 0 ? '  ' : ${JSON.stringify(longName)}, status: 'New',
    }));
    requestSummary.total = requestSummary.open = 1001;
  `,
  support: supportTrend + `
    summary.open = 1234567890;
    summary.urgent = null;
    queues.push({ name: 'Primary', open: 2, assigned: null }, { name: 'Secondary', open: 2, assigned: 1, unassigned: 1 });
    flaggedTickets.push({ subject: ${JSON.stringify(longName)}, id: null, deadline: null });
    trend[0].received = NaN;
  `,
  admin: `
    auditEvents.push({ id: 'EV-100', target: ${JSON.stringify(longName)} });
    services.push({ name: 'Notification service', status: ' ' }, null);
    roleDistribution.push({ role: 'Employee', count: null }, { role: 'Manager', count: 1 });
  `,
};

async function checkPartialRecords(portal) {
  const { page, context, signIn, assertIsolation } = await openSession(portal, { permissions });
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  for (const [name, script] of Object.entries(records)) {
    await serveRecords(page, name, source => source + '\n' + script);
  }
  await signIn();
  await page.setViewportSize({ width: 320, height: 400 });
  await page.emulateMedia({ forcedColors: 'active' });
  await page.addStyleTag({ content: 'html { font-size: 200% }' });
  const view = dashboard(page);
  for (const { id } of WORKSPACES) {
    await select(page, id);
    await view.getByText('Chart unavailable', { exact: true }).waitFor();
    if (await view.locator('summary').count()) await view.locator('summary').press('Enter');
    await view.evaluate(el => { el.dir = 'rtl'; });
    assert.ok(await view.evaluate(el => el.scrollWidth <= el.clientWidth + 1 &&
      el.closest('main').scrollWidth <= el.closest('main').clientWidth + 1), id + ' dashboard overflow');
    const content = await view.innerText();
    assert.ok(content.includes(longName), id + ' lost a record label');
    assert.doesNotMatch(content, /undefined|null|NaN|Infinity/);
    if (id === 'manager') {
      assert.equal(await view.locator('.mdash-coverage-bar, .mdash-workload-track').count(), 0);
      const trigger = view.locator('.mdash-review-row').first();
      await trigger.press('Enter');
      const dialog = page.getByRole('dialog');
      await dialog.waitFor();
      assert.equal(await dialog.getByRole('link').count(), 0);
      assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'hidden' });
      assert.ok(await trigger.evaluate(el => document.activeElement === el));
    } else if (id === 'hr') {
      assert.match(content, /0 employees/);
      assert.match(content, /No attendance exceptions/);
      assert.match(content, /Subject unavailable/);
      assert.equal(await view.locator('.hrdash-review li').count(), 6);
      assert.equal(await view.locator('.hrdash-leave-bar').count(), 0);
    } else if (id === 'support') {
      assert.equal(await view.locator('.sdash-bar').count(), 1);
      assert.equal(await view.locator('.sdash-ticket-copy').first().evaluate(el => el.tagName), 'SPAN');
      assert.match(content, /Deadline unavailable/);
      assert.equal(await view.locator('.support-trend-values abbr').count(), 1);
    } else {
      assert.match(content, /Status unavailable/);
      assert.equal(await view.locator('.adash-role-values dd').first().innerText(), 'Unavailable');
    }
  }
  await assertIsolation();
  await context.close();
  console.log('PASS partial records, 1,001 cases, unavailable charts, mixed scripts, forced colors and 200% text');
}

test('Dashboard loading, permissions, navigation and chart layouts', async ({ portal }) => {
  await test.step('Read the Support trend at narrow widths and enlarged text', () => checkSupportTrendText(portal));
  await test.step('Switch dashboards and navigate back', () => checkDashboardNavigation(portal));
  await test.step('Check chart text across all five workspaces', () => checkChartTypography(portal));
  await test.step('Recover from delayed and failed dashboard loads', () => checkLoading(portal));
  await test.step('Revoke and restore access at phone size', () => checkAccessChanges(portal));
  await test.step('Render partial records, large counts and unavailable charts', () => checkPartialRecords(portal));
});
