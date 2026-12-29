import assert from 'node:assert/strict';
import { checkLegacyPage } from './live-page.mjs';

await checkLegacyPage('team', ["dashboard.read","manager.workspace","team.read"], async (page) => {
  await page.getByRole('heading', {name:'Team Overview'}).waitFor();
  const search = page.getByLabel('Search team');
  await search.fill('missing');
  await page.getByText('No records to show.').waitFor();
  await search.fill('Ava');
  await page.getByRole('button', {name:'View details for Ava Reyes'}).click();
  const dialog = page.getByRole('dialog', {name:'Ava Reyes'}); await dialog.waitFor();
  assert.equal(await dialog.getByRole('button', {name:'Save demo changes'}).count(), 0);
  assert.doesNotMatch(await dialog.innerText(), /private@example.test|Secret emergency contact/);
  await page.keyboard.press('Escape');
  await page.setViewportSize({width:390,height:844});
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
});
