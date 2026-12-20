import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
const origin = 'http://127.0.0.1:5192';
const service = 'http://127.0.0.1:59999';
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5192','--strictPort'], {env:{...process.env,VITE_SUPABASE_URL:service,VITE_SUPABASE_PUBLISHABLE_KEY:'test-only-key'},stdio:'pipe',windowsHide:true});
let browser;
try {
  await new Promise((resolve,reject) => { const timer=setTimeout(() => reject(new Error('Preview failed to start')),20000); server.stdout.on('data',data => { if(data.toString().includes('127.0.0.1')) { clearTimeout(timer); resolve(); } }); server.on('exit',code => { clearTimeout(timer); reject(new Error('Preview exited ' + code)); }); });
  browser = await chromium.launch({channel:'msedge',headless:true});
  const context = await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const user = {id:'00000000-0000-0000-0000-000000000001',email:'live@example.test',aud:'authenticated',role:'authenticated'};
  const permissions = ["dashboard.read","directory.read"];
  const calls = [], errors = [];
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.continue();
    if (url.origin !== service) return route.abort();
    const path = url.pathname; calls.push({path,method:route.request().method(),body:route.request().postData()});
    let body = {};
    if (path === '/auth/v1/token') body = {access_token:'fixture-token',refresh_token:'fixture-refresh',expires_in:3600,token_type:'bearer',user};
    else if (path === '/auth/v1/user') body = user;
    else if (path.endsWith('/get_access_context')) body = {active:true,profile:{...user,first_name:'Live',last_name:'Employee'},roles:[{code:'fixture',name:'Fixture'}],permissions};
    else if (path.endsWith('/staff_directory')) body = [
      {id:'work-1',first_name:'Maya',last_name:'Solis',job_title:'Operations Specialist',department:'Operations',manager_name:'Manager Work',work_email:'maya@example.test',personal_email:'private@example.test',phone:'private'},
      {id:'work-2',first_name:'Lee',last_name:'Cruz',job_title:'Coordinator',department:'Operations',manager_name:'Manager Work',work_email:'lee@example.test'},
      {id:'work-3',first_name:'Sam',last_name:'Reyes',job_title:'Analyst',department:'People',manager_name:'Manager Work',work_email:'sam@example.test'}
    ];
    else if (path.endsWith('/my_staff_record')) body = {id:'work-1',job_title:'Operations Specialist',department:'Operations',manager_name:'Manager Work',work_email:'maya@example.test',personal_email:'private@example.test',emergency_name:'Secret emergency contact'};
    else return route.fulfill({status:404,json:{message:'Unexpected service request'}});
    return route.fulfill({json:body});
  });
  await context.addInitScript(() => { if (!sessionStorage.getItem('fixture-started')) { sessionStorage.setItem('fixture-started','1'); sessionStorage.setItem('nx:demoRole','admin'); sessionStorage.setItem('nx:demoSession:v1','old sample must remain untouched'); } });
  const page = await context.newPage(); page.on('pageerror',error => errors.push(error.message));
  await page.goto(origin + '/#/login');
  await page.getByLabel('Email',{exact:true}).fill(user.email);
  await page.getByLabel('Password',{exact:true}).fill('fixture-password');
  await page.getByRole('button',{name:'Log In',exact:true}).click();
  await page.waitForURL('**/#/dashboard');
  await page.goto(origin + '/#/employees');
  assert.equal(await page.getByLabel('Demo role').count(),0);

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

  assert.equal(await page.evaluate(() => sessionStorage.getItem('nx:demoSession:v1')), 'old sample must remain untouched');
  assert.equal(calls.some(call => /demo-(emp|user)/.test(call.body || '')), false, 'fictional identifiers cannot reach services');
  assert.deepEqual(calls.filter(call => !((call.path === '/auth/v1/token' && call.method === 'POST') || (call.path === '/auth/v1/user' && call.method === 'GET') || (call.method === 'POST' && ['/get_access_context','/staff_directory','/my_staff_record'].some(suffix => call.path.endsWith(suffix))))), [], 'no unexpected business service writes');
  assert.deepEqual(errors, []);
  await context.close();
  console.log('PASS live employees security and behavior');
} finally { await browser?.close(); server.kill(); }
