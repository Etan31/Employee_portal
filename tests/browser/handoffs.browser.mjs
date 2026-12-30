import assert from 'node:assert/strict';
import { openSession, startPortal } from '../helpers/portal-browser.mjs';

const portal = await startPortal();
const permissions = ['dashboard.read', 'task.self', 'time.self'];
const task = 'Review January coverage plan';
const focused = locator => locator.evaluate(node => document.activeElement === node);

async function checkEnlargedEmployeeDashboard(page) {
  const style = await page.addStyleTag({ content: 'html { font-size: 200% }' });
  const main = page.getByRole('main');
  const hours = page.locator('.edash-hours-details');
  await hours.locator('summary').press('Enter');
  const table = hours.getByRole('table');
  await table.waitFor();
  for (const width of [320, 390, 1366]) {
    await page.setViewportSize({ width, height: 720 });
    await page.evaluate(() => document.fonts.ready);
    assert.ok(await main.evaluate(el => [el, ...el.querySelectorAll('.edash-panel--attendance, .edash-shift, .edash-shift *, .edash-hours-details')]
      .every(node => node.scrollWidth <= node.clientWidth + 1)), 'Shift or daily hours overflow at ' + width);
    if (await table.evaluate(el => el.offsetWidth > el.closest('details').clientWidth + 1)) {
      const scroller = hours.getByRole('region', { name: /hours/i });
      await hours.locator('summary').focus();
      await page.keyboard.press('Tab');
      assert.ok(await focused(scroller));
      await page.keyboard.press('ArrowRight');
      await page.waitForFunction(() => document.activeElement.scrollLeft > 0);
    }
  }
  await hours.locator('summary').press('Enter');
  const tasks = page.getByRole('region', { name: 'Assigned tasks' }).getByRole('button');
  await tasks.first().waitFor();
  for (const [width, height] of [[320, 400], [568, 320]]) {
    await page.setViewportSize({ width, height });
    for (const task of await tasks.all()) {
      await task.press('Enter');
      const dialog = page.getByRole('dialog');
      const close = dialog.getByRole('button', { name: 'Close details' });
      const link = dialog.getByRole('link', { name: 'Open in Task Box' });
      await close.waitFor();
      for (const key of ['Tab', 'Shift+Tab']) {
        assert.ok(await focused(close));
        await page.keyboard.press(key);
        assert.ok(await focused(link));
        assert.ok(await link.evaluate(el => {
          const rect = el.getBoundingClientRect();
          return [rect.top + 2, rect.bottom - 2].every(y =>
            el.contains(document.elementFromPoint(rect.left + rect.width / 2, y)));
        }), 'Task Box link obscured at ' + width);
        await page.keyboard.press(key);
      }
      await page.keyboard.press('Escape');
      assert.ok(await focused(task));
    }
  }
  await style.evaluate(el => el.remove());
}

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
      assert.equal(new URL(page.url()).hash, '#/task-box');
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
    assert.equal(new URL(page.url()).hash, '#/time-management?item=LV-1028');
    await page.keyboard.press('Escape');
    assert.ok(await focused(page.getByRole('button', { name: /Details for Annual leave/ })));
    assert.equal(new URL(page.url()).hash, '#/time-management?section=leave');
    await page.getByRole('tab', { name: 'Corrections', exact: true }).click();
    await page.getByRole('tab', { name: 'Leave', exact: true }).click();
    assert.equal(await page.getByRole('dialog').count(), 0);
    await openFromHome('Attendance correction', 'time-management?item=COR-1042');
    await page.getByRole('dialog', { name: /Correction details .*COR-1042/ }).waitFor();
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    assert.ok(await focused(page.getByRole('button', { name: /COR-1042/ })));
    assert.equal(new URL(page.url()).hash, '#/time-management?section=corrections');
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
  await page.goto(portal.origin + '/#/dashboard');
  await checkEnlargedEmployeeDashboard(page);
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
