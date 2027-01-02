import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { WORKSPACES } from '../../client/src/data/nav.js';
import { test } from '../helpers/browser-test.mjs';
import { openSession, waitForDashboardHeading } from '../helpers/portal-browser.mjs';

// Vite names the shared library chunk "dist-<hash>". Identify its contents so
// a change in chunk names or an eager import in a different bundle can't hide it.
function readChartAssets() {
  const assets = readdirSync('client/dist/assets').filter(file => file.endsWith('.js'))
    .map(file => ({ path: '/assets/' + file, source: readFileSync('client/dist/assets/' + file, 'utf8') }));
  const markers = ['Canvas is already in use', 'datasetIdKey', 'nexusDashboardTypography'];
  return new Set(markers.map(marker => {
    const matches = assets.filter(asset => asset.source.includes(marker));
    assert.equal(matches.length, 1, 'expected one production chunk containing ' + marker);
    return matches[0].path;
  }));
}

const cases = [
  { id: 'manager', role: 'manager', grant: 'team.report.read', panel: 'mdash-trend' },
  { id: 'hr', role: 'hr_administrator', grant: 'employee.read_private', panel: 'hrdash-headcount' },
  { id: 'support', role: 'support_agent', grant: 'queue.report.read', panel: 'sdash-analytics' },
  { id: 'admin', role: 'admin', grant: 'role.assign', panel: 'adash-roles' },
];

async function checkGrants(portal, example, access, chartAssets) {
  const { id, grant } = example;
  assert.ok(access.permissions.includes(grant));
  const limited = { ...access, permissions: access.permissions.filter(code => code !== grant) };
  const session = await openSession(portal, limited);
  const { page, context } = session;
  const panel = page.locator('[aria-labelledby="' + example.panel + '"]');
  const requests = [];
  page.on('request', request => {
    const path = new URL(request.url()).pathname;
    if (chartAssets.has(path)) requests.push(path);
  });
  const refresh = async next => {
    session.setAccess(next);
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  };
  try {
    await session.signIn();
    const { label } = WORKSPACES.find(workspace => workspace.id === id);
    await waitForDashboardHeading(page, label);
    await page.locator('.nx-workspace-preview').waitFor();
    await page.waitForLoadState('networkidle');
    assert.equal(await panel.count(), 0);
    assert.equal(await page.locator('canvas').count(), 0);
    assert.deepEqual(requests, [], id + ' fetched chart code without ' + grant);

    await refresh(access);
    await panel.getByRole('status').filter({ hasText: /No / }).waitFor();
    await page.waitForLoadState('networkidle');
    assert.equal(await panel.locator('canvas').count(), 0);
    assert.deepEqual(requests, [], id + ' fetched chart code without data');

    await refresh(limited);
    await panel.waitFor({ state: 'detached' });
    await refresh(access);
    await panel.getByRole('status').filter({ hasText: /No / }).waitFor();
    await session.assertIsolation();
    console.log('PASS no chart fetch for an empty dashboard, grant revocation and restoration', id);
  } finally {
    await context.close();
  }
}

test('Empty dashboards avoid chart downloads across grant changes', async ({ builtPortal, authorization }) => {
  const chartAssets = readChartAssets();
  for (const example of cases) {
    await test.step(`Revoke and restore chart access for ${example.id}`, async () => {
      const access = await authorization.accessFor(example.role);
      await checkGrants(builtPortal, example, access, chartAssets);
    });
  }
});
