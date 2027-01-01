import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { WORKSPACES } from '../../client/src/data/nav.js';
import { exportedAuthorizationFixture } from '../helpers/exported-authorization.mjs';
import { openSession } from '../helpers/portal-browser.mjs';

// Vite names the shared library chunk "dist-<hash>". Identify its contents so
// a change in chunk names or an eager import in a different bundle can't hide it.
const assets = readdirSync('client/dist/assets').filter(file => file.endsWith('.js'))
  .map(file => ({ path: '/assets/' + file, source: readFileSync('client/dist/assets/' + file, 'utf8') }));
function assetContaining(marker) {
  const matches = assets.filter(asset => asset.source.includes(marker));
  assert.equal(matches.length, 1, 'expected one production chunk containing ' + marker);
  return matches[0].path;
}
const chartJS = assetContaining('Canvas is already in use');
const chartAssets = new Set([chartJS, assetContaining('datasetIdKey'), assetContaining('nexusDashboardTypography')]);

const cases = [
  { id: 'manager', role: 'manager', grant: 'team.report.read', panel: 'mdash-trend' },
  { id: 'hr', role: 'hr_administrator', grant: 'employee.read_private', panel: 'hrdash-headcount' },
  { id: 'support', role: 'support_agent', grant: 'queue.report.read', panel: 'sdash-analytics' },
  { id: 'admin', role: 'admin', grant: 'role.assign', panel: 'adash-roles' },
];

const server = await preview({ preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
const origin = new URL(server.resolvedUrls.local[0]).origin;
let browser, fixture;

async function checkGrants(example, access) {
  const { id, grant } = example;
  assert.ok(access.permissions.includes(grant));
  const limited = { ...access, permissions: access.permissions.filter(code => code !== grant) };
  const session = await openSession({ browser, origin }, limited);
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
    await page.getByRole('heading', { level: 1, name: label, exact: true }).waitFor();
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


try {
  browser = await chromium.launch({ channel: process.platform === 'win32' ? 'msedge' : undefined });
  fixture = await exportedAuthorizationFixture();
  for (const example of cases) {
    const access = await fixture.accessFor(example.role);
    await checkGrants(example, access);
  }
} finally {
  await fixture?.db.close();
  await browser?.close();
  await server.close();
}
