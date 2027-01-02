import assert from 'node:assert/strict';
import { openSession } from '../helpers/portal-browser.mjs';
import { test } from '../helpers/browser-test.mjs';

const permissions = ['dashboard.read', 'task.self', 'time.self'];

test('Dashboard links, permission revocation and unavailable record links', async ({ portal }) => {
  const session = await openSession(portal, { permissions });
  const { page } = session;
  await session.signIn('task-box?item=TSK-1151');
  const main = page.getByRole('main');
  await main.getByText('No assigned tasks').waitFor();
  assert.doesNotMatch(await main.innerText(), /TSK-1151/);

  await page.reload();
  await main.getByText('No assigned tasks').waitFor();
  assert.equal(await page.getByRole('dialog').count(), 0);

  await page.goto(portal.origin + '/#/time-management?section=leave');
  await page.getByRole('tabpanel', { name: 'Leave', exact: true }).getByText('No pending leave requests').waitFor();

  await page.goto(portal.origin + '/#/dashboard');
  await main.getByRole('link', { name: 'View leave' }).click();
  await page.getByRole('tabpanel', { name: 'Leave', exact: true }).waitFor();
  await page.goBack();
  await main.getByRole('link', { name: 'Task Box' }).click();
  await main.getByText('No assigned tasks').waitFor();

  await page.goto(portal.origin + '/#/time-management?item=LV-1014');
  await page.getByRole('tabpanel', { name: 'Attendance', exact: true }).waitFor();
  assert.doesNotMatch(await main.innerText(), /LV-1014/);
  session.setAccess({ permissions: ['dashboard.read'] });
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await page.getByText("You don't have access to this page").waitFor();
  await page.goto(portal.origin + '/#/task-box?item=TSK-1151');
  await page.getByText("You don't have access to this page").waitFor();
  await session.assertIsolation();
  console.log('PASS dashboard links, removed record links, reload and permission revocation');
});
