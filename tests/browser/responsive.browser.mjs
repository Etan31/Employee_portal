import assert from 'node:assert/strict';
import { openSession, startPortal } from '../helpers/portal-browser.mjs';

const portal = await startPortal();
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

async function checkPages(page, origin, enlarged) {
  const go = async (route, selector) => {
    await page.goto(origin + '/#/' + route);
    await page.locator(selector).first().waitFor();
    await page.evaluate(() => document.fonts.ready);
  };
  const day = number => page.locator('[data-day="2026-12-' + number + '"] button');
  await checkMonth(page);
  await day(14).press('ArrowRight');
  await visibleFocus(day(15));
  assert.match(await day(15).getAttribute('aria-label'), /15 Action.*Tuesday.*December 2026/);
  await page.keyboard.press('Enter');
  await page.getByRole('dialog', { name: /Shift details.*15 Dec/ }).waitFor();
  await page.keyboard.press('Escape');
  await visibleFocus(day(15));
  await page.getByRole('button', { name: 'List', exact: true }).tap();
  await fits(page.locator('.attendance-preview-history-table'));
  await page.locator('.attendance-preview-detail-button').first().tap();
  await page.getByRole('dialog').waitFor();
  await page.keyboard.press('Escape');

  await go('profile', '.mprofile-tabs');
  const tabs = page.locator('.mprofile-tabs [role=tab]');
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 640 });
    await fits(page.locator('main, .mprofile-tabs, .mprofile-tab-label'));
    await tabs.first().press('Home');
    for (const index of [1, 2, 0]) {
      await page.keyboard.press(enlarged ? 'ArrowDown' : 'ArrowRight');
      await visibleFocus(tabs.nth(index));
      assert.equal(await tabs.nth(index).getAttribute('aria-selected'), 'true');
      assert.equal(await tabs.nth(index).getAttribute('aria-controls'), await page.getByRole('tabpanel').getAttribute('id'));
    }
  }

  await go('team-calendar', '.mcal-picker');
  const trigger = page.locator('.mcal-picker > button');
  await trigger.press('Enter');
  await checkMonth(page);
  await day(21).press('ArrowLeft');
  await visibleFocus(day(20));
  assert.ok(await day(20).evaluate(node => {
    const date = node.getBoundingClientRect(), grid = node.closest('.nx-month-scroll').getBoundingClientRect();
    return date.left >= grid.left && date.right <= grid.right + 1;
  }), 'Following focus across the week must reveal the whole day');
  await page.keyboard.press('Enter');
  await visibleFocus(trigger);
  assert.equal(await trigger.locator('time').getAttribute('datetime'), '2026-12-20');
  assert.match(await page.locator('.mcal-toolbar h2').innerText(), /14.*18/);
  assert.ok(await page.locator('.mcal-agenda').isVisible());

  await go('attendance-exceptions', '.mgr-exceptions__dates');
  await page.locator('.mgr-exceptions__dates button').nth(1).tap();
  const issue = page.getByRole('button', { name: /Maya Chen.*Early clock-out/ });
  await issue.waitFor();
  await fits(page.locator('.mgr-exceptions__panel, .mgr-exceptions__calendar, .mgr-exceptions__calendar td, .mgr-exceptions__issue, .mgr-exceptions__times, .mgr-exceptions__reason'));
  assert.deepEqual(await issue.locator('strong').allTextContents(), ['9:00 AM', '4:30 PM']);
  assert.equal(await issue.locator('.mgr-exceptions__reason').innerText(), 'Early clock-out');
  const regular = page.getByRole('row').filter({ hasText: 'Ava Reyes' });
  assert.deepEqual(await regular.locator('td:visible strong').allTextContents(), ['9:00 AM', '5:00 PM']);
  await issue.press('Enter');
  await page.getByRole('dialog', { name: 'Attendance details' }).waitFor();
  await page.keyboard.press('Escape');
  await visibleFocus(issue);

  await go('org-view', '.org-preview-summary');
  for (const name of ['Org chart', 'Reporting list']) {
    await page.getByRole('tab', { name }).tap();
    await fits(page.locator('main, .org-preview-summary, .org-preview-summary dt, .org-preview-page-heading h1'));
    await page.getByRole('button', { name: /View work details/ }).first().tap();
    await page.getByRole('dialog').waitFor();
    await page.keyboard.press('Escape');
  }

  await go('helpdesk', '.helpdesk-preview__new');
  await page.locator('.helpdesk-preview__new').press('Enter');
  const dialog = page.getByRole('dialog', { name: 'New ticket' });
  const category = dialog.getByLabel('Category');
  await category.press('ArrowDown');
  assert.equal(await category.inputValue(), 'Access Request');
  await page.keyboard.press('Tab');
  await visibleFocus(dialog.getByLabel('Priority'));
  await fits(dialog.locator('.nx-preview-dialog__body, .helpdesk-preview__form-field'));
  assert.ok(await dialog.getByRole('button', { name: 'Submit ticket' }).isDisabled());
  await page.keyboard.press('Escape');
  await visibleFocus(page.locator('.helpdesk-preview__new'));

  await go('employees', '.edir-density');
  await targets(page.locator('.edir-density button'));
  await page.getByRole('button', { name: 'Comfortable rows' }).tap();
  assert.equal(await page.locator('.edir-directory').getAttribute('data-density'), 'comfortable');
  await fits(page.locator('.edir-email, .edir-row'));
  await go('settings', '.settings-preview__channel-trigger');
  const channels = page.locator('.settings-preview__channel-trigger');
  await targets(channels);
  await channels.first().tap();
  await page.getByRole('tooltip').waitFor();
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('tooltip').count(), 0);
}

try {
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
} finally {
  await portal.close();
}
