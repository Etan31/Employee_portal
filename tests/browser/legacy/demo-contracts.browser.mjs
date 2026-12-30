import assert from 'node:assert/strict';
import { checkLegacyPage } from './live-page.mjs';

await checkLegacyPage('task-box', ["dashboard.read","task.self"], async (page) => {
  const create = page.getByRole('button', {name:'Create', exact:true});
  await create.waitFor();
  await create.click();
  await page.getByLabel('Title', {exact:true}).fill('Unsaved fictional draft');
  await page.getByRole('button', {name:'Cancel', exact:true}).click();
  await create.click();
  assert.equal(await page.getByLabel('Title', {exact:true}).inputValue(), '', 'cancel discards the draft');
  await page.getByRole('button', {name:'Cancel', exact:true}).click();
  assert.equal(await page.getByText('Unsaved fictional draft', {exact:true}).count(), 0);
  assert.equal(await page.evaluate(() => sessionStorage.getItem('nx:demoSession:v1')), 'old sample must remain untouched');
});
