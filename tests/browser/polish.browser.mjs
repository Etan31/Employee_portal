import assert from 'node:assert/strict';
import { openSession, setBrowserTextSize } from '../helpers/portal-browser.mjs';
import { test } from '../helpers/browser-test.mjs';

const viewports = [[1440, 900], [820, 1024], [390, 844], [320, 640], [568, 320]];

async function setLayoutViewport(page, width, height) {
  await page.setViewportSize({ width, height });
  // Let a render frame apply the resized viewport before reading layout boxes.
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function checkAccount(portal) {
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  const session = await openSession(portal, { active: false }, {
    async respond({ path }) {
      if (path === '/auth/v1/token') {
        await pending;
        return { status: 400, json: { message: 'Invalid email or password.' } };
      }
    },
  });
  const { page, context } = session;
  const cdp = await context.newCDPSession(page);
  await page.goto(portal.origin + '/#/login', { waitUntil: 'domcontentloaded', timeout: 45_000 });
  const email = page.getByLabel('Email', { exact: true });
  const password = page.getByLabel('Password', { exact: true });
  await email.waitFor();
  await page.keyboard.press('Tab');
  assert.ok(await email.evaluate(input => input === document.activeElement &&
    getComputedStyle(input.parentElement).outlineStyle === 'solid'));
  await email.fill('staff@example.test');
  await password.fill('fixture-password');
  await page.keyboard.press('Tab');
  const toggle = page.getByRole('button', { name: 'Show password' });
  assert.ok(await toggle.evaluate(node => node.matches(':focus-visible') && getComputedStyle(node).outlineStyle === 'solid'));
  await page.keyboard.press('Space');
  assert.equal(await password.getAttribute('type'), 'text');
  assert.equal(await password.inputValue(), 'fixture-password');
  await page.getByRole('button', { name: 'Hide password' }).click();
  await page.getByRole('button', { name: 'Log In' }).click();
  const busy = page.getByRole('button', { name: 'Signing in…' });
  await busy.waitFor();
  assert.ok(await busy.isDisabled());
  assert.ok(await busy.evaluate(node => node.getAnimations({ subtree: true })
    .every(animation => animation.effect.getComputedTiming().endTime < 1)), 'Reduced motion stops the pending spinner');
  release();
  await page.getByRole('alert').waitFor();
  assert.ok(await page.getByRole('button', { name: 'Log In' }).isEnabled());
  for (const standard of [16, 32]) {
    await setBrowserTextSize(page, cdp, standard);
    for (const [width, height] of viewports) {
      await setLayoutViewport(page, width, height);
      assert.ok(await page.evaluate(() => {
        const rect = selector => document.querySelector(selector).getBoundingClientRect();
        const email = rect('#email'), password = rect('#password'), submit = rect('[type=submit]');
        const alert = rect('[role=alert]');
        return document.documentElement.scrollWidth <= innerWidth && password.width >= 120 &&
          (email.bottom <= password.top || email.right <= password.left) &&
          (alert.top >= submit.bottom || alert.bottom <= submit.top) &&
          [email, password, submit].every(r => r.height >= 44);
      }), 'Usable sign-in controls at ' + width + 'px with ' + standard + 'px text');
    }
  }
  await session.assertIsolation();
  await context.close();
}

async function checkWorkload(portal) {
  const session = await openSession(portal, {
    profile: { first_name: 'Wendy', last_name: 'West' },
    permissions: ['dashboard.read', 'manager.workspace', 'task.assign_team', 'notification.read'],
  });
  const { page, context } = session;
  const cdp = await context.newCDPSession(page);
  const longName = 'Willow ' + 'Westbrook'.repeat(5);
  await page.route('**/data/workspace/manager.js*', async route => {
    const response = await route.fetch();
    await route.fulfill({ response, body: await response.text() + `
      team.push({ id: 'a', name: 'Ada', initials: 'A' }, { id: 'b', name: ${JSON.stringify(longName)}, initials: 'WW' });
    ` });
  });
  await session.signIn();
  const rows = page.locator('.mdash-workload li');
  await rows.first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await rows.nth(1).locator('.mdash-workload-name').innerText(), longName);
  for (const standard of [16, 32]) {
    await setBrowserTextSize(page, cdp, standard);
    for (const [width, height] of viewports) {
      await setLayoutViewport(page, width, height);
      const failures = await rows.evaluateAll(items => items.filter(row => {
        const avatar = row.querySelector('.mdash-avatar');
        const range = document.createRange();
        range.selectNodeContents(avatar);
        const text = range.getBoundingClientRect(), circle = avatar.getBoundingClientRect();
        const boxes = [...row.children].map(node => node.getBoundingClientRect());
        return range.getClientRects().length !== 1 || text.left < circle.left || text.right > circle.right ||
          text.top < circle.top || text.bottom > circle.bottom || row.scrollWidth > row.clientWidth + 1 ||
          boxes.some((a, i) => boxes.slice(i + 1).some(b =>
            a.right > b.left && b.right > a.left && a.bottom > b.top && b.bottom > a.top));
      }).map(row => row.innerText));
      assert.deepEqual(failures, [], 'Workload at ' + width + 'px with ' + standard + 'px text');
    }
  }
  await session.assertIsolation();
  await context.close();
}

test('Sign-in states and workload layout at enlarged text sizes', async ({ portal }) => {
  await checkAccount(portal);
  await checkWorkload(portal);
  console.log('PASS sign-in focus, pending and error states, and workload initials at 100% and 200% text');
});
