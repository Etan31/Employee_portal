import assert from 'node:assert/strict';
import { openSession } from '../helpers/portal-browser.mjs';
import { test } from '../helpers/browser-test.mjs';

const permissions = [
  'dashboard.read', 'time.self', 'profile.self', 'directory.read', 'preferences.self', 'org.read',
  'ticket.self', 'manager.workspace', 'team.read', 'attendance.review',
];

async function fits(locator) {
  await locator.first().waitFor();
  assert.deepEqual(await locator.evaluateAll(nodes => nodes.filter(node =>
    node.clientWidth && node.scrollWidth > node.clientWidth + 1
  ).map(node => [node.className, node.clientWidth, node.scrollWidth])), [], String(locator));
}

async function visibleFocus(locator) {
  await locator.page().waitForFunction(() => document.activeElement.matches(':focus-visible'));
  assert.ok(await locator.evaluate(node => {
    const r = node.getBoundingClientRect();
    const main = node.closest('main').getBoundingClientRect();
    const top = Math.max(r.top, main.top), bottom = Math.min(r.bottom, main.bottom);
    const center = document.elementFromPoint(r.x + r.width / 2, (top + bottom) / 2);
    return node === document.activeElement && getComputedStyle(node).outlineStyle !== 'none' &&
      bottom - top >= Math.min(40, r.height) && node.contains(center);
  }), 'Visible keyboard focus on ' + locator);
}

async function targets(locator) {
  await locator.first().waitFor();
  assert.ok(await locator.evaluateAll(nodes => {
    const rects = nodes.map(node => node.getBoundingClientRect());
    return rects.every((r, i) => r.width >= 44 && r.height >= 44 && rects.slice(i + 1).every(other =>
      r.right <= other.left || other.right <= r.left || r.bottom <= other.top || other.bottom <= r.top));
  }), 'Separate 44px targets for ' + locator);
}

async function checkTime(page, enlarged) {
  const panel = page.locator('.attendance-preview > [role=tabpanel]:not([hidden])');
  for (const [width, height] of [[1440, 900], [820, 1024], [390, 844], [320, 568], [320, 581], [320, 720], [320, 640]]) {
    await page.setViewportSize({ width, height });
    for (const name of ['Corrections', 'Leave', 'Attendance']) {
      const tab = page.getByRole('tab', { name, exact: true });
      await tab.press('Enter');
      await page.keyboard.press('Tab');
      await visibleFocus(panel);
      assert.equal(await tab.getAttribute('aria-controls'), await panel.getAttribute('id'));
      const result = await panel.evaluate(el => {
        const main = el.closest('main');
        const nested = getComputedStyle(el).overflowY === 'auto';
        const scroller = nested ? el : main;
        scroller.scrollTop = scroller.scrollHeight;
        const bottom = el.getBoundingClientRect().bottom;
        const end = el.lastElementChild.getBoundingClientRect().bottom;
        return { nested, reachable: end <= bottom + 1 && bottom <= main.getBoundingClientRect().bottom + 1 };
      });
      assert.ok(result.reachable, name + ' end at ' + width + 'x' + height);
      if (enlarged && width === 320) assert.equal(result.nested, false);
      if (!enlarged && width === 1440) assert.equal(result.nested, true);
      await fits(page.locator('main, .attendance-preview-panel, .leave-preview-date-range'));
    }
  }
}

async function checkMonth(page) {
  const month = page.locator('.rdp-month');
  await targets(month.locator('.rdp-day_button'));
  await fits(month.locator('.rdp-weekday, .rdp-day_button, .rdp-caption_label'));
  assert.ok(await month.evaluate(el => {
    const caption = el.querySelector('.rdp-caption_label').getBoundingClientRect();
    return [...el.querySelectorAll('.rdp-button_next, .rdp-button_previous')].every(button => {
      const r = button.getBoundingClientRect();
      return r.left >= caption.right || r.right <= caption.left || r.top >= caption.bottom;
    }) && [...el.querySelectorAll('.rdp-day_button')].every(day =>
      day.scrollHeight <= day.clientHeight + 1 && getComputedStyle(day).whiteSpace === 'nowrap');
  }), 'Month caption clears arrows and two-digit days stay in their cells');
}

async function checkPages(page, origin) {
  const go = async (route, selector) => {
    await page.goto(origin + '/#/' + route);
    await page.locator(selector).first().waitFor();
    await page.evaluate(() => document.fonts.ready);
  };

  await go('team-calendar', '.mcal-picker');
  const trigger = page.locator('.mcal-picker button').first();
  await trigger.press('Enter');
  await checkMonth(page);
  const date = page.locator('.rdp-day_button').filter({ hasText: /^20$/ });
  await date.press('ArrowRight');
  await visibleFocus(page.locator('.rdp-day_button').filter({ hasText: /^21$/ }));
  await page.keyboard.press('Enter');
  await visibleFocus(trigger);
  await fits(page.locator('.mcal-agenda'));

  for (const [route, selector] of [
    ['profile', '.mprofile-work'],
    ['org-view', '.org-preview-feedback'],
    ['employees', '.edir-feedback'],
    ['attendance-exceptions', '.nx-preview-feedback'],
    ['settings', '.settings-preview__tabs'],
  ]) {
    await go(route, selector);
    await fits(page.locator(selector));
  }

  await go('helpdesk', '.helpdesk-preview__new');
  const opener = page.locator('.helpdesk-preview__new');
  await opener.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'New ticket' });
  await dialog.waitFor();
  assert.equal(await dialog.getByLabel('Subject').inputValue(), '');
  assert.equal(await dialog.getByLabel('Description').inputValue(), '');
  assert.ok(await dialog.getByRole('button', { name: 'Submit ticket' }).isDisabled());
  await fits(dialog.locator('.nx-preview-dialog__body, .helpdesk-preview__form-field'));
  await page.keyboard.press('Escape');
  await visibleFocus(opener);
}

test('Responsive layouts, focus and touch targets', async ({ portal }) => {
  for (const enlarged of [false, true]) {
    const session = await openSession(portal, { permissions }, { hasTouch: true });
    const { page, context } = session;
    if (enlarged) {
      const client = await context.newCDPSession(page);
      await client.send('Page.setFontSizes', { fontSizes: { standard: 32 } });
    }
    await session.signIn('time-management');
    await page.locator('.attendance-preview').waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), enlarged ? '32px' : '16px');
    await checkTime(page, enlarged);
    await checkPages(page, portal.origin, enlarged);
    await session.assertIsolation();
    await context.close();
    console.log('PASS responsive layouts, keyboard focus and touch targets at ' + (enlarged ? '200%' : '100%') + ' text');
  }
});
