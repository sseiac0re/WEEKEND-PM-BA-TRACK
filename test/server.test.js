'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../server.js');
const S = require('../public/sync-core.js');

const PW = 'correct horse battery';
const task = (s, u) => ({ s, n: '', c: {}, x: [], u });
const st = (over) => Object.assign(S.emptyState(), over || {});

function start(dir) {
  const server = createApp({ password: PW, dataDir: dir, persistent: true });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => {
    const base = 'http://127.0.0.1:' + server.address().port;
    resolve({ server, base, close: () => new Promise((r) => server.close(r)) });
  }));
}
async function login(base, pw) {
  const r = await fetch(base + '/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw || PW }) });
  const cookie = (r.headers.get('set-cookie') || '').split(';')[0];
  return { r, cookie };
}
const call = (base, cookie, method, p, body, extra) => fetch(base + p, {
  method, headers: Object.assign({ 'Content-Type': 'application/json', Cookie: cookie || '' }, extra || {}),
  body: body === undefined ? undefined : JSON.stringify(body)
});
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'pmba-'));

test('refuses to start without a strong enough password', () => {
  assert.throws(() => createApp({ password: '', dataDir: tmp() }), /APP_PASSWORD/);
  assert.throws(() => createApp({ password: 'short', dataDir: tmp() }), /APP_PASSWORD/);
});

test('health is public; state needs login; wrong password rejected', async () => {
  const s = await start(tmp());
  try {
    assert.equal((await fetch(s.base + '/api/health')).status, 200);
    assert.equal((await call(s.base, '', 'GET', '/api/state')).status, 401);
    assert.equal((await call(s.base, 'pmba_session=forged.value', 'GET', '/api/state')).status, 401);
    const bad = await login(s.base, 'nope nope nope');
    assert.equal(bad.r.status, 401);
    const ok = await login(s.base);
    assert.equal(ok.r.status, 200);
    assert.match(ok.r.headers.get('set-cookie'), /HttpOnly/);
    assert.match(ok.r.headers.get('set-cookie'), /SameSite=Lax/);
    assert.equal((await call(s.base, ok.cookie, 'GET', '/api/state')).status, 200);
  } finally { await s.close(); }
});

test('secure cookie flag only when the proxy says https', async () => {
  const s = await start(tmp());
  try {
    const r = await fetch(s.base + '/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Forwarded-Proto': 'https' }, body: JSON.stringify({ password: PW }) });
    assert.match(r.headers.get('set-cookie'), /; Secure/);
    assert.ok(r.headers.get('strict-transport-security'));
    const plain = await login(s.base);
    assert.doesNotMatch(plain.r.headers.get('set-cookie'), /Secure/);
  } finally { await s.close(); }
});

test('login is rate limited after repeated failures', async () => {
  const s = await start(tmp());
  try {
    let last;
    for (let i = 0; i < 11; i++) last = await login(s.base, 'wrong password ' + i);
    assert.equal(last.r.status, 429);
    assert.equal((await login(s.base)).r.status, 429);
  } finally { await s.close(); }
});

test('save, read back, and survive a server restart', async () => {
  const dir = tmp();
  let s = await start(dir);
  let cookie;
  try {
    cookie = (await login(s.base)).cookie;
    const first = await (await call(s.base, cookie, 'GET', '/api/state')).json();
    assert.equal(first.rev, 0);
    const put = await call(s.base, cookie, 'PUT', '/api/state', { baseRev: 0, epoch: first.epoch, state: st({ tasks: { p1s1a: task('cm', 10) } }) });
    assert.equal(put.status, 200);
    assert.equal((await put.json()).rev, 1);
  } finally { await s.close(); }
  s = await start(dir);
  try {
    cookie = (await login(s.base)).cookie;
    const d = await (await call(s.base, cookie, 'GET', '/api/state')).json();
    assert.equal(d.rev, 1);
    assert.equal(d.state.tasks.p1s1a.s, 'cm');
  } finally { await s.close(); }
});

test('two devices pushing from the same base are merged, not overwritten', async () => {
  const s = await start(tmp());
  try {
    const cookie = (await login(s.base)).cookie;
    const base = await (await call(s.base, cookie, 'GET', '/api/state')).json();
    const a = await call(s.base, cookie, 'PUT', '/api/state', { baseRev: 0, epoch: base.epoch, state: st({ tasks: { t1: task('cm', 100) } }) });
    assert.equal(a.status, 200);
    const b = await call(s.base, cookie, 'PUT', '/api/state', { baseRev: 0, epoch: base.epoch, state: st({ tasks: { t2: task('ip', 200) } }) });
    const out = await b.json();
    assert.equal(b.status, 200);
    assert.equal(out.state.tasks.t1.s, 'cm');
    assert.equal(out.state.tasks.t2.s, 'ip');
    assert.equal(out.rev, 2);
    const stale = await call(s.base, cookie, 'PUT', '/api/state', { baseRev: 0, epoch: base.epoch, state: st({ tasks: { t1: task('ns', 50) } }) });
    assert.equal((await stale.json()).state.tasks.t1.s, 'cm');
  } finally { await s.close(); }
});

test('replace bumps the epoch and stale devices are told to adopt the new data', async () => {
  const s = await start(tmp());
  try {
    const cookie = (await login(s.base)).cookie;
    const base = await (await call(s.base, cookie, 'GET', '/api/state')).json();
    await call(s.base, cookie, 'PUT', '/api/state', { baseRev: 0, epoch: base.epoch, state: st({ tasks: { t1: task('cm', 5) } }) });
    const rep = await (await call(s.base, cookie, 'PUT', '/api/state', { replace: true, state: st() })).json();
    assert.equal(rep.epoch, base.epoch + 1);
    assert.deepEqual(rep.state.tasks, {});
    const old = await call(s.base, cookie, 'PUT', '/api/state', { baseRev: 1, epoch: base.epoch, state: st({ tasks: { t1: task('cm', 5) } }) });
    assert.equal(old.status, 409);
    const body = await old.json();
    assert.equal(body.reason, 'epoch');
    assert.deepEqual(body.state.tasks, {});
  } finally { await s.close(); }
});

test('rejects bad input: invalid shape, huge body, wrong content type, cross-origin', async () => {
  const s = await start(tmp());
  try {
    const cookie = (await login(s.base)).cookie;
    const bad = await call(s.base, cookie, 'PUT', '/api/state', { baseRev: 0, epoch: 1, state: { tasks: [] } });
    assert.equal(bad.status, 400);
    const proto = await fetch(s.base + '/api/state', { method: 'PUT', headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: '{"baseRev":0,"epoch":1,"state":{"v":3,"tasks":{"__proto__":{"s":"cm","n":"","c":{},"x":[],"u":1}},"certs":{},"habits":{},"log":[],"gone":{}}}' });
    assert.equal(proto.status, 400);
    const big = await fetch(s.base + '/api/state', { method: 'PUT', headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: JSON.stringify({ pad: 'x'.repeat(1100000) }) });
    assert.equal(big.status, 413);
    const text = await fetch(s.base + '/api/state', { method: 'PUT', headers: { 'Content-Type': 'text/plain', Cookie: cookie }, body: '{}' });
    assert.equal(text.status, 415);
    const xo = await call(s.base, cookie, 'PUT', '/api/state', { baseRev: 0, epoch: 1, state: st() }, { Origin: 'https://evil.example' });
    assert.equal(xo.status, 403);
    const xl = await fetch(s.base + '/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' }, body: JSON.stringify({ password: PW }) });
    assert.equal(xl.status, 403);
  } finally { await s.close(); }
});

test('static serving blocks path traversal and sets security headers', async () => {
  const s = await start(tmp());
  try {
    fs.writeFileSync(path.join(__dirname, '..', 'public', '_probe.txt'), 'hello');
    const ok = await fetch(s.base + '/_probe.txt');
    assert.equal(ok.status, 200);
    assert.match(ok.headers.get('content-security-policy'), /script-src 'self'/);
    assert.equal(ok.headers.get('x-content-type-options'), 'nosniff');
    for (const p of ['/../server.js', '/..%2fserver.js', '/%2e%2e/package.json', '/%00', '/nope.js', '/data/progress.json']) {
      const r = await fetch(s.base + p);
      assert.ok([400, 404].includes(r.status), p + ' -> ' + r.status);
      const t = await r.text();
      assert.doesNotMatch(t, /createApp|"name": "weekend/);
    }
    assert.equal((await fetch(s.base + '/_probe.txt', { method: 'POST' })).status, 405);
  } finally {
    fs.rmSync(path.join(__dirname, '..', 'public', '_probe.txt'), { force: true });
    await s.close();
  }
});

test('a corrupt progress file is kept aside and the backup is used', async () => {
  const dir = tmp();
  let s = await start(dir);
  let cookie = (await login(s.base)).cookie;
  const base = await (await call(s.base, cookie, 'GET', '/api/state')).json();
  await call(s.base, cookie, 'PUT', '/api/state', { baseRev: 0, epoch: base.epoch, state: st({ tasks: { t1: task('cm', 1) } }) });
  await call(s.base, cookie, 'PUT', '/api/state', { baseRev: 1, epoch: base.epoch, state: st({ tasks: { t2: task('ip', 2) } }) });
  await s.close();
  fs.writeFileSync(path.join(dir, 'progress.json'), '{ not json');
  s = await start(dir);
  try {
    cookie = (await login(s.base)).cookie;
    const d = await (await call(s.base, cookie, 'GET', '/api/state')).json();
    assert.equal(d.state.tasks.t1.s, 'cm');
    assert.ok(fs.readdirSync(dir).some((f) => f.startsWith('progress.json.corrupt-')));
  } finally { await s.close(); }
});

test('logout clears the session cookie', async () => {
  const s = await start(tmp());
  try {
    const { cookie } = await login(s.base);
    const out = await call(s.base, cookie, 'POST', '/api/logout', {});
    assert.match(out.headers.get('set-cookie'), /Max-Age=0/);
  } finally { await s.close(); }
});
