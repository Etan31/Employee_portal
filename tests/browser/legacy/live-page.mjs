import assert from 'node:assert/strict';
import { startPortal } from '../../helpers/portal-browser.mjs';

// Historical live-directory fixtures. Keep these expectations separate from the sample UI.
export async function checkLegacyPage(target, permissions, check) {
  const portal = await startPortal();
  const { browser, origin } = portal;
  try {
    const context = await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
    const user = {id:'00000000-0000-0000-0000-000000000001',email:'live@example.test',aud:'authenticated',role:'authenticated'};
    const calls = [], errors = [];
    await context.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      if (!url.pathname.startsWith('/api/identity/')) return route.continue();
      url.pathname = url.pathname.slice('/api/identity'.length);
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
    await page.goto(origin + '/#/' + target);
    assert.equal(await page.getByLabel('Demo role').count(),0);
    await check(page, calls);
    assert.equal(await page.evaluate(() => sessionStorage.getItem('nx:demoSession:v1')), 'old sample must remain untouched');
    assert.equal(calls.some(call => /demo-(emp|user)/.test(call.body || '')), false, 'fictional identifiers cannot reach services');
    assert.deepEqual(calls.filter(call => !((call.path === '/auth/v1/token' && call.method === 'POST') || (call.path === '/auth/v1/user' && call.method === 'GET') || (call.method === 'POST' && ['/get_access_context','/staff_directory','/my_staff_record'].some(suffix => call.path.endsWith(suffix))))), [], 'no unexpected business service writes');
    assert.deepEqual(errors, []);
    await context.close();
  } finally { await portal.close(); }
}
