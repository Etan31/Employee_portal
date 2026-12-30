import assert from 'node:assert/strict';
import { ROUTES } from '../../client/src/data/nav.js';
import { ERROR_CONTENT } from '../../client/src/pages/ErrorPage/errorContent.js';
import { openSession, startPortal } from '../helpers/portal-browser.mjs';

const permissions = [...new Set([...ROUTES.flatMap(route => route.permissions), 'notification.read'])];
const sizes = [[1366, 900], [820, 1024], [360, 400]];
const states = ['empty', 'skeleton', 'error', 'unavailable'];
const portal = await startPortal();

async function checkDashboardLinks(page) {
  // Exercise a non-default record in each queue. The receiver must select the same record.
  const examples = [
    ['manager', '[aria-labelledby="mdash-approvals"] button', 'leave-approvals', '.mgr-leave__detail', 'LV-1029'],
    ['manager', '[aria-labelledby="mdash-exceptions"] button', 'attendance-exceptions', 'dialog', 'EX-1046'],
    ['hr', '[aria-labelledby="hrdash-attendance"] button', 'attendance-administration', 'dialog', 'NX-1086', 'Elliot Reed'],
    ['hr', '[aria-labelledby="hrdash-requests"] button', 'people-requests', 'dialog', 'HR-1216'],
    ['support', '[aria-labelledby="sdash-sla"] .sdash-ticket-copy', 'escalations', 'dialog', 'TKT-2002'],
    ['support', '[aria-labelledby="sdash-assigned"] .sdash-ticket-copy', 'assigned-tickets', '.support-tickets__detail', 'TKT-1998'],
    ['admin', '.adash-audit-list button', 'security-audit', 'dialog', 'EV-2415'],
  ];
  for (const [workspace, trigger, path, destination, id, expected = id] of examples) {
    await page.goto(portal.origin + '/#/dashboard');
    await page.getByLabel('Workspace', { exact: true }).selectOption(workspace);
    let link = page.locator(trigger).last();
    if (workspace !== 'support') {
      await link.press('Enter');
      link = page.getByRole('dialog').getByRole('link');
    }
    const target = '#/' + path + '?item=' + id;
    assert.equal(await link.getAttribute('href'), target);
    await link.press('Enter');
    await page.waitForURL(portal.origin + '/' + target);
    // The outgoing dashboard dialog can still contain the same record ID after the hash changes.
    const route = ROUTES.find(item => item.route === '#/' + path);
    await page.locator('.nx-workspace-preview__header h1').filter({ hasText: route.label }).waitFor();
    await page.locator(destination).filter({ hasText: expected }).waitFor();
    if (destination === 'dialog') {
      await page.keyboard.press('Escape');
      await page.getByRole('dialog').waitFor({ state: 'hidden' });
    } else {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.getByRole('button', { name: /Back to (requests|tickets)/ }).press('Enter');
    }
    const row = page.locator('main button:focus');
    await row.waitFor();
    assert.match(await row.getAttribute('aria-label') || await row.innerText(),
      path === 'attendance-exceptions' ? /Liam Cruz/ : new RegExp(expected));
    assert.equal(new URL(page.url()).hash, '#/' + path);
    await page.setViewportSize({ width: 1440, height: 960 });
  }
}

async function checkCards(page, example) {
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

async function checkWorkspaceHeaders(page) {
  // The empty fixtures render all four specialist dashboards and all 29 feature headers together.
  await page.setViewportSize({ width: 1440, height: 900 });
  await checkCards(page, 'cards/empty');
  const main = page.getByRole('main');
  const client = await page.context().newCDPSession(page);
  for (const size of [16, 32]) {
    await client.send('Page.setFontSizes', { fontSizes: { standard: size } });
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), size + 'px');
    // Constrain only the container. At 430px the badge fits beside normal text but must move at 200%.
    for (const width of [273, 343, 430, 1125]) {
      await main.evaluate((node, width) => { node.style.width = width + 'px'; }, width);
      await page.waitForFunction(width => document.querySelector('main').clientWidth === width, width);
      const headers = await main.evaluate(node => {
        return [...node.querySelectorAll('.nx-workspace-preview__header')].map(header => {
          const title = header.querySelector('h1');
          const context = header.querySelector('p');
          const badge = header.querySelector(':scope > span');
          const box = header.getBoundingClientRect();
          const text = context.getBoundingClientRect();
          const label = badge.getBoundingClientRect();
          return {
            title: title.innerText,
            readable: context.innerText.trim() && badge.innerText === 'Sample data' &&
              [title, context, badge].every(el => el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) &&
                el.scrollWidth <= el.clientWidth + 1),
            lines: Math.round(text.height / parseFloat(getComputedStyle(context).lineHeight)),
            stacked: text.width === box.width && label.left === box.left && label.top >= text.bottom,
            beside: label.left >= text.right && label.right <= box.right + 1,
          };
        });
      });
      assert.equal(headers.length, 33);
      const stack = width <= 343 || (width === 430 && size === 32);
      assert.deepEqual(headers.filter(h => !h.readable || h.lines > 4 || !(stack ? h.stacked : h.beside)),
        [], `Workspace headers at ${width}px with ${size}px browser text`);
    }
  }
  await main.evaluate(node => node.style.removeProperty('width'));
  await client.send('Page.setFontSizes', { fontSizes: { standard: 16 } });
  await client.detach();
  console.log('PASS specialist context and sample badges at normal and doubled browser text');
}

try {
  const { page, signIn, assertIsolation } = await openSession(portal, { permissions });
  await signIn();
  await page.waitForURL('**/#/dashboard');
  await checkDashboardLinks(page);
  await page.goto(portal.origin + '/#/team-tasks');
  await page.getByRole('combobox', { name: /Filter tasks/ }).fill('No matching owner');
  await page.getByText(/No matching tasks/).waitFor();
  await checkWorkspaceHeaders(page);

  // F01–03 use the real authentication and access paths covered by identity and RBAC tests.
  // F04–05 are overlays. Business pages without a search field need no search-result variant.
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    for (const group of ['cards', 'F04', 'F05']) {
      for (const state of states) await checkCards(page, group + '/' + state);
    }
    await checkCards(page, 'cards/no-results');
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
  console.log('PASS dashboard links, eight error layouts and standalone render recovery');
} finally {
  await portal.close();
}
