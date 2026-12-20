import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
const origin = 'http://127.0.0.1:5188';
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5188', '--strictPort'], { env: { ...process.env, VITE_SUPABASE_URL: 'http://127.0.0.1:59999', VITE_SUPABASE_PUBLISHABLE_KEY: 'test-only-key' }, stdio: 'pipe', windowsHide: true });
let browser;
try {
  await new Promise((resolve, reject) => { const timeout = setTimeout(() => reject(new Error('Server did not start')), 20000); server.stdout.on('data', data => { if (data.toString().includes('127.0.0.1')) { clearTimeout(timeout); resolve(); } }); server.on('exit', code => reject(new Error(`Server exited ${code}`))); });
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage(); page.setDefaultTimeout(10000);
  const errors = [], services = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => { const url = new URL(route.request().url()); if (url.origin === 'http://127.0.0.1:59999' || url.pathname.startsWith('/api/')) services.push(url.href); return url.origin === origin ? route.continue() : route.abort(); });
  await page.addInitScript(() => sessionStorage.setItem('nx:demoRole', sessionStorage.getItem('nx:demoRole') || 'hr'));
  await page.goto(`${origin}/#/people-administration`);
  await page.getByRole('heading', { name: 'HR People Directory' }).waitFor();
  await page.getByLabel('Search people').fill('Maya');
  await page.getByText('Showing 1 of 6 people').waitFor();
  await page.locator('select').filter({ has: page.locator('option[value="demo-dept-operations"]') }).first().selectOption('demo-dept-people');
  await page.getByText('No people match these filters.').waitFor();
  await page.locator('select').filter({ has: page.locator('option[value="demo-dept-operations"]') }).first().selectOption('demo-dept-operations');
  await page.getByLabel('Status filter', { exact: true }).selectOption('active');
  await page.getByRole('button', { name: 'View details for Maya Solis' }).click();
  await page.getByRole('button', { name: 'Edit employment' }).click();
  await page.getByLabel('Job title').fill('Senior Operations Specialist');
  await page.getByRole('dialog').locator('select').first().selectOption('demo-dept-people');
  await page.getByLabel('Reporting manager').selectOption('demo-emp-006');
  await page.getByLabel('Reason').fill('Demo transfer');
  await page.getByRole('button', { name: 'Save employment' }).click();
  await page.getByText('Employment details saved for this demo session.').waitFor();
  await page.getByText('Manager: Rowan Lake').waitFor();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.getByText('No people match these filters.').waitFor();
  await page.getByLabel('Demo role', { exact: true }).selectOption('employee');
  await page.goto(`${origin}/#/profile`);
  await page.getByText('Senior Operations Specialist').waitFor();
  await page.getByText('Rowan Lake', { exact: true }).waitFor();
  await page.goto(`${origin}/#/employees`);
  await page.getByRole('heading', { name: 'Maya Solis' }).waitFor();
  await page.getByText('Senior Operations Specialist').waitFor();
  assert.equal(await page.getByText('Fictional emergency contact').count(), 0);
  assert.deepEqual(errors, []); assert.deepEqual(services, []);
  console.log('HR directory filters, scoped edit, profile and general directory propagation passed.');
} finally { await browser?.close(); server.kill(); }



