import assert from 'node:assert/strict';
import { checkLegacyPage } from './live-page.mjs';

await checkLegacyPage('employees', ["dashboard.read","directory.read"], async (page) => {
  await page.getByRole('heading', {name:'Maya Solis'}).waitFor();
  const search = page.getByRole('searchbox', {name:'Search employees by name or position'});
  await search.fill('no match'); await page.getByText('No one matches your search or department filter.').waitFor();
  await page.getByRole('button', {name:'Clear filters'}).click();
  await page.getByRole('button', {name:'Operations',exact:true}).click();
  assert.equal(await page.locator('.emp-card').count(), 2);
  await search.fill('Maya'); assert.equal(await page.locator('.emp-card').count(), 1);
  const open = page.getByRole('button', {name:'View details for Maya Solis'}); await open.click();
  const dialog = page.getByRole('dialog', {name:'Maya Solis'}); await dialog.waitFor();
  assert.match(await dialog.innerText(), /Manager Work/);
  assert.doesNotMatch(await dialog.innerText(), /private@example.test|Emergency|Phone|Address/);
  await page.keyboard.press('Escape'); assert.equal(await open.evaluate(el => el === document.activeElement), true);
  await page.setViewportSize({width:320,height:640}); await open.click();
  const box = await dialog.boundingBox();
  assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= 320 && box.y + box.height <= 640);
  assert.equal(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth), true);
  await page.keyboard.press('Escape');
});
