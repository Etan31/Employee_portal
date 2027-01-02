import assert from 'node:assert/strict';
import { expect } from '@playwright/test';
import { openSession, setBrowserTextSize } from '../helpers/portal-browser.mjs';
import { test } from '../helpers/browser-test.mjs';

const path = '/rest/v1/rpc/set_undo_countdown';
const button = (page, name) => page.getByRole('button', { name, exact: true });
const option = (page, seconds) => page.getByRole('radio', { name: seconds + ' seconds', exact: true });

async function pauseClock(page) {
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 10_000));
}

test('Undo countdown handles settings changes and multiple devices', async ({ portal }) => {
  const account = { undo_seconds: 5, undo_revision: 0 };
  const writes = [];
  let failNext = false;

  async function device(permissions, hasTouch = false) {
    const session = await openSession(portal, { permissions, profile: account }, {
      hasTouch, allowed: ['POST ' + path],
      respond({ path: requestPath, request }) {
        if (requestPath !== path) return;
        const body = request.postDataJSON();
        writes.push(body);
        if (failNext) {
          failNext = false;
          return { status: 503, json: {} };
        }
        const saved = account.undo_revision === body.expected_revision;
        if (saved) {
          account.undo_seconds = body.seconds;
          account.undo_revision++;
        }
        return { json: { saved, seconds: account.undo_seconds, revision: account.undo_revision } };
      },
    });
    await session.page.clock.install();
    await session.signIn('settings?section=undo');
    await session.page.getByRole('tabpanel', { name: 'Undo' }).waitFor();
    return session;
  }

  const first = await device(['dashboard.read', 'preferences.self', 'manager.workspace']);
  const { page } = first;
  const undo = button(page, 'Undo');
  const timer = page.getByRole('timer');
  const progress = timer.locator('circle').last();
  const dismiss = button(page, 'Dismiss undo');
  assert.deepEqual(await page.getByRole('radio').evaluateAll(items => items.map(item => item.value)), ['3', '5', '10', '20']);
  assert.ok(await option(page, 5).isChecked());
  assert.equal(writes.length, 0);
  assert.equal(await button(page, 'Save settings').count(), 0);

  await pauseClock(page);
  await option(page, 5).press('ArrowRight');
  await undo.waitFor();
  assert.deepEqual(writes[0], { seconds: 10, expected_revision: 0 });
  await page.keyboard.press('Tab');
  assert.ok(await undo.evaluate(el => el === document.activeElement));
  await expect(progress).toHaveCSS('animation-play-state', 'paused');
  await page.clock.runFor(1150);
  assert.match(await timer.innerText(), /^10s/);
  await page.clock.resume();
  await undo.press('Enter');
  await undo.waitFor({ state: 'detached' });
  await page.locator('input[value="5"]:checked:focus').waitFor();
  assert.equal(account.undo_seconds, 5);

  await pauseClock(page);
  await option(page, 3).check();
  await undo.waitFor();
  await undo.hover();
  await expect(progress).toHaveCSS('animation-play-state', 'paused');
  await page.clock.runFor(1150);
  assert.match(await timer.innerText(), /^3s/);
  await page.mouse.move(2, 2);
  await expect(progress).toHaveCSS('animation-play-state', 'running');
  await page.clock.runFor(1000);
  await timer.getByText('2s', { exact: true }).waitFor({ timeout: 2000 });
  await page.clock.runFor(2000);
  await timer.waitFor({ state: 'detached', timeout: 3500 });
  await page.clock.resume();
  assert.equal(account.undo_seconds, 3);
  assert.equal(writes.length, 3, 'expiry requires no extra write');

  await option(page, 20).check();
  await dismiss.waitFor();
  await dismiss.press('Escape');
  assert.equal(await timer.count(), 0);
  assert.equal(account.undo_seconds, 20);
  await page.reload();
  await option(page, 20).waitFor();
  assert.ok(await option(page, 20).isChecked());
  await option(page, 10).check();
  await undo.waitFor();
  await option(page, 5).check();
  await page.getByText('Undo set to 5 seconds', { exact: true }).waitFor();
  await page.getByLabel('Sidebar workspace').selectOption('employee');
  await page.getByRole('heading', { name: 'Employee dashboard' }).waitFor();
  await undo.click();
  await timer.waitFor({ state: 'detached' });
  assert.equal(account.undo_seconds, 10, 'only the latest change is undone after navigation');

  await page.goto(portal.origin + '/#/settings');
  await page.getByRole('tab', { name: 'Undo' }).click();
  failNext = true;
  await option(page, 20).click();
  await page.getByRole('alert').filter({ hasText: 'Refresh' }).waitFor();
  assert.equal(await timer.count(), 0);
  assert.ok(await option(page, 10).isChecked());
  await button(page, 'Dismiss').click();

  await option(page, 20).check();
  await undo.waitFor();
  await undo.focus();
  const other = await device(['dashboard.read', 'preferences.self'], true);
  assert.ok(await option(other.page, 20).isChecked());
  await other.page.setViewportSize({ width: 320, height: 400 });
  const client = await other.context.newCDPSession(other.page);
  await setBrowserTextSize(other.page, client, 32);
  await option(other.page, 10).tap();
  const banner = other.page.locator('.nx-undo');
  await banner.waitFor();
  assert.ok(await banner.evaluate(el => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight &&
    [...el.querySelectorAll('button')].every(button => button.offsetHeight >= 44 && button.offsetWidth >= 44)),
  'banner and actions fit a small screen at 200% text');
  await button(other.page, 'Dismiss undo').tap();
  await undo.click();
  await page.getByRole('alert').filter({ hasText: 'changed elsewhere' }).waitFor();
  assert.ok(await option(page, 10).isChecked(), 'a stale Undo cannot replace the other device’s change');
  await option(other.page, 5).tap();
  await banner.waitFor();
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await page.locator('input[value="5"]:checked').waitFor();
  for (const session of [first, other]) {
    await session.assertIsolation();
    await session.context.close();
  }
  console.log('PASS countdown, focus, expiry, dismissal, device sync, failed writes and stale Undo');
});
