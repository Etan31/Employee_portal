import { afterEach, test, expect } from '@jest/globals';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { sendStaffInvitation } from '../../server/services/invitations.service.js';

const servers = [];
afterEach(async () => {
  await Promise.all(servers.splice(0).map(server => new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  })));
});

function client({ deliveryFails=false, finishFails=false, recovery=null, claimFails=false }={}) {
  const calls=[];
  return { calls, auth:{admin:{inviteUserByEmail:async(email,options)=>{
    calls.push({email,options}); return deliveryFails?{error:{message:'provider'}}:{data:{user:{id:'invited'}}};
  }}}, rpc:async(name,args)=>{
    calls.push({name,args});
    if(name==='claim_staff_invitation') return claimFails?{error:{message:'denied'}}:{data:{email:'staff@example.test',attempt_id:'attempt',recovery_user_id:recovery}};
    return finishFails?{error:{message:'database unavailable'}}:{data:null};
  }};
}
test('invitation uses trusted email and completes the leased identity link',async()=>{
  const api=client(); expect(await sendStaffInvitation(api,'admin','staff','https://portal.test/')).toStrictEqual({sent:true,reconciled:false});
  assert.equal(api.calls[0].args.requested_role,'employee');
  assert.equal(api.calls[1].email,'staff@example.test');
  assert.equal(api.calls[2].args.invited_user,'invited');
});
test('delivery failure resets attempt; linking failure never reports success',async()=>{
  const api=client({deliveryFails:true}); await assert.rejects(sendStaffInvitation(api,'admin','staff','https://portal.test/'),{status:502});
  assert.equal(api.calls.at(-1).args.invited_user,null);
  await assert.rejects(sendStaffInvitation(client({finishFails:true}),'admin','staff','https://portal.test/'),{status:409});
});
test('reconciliation reuses database-validated identity without duplicate email',async()=>{
  const api=client({recovery:'previously-invited'});
  expect(await sendStaffInvitation(api,'admin','staff','https://portal.test/')).toStrictEqual({sent:false,reconciled:true});
  assert.equal(api.calls.length,2); assert.equal(api.calls[1].args.invited_user,'previously-invited');
});
test('rejected or concurrent invitation never reaches Auth delivery',async()=>{
  const api=client({claimFails:true}); await assert.rejects(sendStaffInvitation(api,'admin','staff','https://portal.test/'),{status:409});
  assert.equal(api.calls.length,1);
});

test('invitation picker requires both grants and lists only scoped pending work identities', async () => {
  const actor = '00000000-0000-0000-0000-000000000001';
  const permissions = ['account.read'];
  const queries = [];
  const claims = [];
  const directoryRow = {
    id: 'staff-id', employee_no: 'NX-1201', first_name: 'New', last_name: 'Staff',
    work_email: 'new@example.test', account_status: 'invited',
    staff_invitations: { state: 'sent', initial_role: 'manager' },
  };
  const upstream = createServer(async (req, res) => {
    const { pathname, searchParams } = new URL(req.url, 'http://localhost');
    let body = '';
    for await (const chunk of req) body += chunk;
    res.setHeader('Content-Type', 'application/json');
    const profile = { id: actor, email: 'admin@example.test' };
    if (pathname === '/auth/v1/user') return res.end(JSON.stringify(profile));
    if (pathname === '/rest/v1/rpc/get_access_context') return res.end(JSON.stringify({
      active: true, profile, roles: [{ code: 'admin' }], permissions,
    }));
    if (pathname === '/rest/v1/rpc/claim_staff_invitation') {
      claims.push(JSON.parse(body));
      return res.end(JSON.stringify({ recovery_user_id: 'previously-invited', attempt_id: 'attempt' }));
    }
    if (pathname === '/rest/v1/rpc/finish_staff_invitation') return res.writeHead(204).end();
    queries.push(searchParams);
    if (pathname === '/rest/v1/employees') {
      return res.end(JSON.stringify(searchParams.has('auth_user_id') ? { company_id: 'company-a' } : [directoryRow]));
    }
    if (pathname === '/rest/v1/staff_invitations') return res.end(JSON.stringify([{
      employee_id: 'staff-id', employees: { first_name: 'New', last_name: 'Staff', work_email: 'new@example.test' },
    }]));
    res.writeHead(404).end();
  });
  upstream.listen(0, '127.0.0.1');
  await once(upstream, 'listening');
  servers.push(upstream);
  process.env.SUPABASE_URL = 'http://127.0.0.1:' + upstream.address().port;
  process.env.SUPABASE_SECRET_KEY = 'server-only-fixture';
  process.env.SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_fixture';
  delete process.env.INVITATION_REDIRECT_URL;
  const { default: app } = await import('../../server/app.js');
  const api = app.listen(0, '127.0.0.1');
  await once(api, 'listening');
  servers.push(api);
  const base = 'http://127.0.0.1:' + api.address().port + '/api/protected/invitations';
  const list = () => fetch(base, {
    headers: { authorization: 'Bearer fixture' },
  });
  assert.equal((await list()).status, 403);
  permissions[0] = 'account.invite';
  assert.equal((await list()).status, 403);
  permissions.push('account.read');
  expect(await (await list()).json()).toStrictEqual({ configured: false });
  process.env.INVITATION_REDIRECT_URL = 'http://portal.example.test/';
  expect(await (await list()).json()).toStrictEqual({ configured: false });
  assert.equal(queries.length, 0);
  process.env.INVITATION_REDIRECT_URL = 'https://portal.example.test/';
  const response = await list();
  assert.equal(response.headers.get('cache-control'), 'no-store');
  expect(await response.json()).toStrictEqual({
    configured: true, recipients: [{ id: 'staff-id', name: 'New Staff', email: 'new@example.test' }],
  });
  assert.equal(queries[0].get('auth_user_id'), 'eq.' + actor);
  assert.equal(queries[1].get('employees.company_id'), 'eq.company-a');
  assert.equal(queries[1].get('employees.auth_user_id'), 'is.null');
  assert.equal(queries[1].get('employees.account_status'), 'eq.invited');
  assert.equal(queries[1].get('employees.employment_status'), 'eq.pending_onboarding');
  assert.match(queries[1].get('or'), /^\(state\.eq\.requested,and\(state\.eq\.sending,lease_until\.lt\./);
  const directory = await fetch(base + '/directory', { headers: { authorization: 'Bearer fixture' } });
  assert.equal(directory.headers.get('cache-control'), 'no-store');
  expect(await directory.json()).toStrictEqual({ configured: true, accounts: [directoryRow] });
  assert.equal(queries[2].get('auth_user_id'), 'eq.' + actor);
  assert.equal(queries[3].get('company_id'), 'eq.company-a');
  assert.match(queries[3].get('select'), /staff_invitations\(state,initial_role,/);
  permissions.splice(permissions.indexOf('account.read'), 1);
  const forbidden = await fetch(base + '/directory', { headers: { authorization: 'Bearer fixture' } });
  assert.equal(forbidden.status, 403);
  assert.equal(queries.length, 4);
  const staffId = '00000000-0000-0000-0000-000000000002';
  const send = body => fetch(base + '/' + staffId + '/send', {
    method: 'POST', headers: { authorization: 'Bearer fixture', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  assert.equal((await send({ role: 'admin' })).status, 403);
  permissions.push('role.assign');
  for (const body of [{ role: 'unknown' }, { role: ['admin'] }, { role: null }, { role: 'manager', email: 'other@example.test' }]) {
    assert.equal((await send(body)).status, 400);
  }
  expect(claims).toStrictEqual([]);
  assert.equal((await send({ role: 'admin' })).status, 200);
  expect(claims).toStrictEqual([{ actor, staff_id: staffId, requested_role: 'admin' }]);
});
