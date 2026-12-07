import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const origin = 'http://127.0.0.1:5187';
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5187', '--strictPort'], {
  env: { ...process.env, VITE_SUPABASE_URL: 'http://127.0.0.1:59999', VITE_SUPABASE_PUBLISHABLE_KEY: 'test-only-key' }, stdio: 'pipe', windowsHide: true,
});
let browser, page;
try {
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Demo preview did not start')), 20000);
    server.stdout.on('data', data => { if (data.toString().includes('127.0.0.1')) { clearTimeout(timeout); resolve(); } });
    server.on('exit', code => { clearTimeout(timeout); reject(new Error(`Preview exited ${code}`)); });
  });
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  page = await context.newPage(); page.setDefaultTimeout(10000);
  const errors = [], services = [];
  page.on('pageerror', error => errors.push(error.message));
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === 'http://127.0.0.1:59999' || url.pathname.startsWith('/api/')) services.push(url.href);
    return url.origin === origin ? route.continue() : route.abort();
  });
  await page.addInitScript(() => { if (!sessionStorage.getItem('nx:f03-started')) { sessionStorage.setItem('nx:demoRole', 'employee'); sessionStorage.setItem('nx:f03-started', 'yes'); } });
  await page.goto(`${origin}/#/task-box`);
  await page.getByRole('button', { name: 'Create', exact: true }).click();
  await page.getByLabel('Title', { exact: true }).fill('F03 persistent task');
  await page.locator('button[form="nx-create-task-form"]').click();
  await page.getByRole('heading', { name: 'F03 persistent task', exact: true }).waitFor();
  await page.reload();
  await page.getByRole('heading', { name: 'F03 persistent task', exact: true }).waitFor();
  const taskId = await page.evaluate(() => JSON.parse(sessionStorage.getItem('nx:demoSession:v1')).tasks.find(row => row.title === 'F03 persistent task').id);
  await page.evaluate(async id => {
    const store = await import('/client/src/data/demoStore.js');
    store.dispatchDemoOperation('employee', { type: 'task.update', payload: { id, changes: { title: 'F03 live subscription update' }, reason: 'Verify mounted consumer' } });
  }, taskId);
  await page.getByRole('heading', { name: 'F03 live subscription update', exact: true }).waitFor();
  await page.getByRole('button', { name: 'Create', exact: true }).click();
  await page.getByLabel('Title', { exact: true }).fill('F03 retained invalid draft');
  await page.getByLabel('Description', { exact: true }).fill('x'.repeat(2001));
  await page.locator('button[form="nx-create-task-form"]').click();
  await page.getByRole('alert').getByText('Description must be at most 2000 characters.').waitFor();
  assert.equal(await page.getByRole('alert').evaluate(el => el === document.activeElement), true);
  assert.equal(await page.getByLabel('Title', { exact: true }).inputValue(), 'F03 retained invalid draft');
  assert.equal(await page.getByLabel('Description', { exact: true }).inputValue(), 'x'.repeat(2001));
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await page.getByLabel('Demo role', { exact: true }).selectOption('manager');
  await page.goto(`${origin}/#/task-box`);
  assert.equal(await page.getByRole('heading', { name: 'F03 live subscription update', exact: true }).count(), 0);
  const shared = await page.evaluate(async () => {
    const store = await import('/client/src/data/demoStore.js');
    const leave = store.dispatchDemoOperation('employee', { type: 'leave.submit', payload: { leave_type_id: 'demo-leave-annual', start_date: '2026-12-09', end_date: '2026-12-09', reason: 'Fictional request' } });
    store.dispatchDemoOperation('manager', { type: 'leave.decide', payload: { id: leave.id, status: 'approved', reason: 'Fictional approval' } });
    return { id: leave.id, status: store.readDemoEntities('employee', 'leave_requests')[0].status, balance: store.readDemoEntities('employee', 'leave_balances').find(row => row.leave_type_id === 'demo-leave-annual').hours };
  });
  assert.equal(shared.status, 'approved'); assert.equal(shared.balance, 112);
  await page.getByLabel('Demo role', { exact: true }).selectOption('employee');
  await page.goto(`${origin}/#/task-box`);
  await page.getByRole('heading', { name: 'F03 live subscription update', exact: true }).waitFor();
  await mkdir('tests/artifacts', { recursive: true });
  await page.screenshot({ path: 'tests/artifacts/f03-task-desktop.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 900 });
  const closeMenu = page.getByRole('button', { name: 'Close menu', exact: true });
  const closeBounds = await closeMenu.boundingBox();
  if (closeBounds && closeBounds.x >= 0 && closeBounds.x + closeBounds.width <= 390) await closeMenu.click();
  await page.screenshot({ path: 'tests/artifacts/f03-task-phone.png', fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.getByRole('button', { name: 'Reset demo', exact: true }).click();
  await page.getByRole('button', { name: 'Confirm demo reset' }).click();
  assert.equal(await page.getByRole('heading', { name: 'F03 live subscription update', exact: true }).count(), 0);
  assert.deepEqual(services, []); assert.deepEqual(errors, []);
  console.info('F03 mounted provider subscription, draft retention, refresh/persona persistence, shared operation contract, reset and live isolation passed. Peer-page flows remain unverified.');
} catch (error) {
  if (page) {
    console.error('F03 browser diagnostics:', await page.getByRole('alert').allTextContents());
    console.error('Saved task titles:', await page.evaluate(() => JSON.parse(sessionStorage.getItem('nx:demoSession:v1'))?.tasks?.map(row => row.title)).catch(() => []));
    await mkdir('tests/artifacts', { recursive: true });
    await page.screenshot({ path: 'tests/artifacts/f03-failure.png', fullPage: true });
  }
  throw error;
} finally { await browser?.close(); server.kill(); }
