import assert from 'node:assert/strict';
import { checkLegacyPage } from './live-page.mjs';

await checkLegacyPage('people-administration', ["dashboard.read","hr.workspace","employee.read_private"], async (page) => {
  await page.getByRole('heading', {name:'HR People Directory'}).waitFor();
  await page.getByLabel('Search people').fill('Ava');
  await page.getByText('Showing 1 of 4 people').waitFor();
  await page.getByLabel('Department filter').selectOption('Design');
  await page.getByText('No people match these filters.').waitFor();
  await page.getByLabel('Department filter').selectOption('Engineering');
  await page.getByRole('button', {name:'View details for Ava Reyes'}).click();
  const dialog = page.getByRole('dialog', {name:'Ava Reyes'}); await dialog.waitFor();
  assert.equal(await dialog.getByRole('button', {name:'Edit employment'}).count(), 0, 'sample HR rows cannot be edited');
  assert.doesNotMatch(await dialog.innerText(), /private@example.test|Secret emergency contact/);
  await page.keyboard.press('Escape');
});
