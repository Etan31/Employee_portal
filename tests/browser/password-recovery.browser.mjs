import assert from 'node:assert/strict';
import { openSession } from '../helpers/portal-browser.mjs';
import { test } from '../helpers/browser-test.mjs';

const allowed = ['POST /auth/v1/recover', 'PUT /auth/v1/user'];
const callback = '#access_token=reset-test&refresh_token=not-saved&type=recovery&token_type=bearer&expires_in=3600';
const button = (page, name) => page.getByRole('button', { name, exact: true });
const heading = (page, name) => page.getByRole('heading', { name, exact: true }).waitFor();
async function checkLayout(page) {
  for (const [width, height] of [[1440, 900], [768, 1024], [390, 844], [320, 568], [568, 320]]) {
    await page.setViewportSize({ width, height });
    assert.ok(await page.evaluate(() => {
      const controls = [...document.querySelectorAll('main button, main a, main input')];
      return document.documentElement.scrollWidth <= innerWidth && controls.every(control =>
        control.offsetHeight >= 44 && control.getBoundingClientRect().right <= innerWidth + 1);
    }), 'Account controls fit ' + width);
  }
}

async function requestLink(portal) {
  let count = 0;
  const session = await openSession(portal, {}, {
    allowed,
    respond({ path, request }) {
      if (path !== '/auth/v1/recover') return;
      assert.equal(request.postDataJSON().email, 'staff@example.test');
      if (++count === 1) return { status: 503, json: { message: 'provider detail' } };
      return { json: {} };
    },
  });
  const { page } = session;
  await page.clock.install();
  await page.goto(portal.origin + '/#/login');
  await page.getByRole('link', { name: 'Forgot password?' }).click();
  await heading(page, 'Forgot your password?');
  await checkLayout(page);
  await button(page, 'Send reset link').click();
  await page.getByRole('alert').waitFor();
  assert.equal(count, 0);
  const email = page.getByLabel('Work email');
  await email.fill('staff@example.test');
  await email.press('Enter');
  await page.getByText('We couldn’t request a reset link. Please try again.').waitFor();
  await button(page, 'Send reset link').click();
  await heading(page, 'Check your inbox');
  assert.equal(count, 2);
  assert.ok(await page.getByRole('button', { name: /Resend link in/ }).isDisabled());
  await checkLayout(page);
  await page.clock.runFor(61000);
  await button(page, 'Resend link').click();
  await page.getByText('Reset link requested again.').waitFor();
  assert.equal(count, 3);
  await button(page, 'Use a different email').click();
  assert.equal(await email.inputValue(), 'staff@example.test');
  await page.getByRole('link', { name: 'Back to login' }).click();
  await heading(page, 'Welcome back');
  await session.assertIsolation();
  await session.context.close();
}

async function changePassword(portal) {
  let saves = 0, logouts = 0;
  const session = await openSession(portal, { permissions: ['dashboard.read'] }, {
    allowed,
    respond({ method, path, request }) {
      if (path === '/auth/v1/user' || path === '/auth/v1/logout') {
        assert.equal(request.headers().authorization, 'Bearer reset-test');
      }
      if (method === 'PUT') {
        assert.deepEqual(request.postDataJSON(), { password: 'new-test-password' });
        if (++saves === 1) return { status: 422, json: { message: 'provider detail' } };
      }
      if (path === '/auth/v1/logout' && ++logouts === 1) return { status: 503, json: {} };
    },
  });
  const { page } = session;
  await page.goto(portal.origin + '/' + callback);
  await heading(page, 'Create a new password');
  assert.equal(page.url(), portal.origin + '/#/reset-password');
  await checkLayout(page);
  const password = page.getByLabel('New password', { exact: true });
  const confirm = page.getByLabel('Confirm password', { exact: true });
  await password.fill('new-test-password');
  await button(page, 'Show new password').click();
  assert.equal(await password.getAttribute('type'), 'text');
  await button(page, 'Hide new password').click();
  await confirm.fill('another-test-password');
  await button(page, 'Reset password').click();
  await page.getByText(/Passwords don’t match/).waitFor();
  assert.equal(saves, 0);
  await confirm.fill('new-test-password');
  await button(page, 'Reset password').click();
  await page.getByText('Choose a different password and try again.').waitFor();
  await button(page, 'Reset password').click();
  await button(page, 'Retry sign out').click();
  await page.getByText('You can now log in to Nexus with your new password.').waitFor();
  assert.equal(saves, 2);
  assert.equal(logouts, 2);
  assert.equal(session.requests.some(r => r.path.includes('get_access_context')), false);
  assert.equal(await page.evaluate(() => /reset-test|not-saved/.test(JSON.stringify([localStorage, sessionStorage]))), false);
  await page.getByRole('link', { name: 'Back to login' }).click();
  await heading(page, 'Welcome back');
  await session.assertIsolation();
  await session.context.close();
}

async function invalidLinks(portal) {
  const session = await openSession(portal, { permissions: ['dashboard.read'] }, {
    allowed,
    respond({ path }) {
      if (path === '/auth/v1/user') return { status: 401, json: {} };
    },
  });
  const { page } = session;
  for (const hash of ['#/reset-password', '#error=access_denied&error_code=otp_expired', callback]) {
    await page.goto(portal.origin + '/?visit=' + hash.length + hash);
    await heading(page, 'This link has expired');
    assert.equal(new URL(page.url()).hash, '#/reset-password');
    assert.equal(await page.locator('input').count(), 0);
    await page.getByRole('link', { name: 'Request a new link' }).click();
    await heading(page, 'Forgot your password?');
  }
  await session.signIn();
  await page.waitForURL('**/#/dashboard');
  await page.goto(portal.origin + '/#/reset-password');
  await heading(page, 'This link has expired');
  assert.equal(await page.locator('input').count(), 0, 'an ordinary session cannot supply the reset credentials');
  assert.equal(session.requests.some(r => r.method === 'PUT'), false);
  await session.assertIsolation();
  await session.context.close();
}

test('Password recovery, validation and expired links', async ({ portal }) => {
  await test.step('Request a password reset link', () => requestLink(portal));
  await test.step('Reset the password and sign in again', () => changePassword(portal));
  await test.step('Reject invalid and expired links', () => invalidLinks(portal));
  console.log('PASS work email, retry, scoped recovery, password validation, sign out and expired links');
});
