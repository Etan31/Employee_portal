import { afterAll, beforeAll, test } from '@jest/globals';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { invitationRoles } from '../../shared/invitationRoles.js';

const db = new PGlite();
const ids = Object.fromEntries(['admin','hr','manager','employee','other','support','admin2'].map((r,i) => [r, `00000000-0000-0000-0000-${String(i+1).padStart(12,'0')}`]));
let department, staff;
async function as(name) {
  await db.exec('RESET ROLE');
  await db.query("SELECT set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.role','authenticated',false)",[ids[name] || name]);
  await db.exec('SET ROLE authenticated');
}
async function rpc(name,args=[]) { return (await db.query(`SELECT public.${name}(${args.map((_,i)=>`$${i+1}`).join(',')}) AS result`,args)).rows[0].result; }
beforeAll(async () => {
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
    CREATE SCHEMA auth; CREATE TABLE auth.users(id uuid PRIMARY KEY,email text,raw_user_meta_data jsonb DEFAULT '{}',email_confirmed_at timestamptz,invited_at timestamptz);
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql STABLE AS $$ SELECT current_setting('request.jwt.claim.role',true) $$;
    GRANT USAGE ON SCHEMA auth TO anon,authenticated,service_role;`);
  await db.exec(fs.readFileSync('supabase/bootstrap.sql','utf8'));
  for(const [name,id] of Object.entries(ids)) {
    await db.query('INSERT INTO auth.users(id,email) VALUES($1,$2)',[id,`${name}@example.test`]);
    const role=({hr:'hr administrator',support:'support agent',admin2:'admin'})[name] || (['admin','manager'].includes(name)?name:'employee');
    await db.query('UPDATE public.profiles SET role_id=(SELECT id FROM public.roles WHERE name=$1) WHERE id=$2',[role,id]);
  }
  // The cross-company fixture moves staff before the attendance ledger is seeded.
  for(const file of ['006_rbac.sql','007_hr_support_authorization.sql','008_identity_foundation.sql',
    '009_permission_gaps.sql','011_invitation_roles.sql','012_undo_countdown.sql']) {
    await db.exec(fs.readFileSync(`supabase/migrations/${file}`,'utf8'));
  }
});
afterAll(()=>db.close());
test('all five personas retain baseline access and private data stays HR scoped',async()=>{
  await db.exec('RESET ROLE');
  await db.exec("INSERT INTO public.employee_private SELECT id,'private@example.test',NULL,NULL FROM public.employees");
  for(const role of ['admin','hr','manager','employee','support']) {
    await as(role);
    const access=await rpc('get_access_context');
    assert.equal(access.active,true);
    assert.ok(access.permissions.includes('profile.self'));
    assert.equal((await rpc('staff_directory')).length,7);
    assert.equal((await db.query('SELECT * FROM public.employee_private')).rows.length,role==='hr'?7:0);
    await assert.rejects(db.query('SELECT * FROM public.employees'),/permission denied/);
  }
});
test('undo countdown is per account for every role and rejects stale edits from another session', async () => {
  for (const role of ['employee', 'hr', 'manager', 'admin', 'support']) {
    await as(role);
    const { profile, permissions } = await rpc('get_access_context');
    assert.ok(permissions.includes('preferences.self'));
    assert.equal(profile.undo_seconds, 5);
    assert.equal(profile.undo_revision, 0);
    for (const [revision, seconds] of [3, 20, 10, 5, 20].entries()) {
      assert.deepEqual(await rpc('set_undo_countdown', [seconds, revision]), { saved: true, seconds, revision: revision + 1 });
    }
    assert.deepEqual(await rpc('set_undo_countdown', [3, 2]), { saved: false, seconds: 20, revision: 5 });
    assert.equal((await rpc('get_access_context')).profile.undo_seconds, 20);
    await assert.rejects(db.query('UPDATE public.profiles SET undo_seconds=3'), /permission denied/);
    await assert.rejects(rpc('get_access_context', [ids.other]), /Access denied/);
  }
  for (const args of [[4, 5], [null, 5], [10, null], [5, -1]]) {
    await assert.rejects(rpc('set_undo_countdown', args), /Invalid countdown/);
  }
  await db.exec('RESET ROLE; SET ROLE anon');
  await assert.rejects(rpc('set_undo_countdown', [3, 0]), /permission denied/);
});
test('custom and concurrent roles share one countdown until the last preferences grant is removed', async () => {
  await db.exec('RESET ROLE; BEGIN');
  try {
    await db.exec(`INSERT INTO public.roles(name, code) VALUES ('Scheduler', 'scheduler');
      INSERT INTO public.role_permissions SELECT id, 'preferences.self' FROM public.roles WHERE code='scheduler';
      INSERT INTO public.role_permissions SELECT id, 'dashboard.read' FROM public.roles WHERE code='scheduler';`);
    await db.query(`INSERT INTO public.user_roles(user_id, role_id)
      SELECT $1, id FROM public.roles WHERE code='scheduler'`, [ids.other]);
    await as('other');
    const multi = await rpc('get_access_context');
    assert.deepEqual(multi.roles.map(role => role.code).sort(), ['employee', 'scheduler']);
    assert.equal((await rpc('set_undo_countdown', [10, 0])).saved, true);

    await db.exec('RESET ROLE');
    await db.query(`DELETE FROM public.user_roles WHERE user_id=$1
      AND role_id=(SELECT id FROM public.roles WHERE code='employee')`, [ids.other]);
    await as('other');
    const single = await rpc('get_access_context');
    assert.deepEqual(single.roles.map(role => role.code), ['scheduler']);
    assert.equal(single.profile.undo_seconds, 10);
    assert.equal((await rpc('set_undo_countdown', [20, 1])).saved, true);

    await db.exec(`RESET ROLE; DELETE FROM public.role_permissions WHERE permission_code='preferences.self'
      AND role_id=(SELECT id FROM public.roles WHERE code='scheduler')`);
    await as('other');
    assert.equal((await rpc('get_access_context')).profile.undo_seconds, undefined);
    await assert.rejects(rpc('set_undo_countdown', [3, 2]), /Access denied/);
  } finally {
    await db.exec('ROLLBACK');
  }
});
test('HR creates staff and transfers change current team visibility without a new JWT',async()=>{
  await as('hr'); department=await rpc('create_department',['Operations']);
  const fields={employee_no:'N-100',first_name:'New',last_name:'Staff',work_email:'new@example.test',job_title:'Coordinator',hire_date:'2026-10-15',department_id:department,manager_id:null};
  staff=await rpc('save_staff_record',[null,fields,'Hire approved']);
  await rpc('request_staff_invitation',[staff]);
  await as('employee'); await assert.rejects(rpc('save_staff_record',[null,fields,'Unauthorized']),/Access denied/);
  await as('hr');
  const rows=(await rpc('staff_administration')).employees;
  const manager=rows.find(e=>e.auth_user_id===ids.manager);
  const employee=rows.find(e=>e.auth_user_id===ids.employee);
  const update={...fields,employee_no:employee.employee_no,work_email:employee.work_email,manager_id:manager.id};
  await rpc('save_staff_record',[employee.id,update,'Assign manager']);
  await as('manager'); assert.equal((await rpc('staff_directory',[true])).length,1);
  await as('hr'); await rpc('save_staff_record',[employee.id,{...update,manager_id:null},'Transfer reporting']);
  await as('manager'); assert.equal((await rpc('staff_directory',[true])).length,0);
});
test('invitation links only verified identity and cannot be activated by status bypass',async()=>{
  await as('admin'); await assert.rejects(rpc('set_staff_access',[staff,'suspended','Bypass invite']),/Invalid account transition/);
  await assert.rejects(rpc('claim_staff_invitation',[ids.admin,staff]),/permission denied/);
  await db.exec('RESET ROLE');
  const invited='00000000-0000-0000-0000-000000000099';
  await db.query('INSERT INTO auth.users(id,email) VALUES($1,$2)',[invited,'new@example.test']);
  await db.exec("SELECT set_config('request.jwt.claim.role','service_role',false); SET ROLE service_role");
  const claim=await rpc('claim_staff_invitation',[ids.admin,staff]);
  await assert.rejects(rpc('claim_staff_invitation',[ids.admin,staff]),/already in progress/);
  await rpc('finish_staff_invitation',[ids.admin,staff,claim.attempt_id,invited]);
  await as(invited); assert.equal((await rpc('get_access_context')).active,false);
  await assert.rejects(rpc('accept_staff_invitation'),/verified/);
  await db.exec('RESET ROLE'); await db.query('UPDATE auth.users SET email_confirmed_at=now() WHERE id=$1',[invited]);
  await as(invited); await rpc('accept_staff_invitation');
  assert.equal((await rpc('get_access_context')).active,true);
  assert.deepEqual((await rpc('get_access_context')).roles.map(r=>r.code),['employee']);
  await assert.rejects(rpc('accept_staff_invitation'),/verified/);
  await as('admin'); await rpc('set_staff_access',[staff,'suspended','Security investigation']);
  await db.exec('RESET ROLE');
  assert.equal((await db.query('SELECT count(*)::int AS n FROM public.identity_sync_jobs WHERE user_id=$1',[invited])).rows[0].n,1);
  await as(invited); assert.equal((await rpc('get_access_context')).active,false);
  await assert.rejects(rpc('staff_directory'),/Access denied/);
  await as('admin'); await rpc('set_staff_access',[staff,'active','Investigation resolved']);
  await rpc('set_staff_access',[staff,'deactivated','Employment ended']);
  await as(invited); assert.equal((await rpc('get_access_context')).active,false);
  await as('admin'); await assert.rejects(rpc('set_staff_access',[staff,'active','Reactivate']),/Invalid account transition/);
});
test('cross-company directory, private records and role writes denied; expired roles denied',async()=>{
  await db.exec('RESET ROLE');
  const company=(await db.query("INSERT INTO public.companies(name) VALUES('Other') RETURNING id")).rows[0].id;
  await db.query('UPDATE public.employees SET company_id=$1 WHERE auth_user_id=$2',[company,ids.other]);
  await as('admin'); await assert.rejects(rpc('set_user_roles',[ids.other,[],'Cross company']),/Access denied/);
  assert.ok(!(await rpc('get_role_administration')).accounts.some(a=>a.id===ids.other));
  await as('hr'); assert.equal((await db.query('SELECT * FROM public.employee_private')).rows.length,6);
  await db.exec('RESET ROLE');
  await db.query("UPDATE public.user_roles SET starts_at=now()-interval '2 days',ends_at=now()-interval '1 day' WHERE user_id=$1",[ids.support]);
  await as('support'); assert.deepEqual((await rpc('get_access_context')).permissions,[]);
  await assert.rejects(rpc('set_undo_countdown', [3, 5]), /Access denied/);
});
test('last administrator, self suspension, audit writes and employment mass assignment are blocked',async()=>{
  await as('admin');
  const rows=(await rpc('staff_administration')).employees;
  const admin=rows.find(e=>e.auth_user_id===ids.admin), second=rows.find(e=>e.auth_user_id===ids.admin2);
  await assert.rejects(rpc('set_staff_access',[admin.id,'suspended','Self suspend']),/Invalid account transition/);
  await rpc('set_staff_access',[second.id,'suspended','Disable secondary admin']);
  await assert.rejects(rpc('set_user_roles',[ids.admin,[],'Remove final admin']),/Keep at least one/);
  await assert.rejects(db.query("DELETE FROM public.staff_audit"),/permission denied/);
  await assert.rejects(db.query("UPDATE public.employees SET employment_status='active'"),/permission denied/);
  await as('hr');
  await assert.rejects(rpc('save_staff_record',[staff,{role_id:1},'Escalate privileges']),/valid staff fields/);
});

const service = () => db.exec("RESET ROLE; SELECT set_config('request.jwt.claim.role','service_role',false); SET ROLE service_role");
async function requestAccount(code) {
  await as('hr');
  const email = code + '-hire@example.test';
  const employee = await rpc('save_staff_record', [null, {
    employee_no: 'N-' + code, first_name: 'New', last_name: 'Hire', work_email: email,
    job_title: 'Coordinator', hire_date: '2026-12-30', department_id: department, manager_id: null,
  }, 'Hire approved']);
  await rpc('request_staff_invitation', [employee]);
  return { email, employee };
}

test('an invitation activates exactly the selected role and records its grant', async () => {
  const workspaces = { admin: 'admin.workspace', hr_administrator: 'hr.workspace',
    manager: 'manager.workspace', support_agent: 'support.workspace' };
  for (const code of Object.keys(invitationRoles)) {
    const { employee, email } = await requestAccount(code);
    await service();
    const claim = await rpc('claim_staff_invitation', [ids.admin, employee, code]);
    await db.exec('RESET ROLE');
    const { id } = (await db.query(`INSERT INTO auth.users(id,email,invited_at,email_confirmed_at)
      VALUES(gen_random_uuid(),$1,now(),now()) RETURNING id`, [email])).rows[0];
    await service();
    await rpc('finish_staff_invitation', [ids.admin, employee, claim.attempt_id, id]);
    await as(id);
    assert.equal((await rpc('get_access_context')).active, false);
    await rpc('accept_staff_invitation');
    const access = await rpc('get_access_context');
    assert.deepEqual(access.roles.map(role => role.code), [code]);
    assert.deepEqual(access.permissions.filter(p => p.endsWith('.workspace')), workspaces[code] ? [workspaces[code]] : []);
    await as('admin');
    const audit = (await rpc('get_access_audit')).find(row => row.target_user_id === id);
    assert.equal(audit.actor_id, ids.admin);
    assert.deepEqual(audit.new_roles, [access.roles[0].id]);
  }
});

test('elevated invitations check role.assign before delivery and linking and lock retries to the chosen role', async () => {
  const { employee, email } = await requestAccount('retry');
  await db.exec("RESET ROLE; INSERT INTO public.role_permissions SELECT id,'account.invite' FROM public.roles WHERE code='manager'");
  await service();
  await assert.rejects(rpc('claim_staff_invitation', [ids.manager, employee, 'admin']), /Access denied/);
  await assert.rejects(rpc('claim_staff_invitation', [ids.admin, employee, 'owner']), /Unknown invitation role/);
  const claim = await rpc('claim_staff_invitation', [ids.admin, employee, 'manager']);
  await db.exec('RESET ROLE');
  const { id } = (await db.query(`INSERT INTO auth.users(id,email,invited_at)
    VALUES(gen_random_uuid(),$1,now()) RETURNING id`, [email])).rows[0];
  await db.exec("DELETE FROM public.role_permissions WHERE permission_code='role.assign' AND role_id=(SELECT id FROM public.roles WHERE code='admin')");
  await service();
  await assert.rejects(rpc('finish_staff_invitation', [ids.admin, employee, claim.attempt_id, id]), /Access denied/);
  await db.exec("RESET ROLE; INSERT INTO public.role_permissions SELECT id,'role.assign' FROM public.roles WHERE code='admin'");
  await db.query("UPDATE public.staff_invitations SET lease_until=now()-interval '1 minute' WHERE employee_id=$1", [employee]);
  await service();
  await assert.rejects(rpc('claim_staff_invitation', [ids.admin, employee, 'admin']), /Invitation unavailable/);
  const retry = await rpc('claim_staff_invitation', [ids.admin, employee, 'manager']);
  assert.equal(retry.recovery_user_id, id);
  await rpc('finish_staff_invitation', [ids.admin, employee, retry.attempt_id, id]);
  await db.exec('RESET ROLE');
  const grants = await db.query('SELECT r.code FROM public.user_roles u JOIN public.roles r ON r.id=u.role_id WHERE user_id=$1', [id]);
  assert.deepEqual(grants.rows, [{ code: 'manager' }]);
});
