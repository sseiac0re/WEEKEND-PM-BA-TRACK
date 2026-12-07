'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../public/sync-core.js');

const mk = (over) => Object.assign(S.emptyState(), over || {});
const task = (s, u, n) => ({ s, n: n || '', c: {}, x: [], u });

test('newer record wins per task, regardless of argument order', () => {
  const a = mk({ tasks: { t1: task('cm', 200), t2: task('ip', 100) } });
  const b = mk({ tasks: { t1: task('ns', 100), t3: task('ip', 300) } });
  const ab = S.merge(a, b), ba = S.merge(b, a);
  assert.deepEqual(ab, ba);
  assert.equal(ab.tasks.t1.s, 'cm');
  assert.equal(ab.tasks.t2.s, 'ip');
  assert.equal(ab.tasks.t3.s, 'ip');
});

test('merge is idempotent and associative enough for repeated syncs', () => {
  const a = mk({ tasks: { t1: task('cm', 5) }, certs: { c1: { s: 'ip', u: 9 } } });
  const b = mk({ tasks: { t2: task('ip', 6) }, certs: { c1: { s: 'cm', u: 10 } } });
  const c = mk({ habits: { h1: { '2026-12-01': { v: true, u: 4 } } } });
  assert.deepEqual(S.merge(S.merge(a, b), c), S.merge(a, S.merge(b, c)));
  const m = S.merge(a, b);
  assert.deepEqual(S.merge(m, m), m);
  assert.equal(m.certs.c1.s, 'cm');
});

test('equal timestamps resolve the same way on both sides', () => {
  const a = mk({ tasks: { t1: task('cm', 50) } });
  const b = mk({ tasks: { t1: task('ip', 50) } });
  assert.deepEqual(S.merge(a, b), S.merge(b, a));
});

test('habit check-ins and undo merge by newest record per day', () => {
  const a = mk({ habits: { h: { d1: { v: true, u: 10 } } } });
  const b = mk({ habits: { h: { d1: { v: false, u: 20 }, d2: { v: true, u: 5 } } } });
  const m = S.merge(a, b);
  assert.equal(m.habits.h.d1.v, false);
  assert.equal(m.habits.h.d2.v, true);
});

test('deleted study log entries stay deleted after merging a stale copy', () => {
  const entry = { id: 'e1', date: '2026-12-01', hours: 2, u: 1 };
  const stale = mk({ log: [entry] });
  const fresh = mk({ gone: { e1: 5 } });
  const m = S.merge(stale, fresh);
  assert.equal(m.log.length, 0);
  assert.equal(S.merge(fresh, stale).log.length, 0);
});

test('log entries from two devices are both kept', () => {
  const a = mk({ log: [{ id: 'a1', date: '2026-12-01', hours: 2, u: 1 }] });
  const b = mk({ log: [{ id: 'b1', date: '2026-12-02', hours: 3, u: 2 }] });
  assert.equal(S.merge(a, b).log.length, 2);
});

test('same() ignores key order and ordering of the log', () => {
  const a = mk({ log: [{ id: 'a', date: '2026-01-01', hours: 1, u: 1 }, { id: 'b', date: '2026-01-02', hours: 1, u: 1 }] });
  const b = mk({ log: [{ id: 'b', date: '2026-01-02', hours: 1, u: 1 }, { id: 'a', date: '2026-01-01', hours: 1, u: 1 }] });
  assert.ok(S.same(a, b));
  assert.ok(!S.same(a, mk()));
});

test('dangerous or malformed keys are rejected', () => {
  const evil = JSON.parse('{"v":3,"tasks":{"__proto__":{"s":"cm","n":"","c":{},"x":[],"u":1}},"certs":{},"habits":{},"log":[],"gone":{}}');
  assert.notEqual(S.validShape(evil), '');
  const merged = S.merge(evil, mk());
  assert.equal(Object.keys(merged.tasks).length, 0);
  assert.equal({}.s, undefined);
  assert.notEqual(S.validShape({ tasks: [], certs: {}, habits: {}, log: [], gone: {} }), '');
  assert.notEqual(S.validShape(mk({ tasks: { t: { s: 'cm' } } })), '');
  assert.equal(S.validShape(mk({ tasks: { t: task('cm', 1) } })), '');
});
