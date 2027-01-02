import { afterEach, test } from '@jest/globals';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { loginDestination } from '../../client/src/utils/access.js';
import { ROUTES } from '../../client/src/data/nav.js';

const servers = [];
afterEach(async () => {
  await Promise.all(servers.splice(0).map(server => new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  })));
});

test('deep links preserve allowed selections without retaining arbitrary query data', () => {
  const grants = ['dashboard.read', 'task.self', 'time.self'];
  assert.equal(loginDestination(ROUTES, grants, 'task-box?item=TSK-1151&secret=ignored'), '#/task-box?item=TSK-1151');
  assert.equal(loginDestination(ROUTES, grants, 'time-management?section=leave'), '#/time-management?section=leave');
  assert.equal(loginDestination(ROUTES, grants, 'security-audit?item=EV-2415'), '#/dashboard');
  assert.equal(loginDestination(ROUTES, grants, 'task-box?item=https://example.org'), '#/task-box');
});

test('only approved identity requests reach Supabase and keys never reach the browser', async () => {
  const upstream = [];
  const key = 'sb_publishable_fixture';
  const service = createServer(async (req, res) => {
    let text = '';
    for await (const chunk of req) text += chunk;
    upstream.push({ path: req.url, method: req.method, headers: req.headers, body: text && JSON.parse(text) });
    res.setHeader('Set-Cookie', 'key=' + key);
    res.setHeader('apikey', key);
    if (req.url.startsWith('/auth/v1/recover')) {
      const { email } = upstream.at(-1).body;
      if (email === 'unknown@example.test') return res.writeHead(404).end(JSON.stringify({ error_code: 'user_not_found' }));
      if (email === 'busy@example.test') return res.writeHead(429).end(JSON.stringify({ message: 'private' }));
      if (email === 'broken@example.test') return res.writeHead(500).end(JSON.stringify({ message: 'private' }));
      return res.end(JSON.stringify({ email }));
    }
    if (req.headers.authorization === 'Bearer unavailable') {
      res.writeHead(503).end(JSON.stringify({ message: key }));
    } else if (req.url.includes('/logout') || req.url.endsWith('accept_staff_invitation')) {
      res.writeHead(204).end();
    } else res.end(JSON.stringify({ active: true }));
  });
  service.listen(0, '127.0.0.1');
  await once(service, 'listening');
  servers.push(service);
  process.env.SUPABASE_URL = 'http://127.0.0.1:' + service.address().port;
  process.env.SUPABASE_PUBLISHABLE_KEY = ` ${key} `;
  process.env.SUPABASE_SECRET_KEY = 'server-only-fixture';
  process.env.PASSWORD_RESET_REDIRECT_URL = 'https://portal.example.test/';
  const { default: app } = await import('../../server/app.js');
  const api = app.listen(0, '127.0.0.1');
  await once(api, 'listening');
  servers.push(api);
  const origin = 'http://127.0.0.1:' + api.address().port + '/api/identity';

  async function call(path, status, body, auth = 'Bearer user', method = 'POST') {
    const response = await fetch(origin + path, {
      method, body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json', authorization: auth, cookie: 'ignore=1', apikey: 'ignore' },
    });
    assert.equal(response.status, status, path);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.headers.get('set-cookie'), null);
    assert.equal(response.headers.get('apikey'), null);
    const text = await response.text();
    assert.doesNotMatch(text, /sb_publishable_|server-only-fixture|private/);
    return text;
  }

  await call('/rest/v1/rpc/get_access_context', 401, {}, '');
  const countdownPath = '/rest/v1/rpc/set_undo_countdown';
  const countdown = { seconds: 10, expected_revision: 0 };
  await call(countdownPath, 401, countdown, '');
  for (const seconds of [0, 4, '5', null, [20]]) await call(countdownPath, 400, { ...countdown, seconds });
  for (const revision of [-1, null, 0.5, '0', 2147483648]) {
    await call(countdownPath, 400, { ...countdown, expected_revision: revision });
  }
  await call('/auth/v1/token?grant_type=unsupported', 400, {});
  await call('/rest/v1/rpc/set_user_roles', 404, {});
  await call('/auth/v1/recover', 400, { email: 'invalid' });
  await call('/auth/v1/recover', 400, { email: ['user@example.test'] });
  assert.equal(upstream.length, 0);
  const sent = await call('/auth/v1/recover?redirect_to=https://ignored.example', 200, {
    email: ' staff@example.test ', redirect_to: 'https://ignored.example', password: 'ignored',
  });
  assert.equal(upstream.at(-1).path, '/auth/v1/recover?redirect_to=https%3A%2F%2Fportal.example.test%2F');
  assert.equal(upstream.at(-1).headers.authorization, undefined);
  assert.deepEqual(upstream.at(-1).body, { email: 'staff@example.test' });
  assert.equal(sent, '{}');
  assert.equal(await call('/auth/v1/recover', 200, { email: 'unknown@example.test' }), sent);
  await call('/auth/v1/recover', 429, { email: 'busy@example.test' });
  await call('/auth/v1/recover', 503, { email: 'broken@example.test' });
  const password = { email: 'staff@example.test', password: 'test-password' };
  await call('/auth/v1/token?grant_type=password', 200, { ...password, subject: 'ignore' });
  assert.deepEqual(upstream.at(-1).body, password);
  assert.equal(upstream.at(-1).headers.authorization, undefined);
  await call('/auth/v1/token?grant_type=refresh_token', 200, { refresh_token: 'refresh' });
  await call('/auth/v1/user', 200, undefined, 'Bearer user', 'GET');
  await call('/auth/v1/user', 200, { password: 'new-password', email: 'ignore' }, 'Bearer user', 'PUT');
  assert.deepEqual(upstream.at(-1).body, { password: 'new-password' });
  for (const rpc of ['get_access_context', 'accept_staff_invitation']) {
    await call('/rest/v1/rpc/' + rpc + '?subject=ignore', rpc === 'get_access_context' ? 200 : 204, { subject: 'ignore' });
    assert.equal(upstream.at(-1).path, '/rest/v1/rpc/' + rpc);
    assert.deepEqual(upstream.at(-1).body, {});
    assert.equal(upstream.at(-1).headers.authorization, 'Bearer user');
  }
  await call(countdownPath + '?subject=ignore', 200, { ...countdown, subject: 'ignore', id: 'ignore' });
  assert.equal(upstream.at(-1).path, countdownPath);
  assert.deepEqual(upstream.at(-1).body, countdown);
  assert.equal(upstream.at(-1).headers.authorization, 'Bearer user');
  await call('/auth/v1/logout', 204);
  await call('/rest/v1/rpc/get_access_context', 503, {}, 'Bearer unavailable');
  for (const { headers } of upstream) {
    assert.equal(headers.apikey, key);
    assert.equal(headers.cookie, undefined);
  }
});
