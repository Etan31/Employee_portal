import assert from 'node:assert/strict';
import { ROUTES } from '../../client/src/data/nav.js';
import { ERROR_CONTENT } from '../../client/src/pages/ErrorPage/errorContent.js';
import { openSession, setBrowserTextSize } from '../helpers/portal-browser.mjs';
import { test } from '../helpers/browser-test.mjs';

const permissions = [...new Set([...ROUTES.flatMap(route => route.permissions), 'notification.read'])];
const sizes = [[1366, 900], [820, 1024], [360, 400]];
const states = ['empty', 'skeleton', 'error', 'unavailable'];

async function checkEmptyFeatures(portal, page) {
  const main = page.getByRole('main');
  const open = async route => { await page.goto(portal.origin + '/#/' + route); };
  const cases = [
    ['profile', 'tab', 'Emergency contacts'],
    ['org-view', 'combobox', 'Department'],
    ['time-management', 'heading', 'Hours trend'],
    ['team', 'heading', 'Direct reports'],
    ['team-tasks', 'heading', 'Task list'],
    ['team-reports', 'button', 'Leave'],
    ['people-administration', 'heading', 'Employee roster'],
    ['leave-policies', 'heading', 'Effective rules'],
    ['people-reports', 'heading', 'Daily leave trend'],
    ['queues', 'searchbox', 'Search tickets'],
    ['knowledge-base', 'heading', 'Published articles'],
    ['escalations', 'heading', 'Escalation timeline'],
    ['roles-permissions', 'heading', 'Permission matrix'],
    ['integrations', 'button', 'Sync history'],
    ['system-health', 'heading', 'Availability trend'],
  ];
  for (const [route, role, name] of cases) {
    await open(route);
    await main.getByRole(role, { name, exact: true }).waitFor();
    assert.doesNotMatch(await main.innerText(), /Sample data|fictional|Maya Chen|Elliot Reed/, route);
  }

  for (const [route, action, field, submit] of [
    ['employee-lifecycle', 'Add staff member', 'Work email', 'Save staff record'],
    ['holiday-administration', 'Add holiday', 'Holiday name', 'Add holiday'],
    ['organization-configuration', 'Add department', 'Department name', 'Create department'],
  ]) {
    await open(route);
    await main.getByRole('button', { name: action, exact: true }).click();
    const dialog = page.getByRole('dialog', { name: action, exact: true });
    assert.equal(await dialog.getByLabel(field, { exact: true }).inputValue(), '');
    assert.ok(await dialog.getByRole('button', { name: submit, exact: true }).isDisabled());
    await page.keyboard.press('Escape');
  }
  console.log('PASS feature controls and blank forms across five workspaces');
}

async function checkCards(portal, page, example) {
  await page.goto(portal.origin + '/tests/fixtures/preview-states.html#/' + example);
  const fixture = page.locator('[data-example="' + example + '"]');
  await fixture.waitFor({ state: 'attached' });
  const [group, state] = example.split('/');
  if (group !== 'cards') {
    const message = group === 'F04' ? '.nx-search-preview__message' : '.nx-preview-feedback';
    assert.match(await fixture.locator(message).innerText(), {
      empty: /No results|No notifications/, skeleton: /Loading/, error: /could not/, unavailable: /unavailable/,
    }[state]);
    return;
  }
  const results = await fixture.locator('[data-card]').evaluateAll((cards, kind) => cards.map(card => {
    const selector = kind === 'no-results' ? '.nx-preview-feedback' : '.nx-preview-feedback--' + kind;
    const message = card.querySelector(selector);
    return {
      id: card.dataset.card,
      role: message?.getAttribute('role'),
      visible: !!message?.getClientRects().length && !!message.innerText.trim(),
      overflow: card.scrollWidth > card.clientWidth + 1,
      activeSubmit: !!card.querySelector('input[type=file]:enabled, button[type=submit]:enabled'),
    };
  }), state);
  assert.equal(results.length, state === 'no-results' ? 6 : 45);
  assert.deepEqual(results.filter(result => !result.visible || result.overflow || result.activeSubmit ||
    result.role !== (state === 'error' ? 'alert' : 'status')), [], example);
}

async function checkPageHeadings(portal, page) {
  // Exercise every page title together at the widths available inside the portal shell.
  await page.setViewportSize({ width: 1440, height: 900 });
  await checkCards(portal, page, 'cards/empty');
  const main = page.getByRole('main');
  const client = await page.context().newCDPSession(page);
  for (const size of [16, 32]) {
    await setBrowserTextSize(page, client, size);
    for (const width of [273, 343, 430, 1125]) {
      await main.evaluate((node, width) => { node.style.width = width + 'px'; }, width);
      await page.waitForFunction(width => document.querySelector('main').clientWidth === width, width);
      const headers = await main.evaluate(node => {
        return [...node.querySelectorAll('.nx-page-heading')].map(header => {
          const title = header.querySelector('h1');
          return {
            title: title.innerText,
            size: getComputedStyle(title).fontSize,
            readable: title.checkVisibility() && title.scrollWidth <= title.clientWidth + 1 &&
              header.scrollWidth <= header.clientWidth + 1,
          };
        });
      });
      assert.equal(headers.length, 43);
      assert.deepEqual(headers.filter(header => !header.readable || header.size !== `${size * 1.125}px`), [],
        `Page headings at ${width}px with ${size}px browser text`);
    }
  }
  await main.evaluate(node => node.style.removeProperty('width'));
  await setBrowserTextSize(page, client, 16);
  await client.detach();
  console.log('PASS inline page headings at normal and doubled browser text');
}

test('Workspace previews, empty states and recovery layouts', async ({ portal }) => {
  const { page, signIn, assertIsolation } = await openSession(portal, { permissions });
  page.setDefaultNavigationTimeout(45000);
  await signIn();
  await page.waitForURL('**/#/dashboard');
  await checkEmptyFeatures(portal, page);
  await checkPageHeadings(portal, page);

  // F01–03 use the real authentication and access paths covered by identity and RBAC tests.
  // F04–05 are overlays. Business pages without a search field need no search-result variant.
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    for (const group of ['cards', 'F04', 'F05']) {
      for (const state of states) await checkCards(portal, page, group + '/' + state);
    }
    await checkCards(portal, page, 'cards/no-results');
    console.log(`PASS 47 preview cards and search examples at ${width} × ${height}`);
  }

  for (const [code, { title }] of Object.entries(ERROR_CONTENT)) {
    await page.goto(portal.origin + '/tests/fixtures/preview-states.html#/status/' + code);
    await page.getByRole('heading', { name: title, exact: true }).waitFor();
    await page.getByRole('button', { name: 'Go to workspace' }).focus();
    assert.ok(await page.getByRole('button', { name: 'Go to workspace' }).evaluate(button => {
      const rect = button.getBoundingClientRect();
      return rect.top >= 0 && rect.bottom <= window.innerHeight;
    }), 'Reachable recovery action for ' + code);
  }
  await page.goto(portal.origin + '/tests/fixtures/preview-states.html#/crash');
  await page.getByRole('button', { name: 'Reload' }).waitFor();
  await assertIsolation();
  console.log('PASS eight error layouts and standalone render recovery');
});
