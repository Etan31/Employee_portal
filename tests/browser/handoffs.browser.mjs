import assert from 'node:assert/strict';
import { openSession, startPortal } from '../helpers/portal-browser.mjs';

const portal = await startPortal();
const permissions = ['dashboard.read', 'task.self', 'time.self'];
const task = 'Review January coverage plan';
const focused = locator => locator.evaluate(node => document.activeElement === node);

try {
  const session = await openSession(portal, { permissions });
  const { page } = session;
  await session.signIn('task-box?item=TSK-1151');
  await page.getByRole('heading', { name: task }).waitFor();
  assert.equal(await page.getByRole('button', { name: task }).getAttribute('aria-pressed'), 'true');
  await page.reload();
  await page.getByRole('heading', { name: task }).waitFor();

  async function openFromHome(title, target) {
    await page.goto(portal.origin + '/#/dashboard');
    await page.getByRole('button', { name: new RegExp(title) }).press('Enter');
    const link = page.getByRole('dialog').getByRole('link');
    assert.equal(await link.getAttribute('href'), '#/' + target);
    await link.press('Enter');
    await page.waitForURL(portal.origin + '/#/' + target);
  }

  for (const [width, height] of [[1280, 800], [768, 900], [390, 844], [320, 400]]) {
    await page.setViewportSize({ width, height });
    await openFromHome(task, 'task-box?item=TSK-1151');
    // The outgoing dashboard dialog has the same task title until React switches pages.
    await page.getByRole('heading', { name: 'Task Box', level: 1, exact: true }).waitFor();
    await page.getByRole('heading', { name: task }).waitFor();
    if (width <= 700) {
      await page.getByRole('dialog', { name: task }).waitFor();
      await page.keyboard.press('Escape');
      await page.getByRole('dialog').waitFor({ state: 'hidden' });
      assert.ok(await focused(page.getByRole('button', { name: task })));
    }
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    await page.getByRole('dialog').getByLabel('Title', { exact: true }).press('Enter');
    assert.ok(await page.getByRole('button', { name: 'Create task' }).isDisabled());
    await page.keyboard.press('Escape');
    await openFromHome('Annual leave', 'time-management?item=LV-1028');
    const review = page.getByRole('button', { name: 'Review cancellation' });
    await review.press('Enter');
    const confirm = page.getByRole('dialog', { name: 'Cancel leave request LV-1028?' });
    assert.ok(await confirm.getByRole('button', { name: 'Cancel leave request' }).isDisabled());
    await page.keyboard.press('Escape');
    assert.ok(await focused(review));
    await page.keyboard.press('Escape');
    assert.ok(await focused(page.getByRole('button', { name: /Details for Annual leave/ })));
    await page.getByRole('tab', { name: 'Corrections', exact: true }).click();
    await page.getByRole('tab', { name: 'Leave', exact: true }).click();
    assert.equal(await page.getByRole('dialog').count(), 0);
    await openFromHome('Attendance correction', 'time-management?item=COR-1042');
    await page.getByRole('dialog', { name: /Correction details .*COR-1042/ }).waitFor();
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Open request form' }).click();
    assert.ok(await page.getByRole('button', { name: 'Submit correction' }).isDisabled());
    await page.keyboard.press('Escape');
    await page.goto(portal.origin + '/#/dashboard');
    await page.getByRole('link', { name: 'View leave' }).click();
    await page.getByRole('tabpanel', { name: 'Leave', exact: true }).waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await session.assertIsolation();
    console.log('PASS employee dashboard to Task Box, leave, corrections and nested dialogs at', width, height);
  }
  await page.goto(portal.origin + '/#/time-management?item=LV-9999');
  await page.getByRole('tabpanel', { name: 'Attendance', exact: true }).waitFor();
  assert.equal(await page.getByRole('dialog').count(), 0);
  session.setAccess({ permissions: ['dashboard.read'] });
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await page.getByText("You don't have access to this page").waitFor();
  await page.goto(portal.origin + '/#/task-box?item=TSK-1151');
  await page.getByText("You don't have access to this page").waitFor();
  assert.equal(await page.getByText(task).count(), 0);
  await session.assertIsolation();
} finally {
  await portal.close();
}
