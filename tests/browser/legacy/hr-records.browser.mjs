import assert from 'node:assert/strict';
import { checkLegacyPage } from './live-page.mjs';

await checkLegacyPage('employee-records', ["dashboard.read","hr.workspace","employee.read_private"], async (page, calls) => {
  await page.getByRole('heading', {name:'Employee Records',exact:true}).waitFor();
  await page.getByText('Employee records are not available yet.').waitFor();
  assert.equal(await page.getByText('private@example.test').count(), 0);
  assert.equal(await page.getByText('Secret emergency contact').count(), 0);
  assert.equal(await page.getByLabel('Employee', {exact:true}).count(), 0);
  assert.equal(calls.some(call => call.path.endsWith('/staff_administration')), false, 'unavailable records do not query staff administration');
  await page.setViewportSize({width:390,height:844});
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
});
