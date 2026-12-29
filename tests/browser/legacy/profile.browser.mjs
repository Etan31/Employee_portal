import assert from 'node:assert/strict';
import { checkLegacyPage } from './live-page.mjs';

await checkLegacyPage('profile', ["dashboard.read","profile.self"], async (page) => {
  await page.getByRole('heading', {name:'Live Employee',exact:true}).waitFor();
  await page.getByRole('heading', {name:'Employment details'}).waitFor();
  await page.getByText('Operations Specialist').waitFor();
  assert.equal(await page.getByRole('button', {name:'Edit profile'}).isDisabled(), true);
  assert.equal(await page.getByText('private@example.test').count(), 0);
  assert.equal(await page.getByText('Secret emergency contact').count(), 0);
  await page.setViewportSize({width:320,height:480});
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
});
