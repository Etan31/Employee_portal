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
  { id: 'manager', role: 'manager', grant: 'team.report.read', panel: 'mdash-trend',
    values: '.mdash-trend-values dd', expected: ['6 of 6', '6 of 6', '6 of 6', '5 of 6', '4 of 6'] },
  { id: 'hr', role: 'hr_administrator', grant: 'employee.read_private', panel: 'hrdash-headcount',
    values: 'details dd', expected: ['7 employees', '2 employees', '2 employees'] },
  { id: 'support', role: 'support_agent', grant: 'queue.report.read', panel: 'sdash-analytics',
    values: 'tbody td', expected: ['8', '7', '10', '9', '4', '6', '8', '9', '10', '3'] },
  { id: 'admin', role: 'admin', grant: 'role.assign', panel: 'adash-roles',
    values: 'details dd', expected: ['6 assignments', '3 assignments', '1 assignment', '1 assignment', '1 assignment'] },
];

const server = await preview({ preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
const origin = new URL(server.resolvedUrls.local[0]).origin;
let browser, fixture;

async function checkValues(panel, { values, expected }) {
  const disclosure = panel.locator('details:not([open]) summary');
  if (await disclosure.count()) await disclosure.press('Enter');
  await panel.locator(values).first().waitFor();
  assert.deepEqual(await panel.locator(values).allInnerTexts(), expected);
}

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
  const gate = Promise.withResolvers();
  try {
    await session.signIn();
    const { label } = WORKSPACES.find(workspace => workspace.id === id);
    await page.getByRole('heading', { level: 1, name: label, exact: true }).waitFor();
    await page.waitForLoadState('networkidle');
    assert.equal(await panel.count(), 0);
    assert.equal(await page.locator('canvas').count(), 0);
    assert.deepEqual(requests, [], id + ' fetched chart code without ' + grant);

    await page.route(origin + chartJS, async route => {
      await gate.promise;
      await route.continue();
    });
    await refresh(access);
    const loading = panel.getByRole('status').filter({ hasText: 'Loading chart' });
    await loading.waitFor();
    await checkValues(panel, example);
    await page.evaluate(() => document.fonts.ready);
    const height = await loading.evaluate(node => node.parentElement.offsetHeight);
    gate.resolve();
    const canvas = panel.locator('canvas[role="img"][aria-label]');
    await canvas.waitFor();
    assert.equal(await canvas.evaluate(node => node.parentElement.offsetHeight), height);

    await refresh(limited);
    await panel.waitFor({ state: 'detached' });
    await refresh(access);
    await canvas.waitFor();
    await checkValues(panel, example);
    assert.deepEqual(requests.sort(), [...chartAssets].sort(), id + ' should reuse chart dependencies');
    await session.assertIsolation();
    console.log('PASS cold restricted dashboard, pending values, chart height, revocation and restoration', id);
  } finally {
    gate.resolve();
    await context.close();
  }
}

async function checkDownloadFailure(example, access) {
  const session = await openSession({ browser, origin }, access);
  const { page } = session;
  try {
    await page.route(origin + chartJS, route => route.fulfill({ status: 503, body: 'Unavailable' }));
    await session.signIn();
    const panel = page.locator('[aria-labelledby="' + example.panel + '"]');
    await panel.getByRole('status').filter({ hasText: 'Chart unavailable' }).waitFor();
    assert.equal(await page.locator('canvas').count(), 0);
    await checkValues(panel, example);
    await session.assertIsolation();
    console.log('PASS chart download failure keeps accessible values', example.id);
  } finally {
    await session.context.close();
  }
}

try {
  browser = await chromium.launch({ channel: process.platform === 'win32' ? 'msedge' : undefined });
  fixture = await exportedAuthorizationFixture();
  for (const example of cases) {
    const access = await fixture.accessFor(example.role);
    await checkGrants(example, access);
    await checkDownloadFailure(example, access);
  }
} finally {
  await fixture?.db.close();
  await browser?.close();
  await server.close();
}
