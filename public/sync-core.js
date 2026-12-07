/* Shared by the browser (window.SyncCore) and the server (require).
   Pure functions only: merging two copies of the progress data so that
   edits made on different devices are never lost. Each record carries a
   timestamp `u`; the newer record wins, per record. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SyncCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var LIMITS = { tasks: 2000, certs: 500, habits: 100, habitDays: 5000, log: 5000, gone: 5000 };
  var KEY_RE = /^[A-Za-z0-9_.:-]{1,64}$/;
  /* ids and dates become object keys, so names that could touch the
     prototype are never accepted */
  function okKey(k) {
    return typeof k === 'string' && KEY_RE.test(k) && k !== '__proto__' && k !== 'constructor' && k !== 'prototype';
  }

  function emptyState() {
    return { v: 3, tasks: {}, certs: {}, habits: {}, log: [], gone: {} };
  }
  function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function uOf(x) { return x && typeof x.u === 'number' && isFinite(x.u) ? x.u : 0; }

  /* JSON with sorted keys, so two equal records always compare equal */
  function stable(v) {
    if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
    if (v && typeof v === 'object') {
      return '{' + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ':' + stable(v[k]); }).join(',') + '}';
    }
    return JSON.stringify(v);
  }

  /* the newer record wins; equal timestamps fall back to a fixed order so
     merge(a,b) always equals merge(b,a) */
  function pick(a, b) {
    var ua = uOf(a), ub = uOf(b);
    if (ua !== ub) return ua > ub ? a : b;
    return stable(a) >= stable(b) ? a : b;
  }
  function mergeMap(a, b) {
    var out = {}, seen = {}, k;
    a = a || {}; b = b || {};
    for (k in a) seen[k] = 1;
    for (k in b) seen[k] = 1;
    Object.keys(seen).sort().forEach(function (key) {
      if (!okKey(key)) return;
      var x = Object.prototype.hasOwnProperty.call(a, key) ? a[key] : undefined;
      var y = Object.prototype.hasOwnProperty.call(b, key) ? b[key] : undefined;
      out[key] = x === undefined ? y : y === undefined ? x : pick(x, y);
    });
    return out;
  }
  function indexLog(list) {
    var m = {};
    (Array.isArray(list) ? list : []).forEach(function (e) {
      if (e && okKey(e.id)) m[e.id] = e;
    });
    return m;
  }

  function merge(a, b) {
    a = isObj(a) ? a : emptyState();
    b = isObj(b) ? b : emptyState();
    var habits = {}, ha = isObj(a.habits) ? a.habits : {}, hb = isObj(b.habits) ? b.habits : {};
    var hk = {};
    Object.keys(ha).forEach(function (k) { hk[k] = 1; });
    Object.keys(hb).forEach(function (k) { hk[k] = 1; });
    Object.keys(hk).sort().forEach(function (k) {
      if (okKey(k)) habits[k] = mergeMap(ha[k], hb[k]);
    });
    var gone = {}, ga = isObj(a.gone) ? a.gone : {}, gb = isObj(b.gone) ? b.gone : {}, gk = {};
    Object.keys(ga).forEach(function (k) { gk[k] = 1; });
    Object.keys(gb).forEach(function (k) { gk[k] = 1; });
    Object.keys(gk).sort().forEach(function (k) {
      if (!okKey(k)) return;
      gone[k] = Math.max(Number(ga[k]) || 0, Number(gb[k]) || 0);
    });
    var byId = mergeMap(indexLog(a.log), indexLog(b.log));
    var log = Object.keys(byId).filter(function (id) { return !(id in gone); }).map(function (id) { return byId[id]; })
      .sort(function (x, y) { return x.date < y.date ? -1 : x.date > y.date ? 1 : x.id < y.id ? -1 : 1; });
    return { v: 3, tasks: mergeMap(a.tasks, b.tasks), certs: mergeMap(a.certs, b.certs), habits: habits, log: log, gone: gone };
  }

  function same(a, b) { return stable(merge(a, a)) === stable(merge(b, b)); }

  /* server-side sanity check on data arriving from a client */
  function validShape(s) {
    if (!isObj(s)) return 'state must be an object';
    var ok = true;
    function keysOk(o, max) {
      if (!isObj(o)) return false;
      var ks = Object.keys(o);
      return ks.length <= max && ks.every(okKey);
    }
    if (!keysOk(s.tasks, LIMITS.tasks)) return 'bad tasks';
    if (!keysOk(s.certs, LIMITS.certs)) return 'bad certs';
    if (!keysOk(s.habits, LIMITS.habits)) return 'bad habits';
    if (!keysOk(s.gone, LIMITS.gone)) return 'bad gone';
    if (!Array.isArray(s.log) || s.log.length > LIMITS.log) return 'bad log';
    Object.keys(s.tasks).forEach(function (k) {
      var t = s.tasks[k];
      if (!isObj(t) || typeof t.s !== 'string' || typeof t.n !== 'string' || t.n.length > 5000 || !isObj(t.c) || !Array.isArray(t.x) || t.x.length > 100) ok = false;
    });
    Object.keys(s.certs).forEach(function (k) { if (!isObj(s.certs[k]) || typeof s.certs[k].s !== 'string') ok = false; });
    Object.keys(s.habits).forEach(function (k) {
      if (!keysOk(s.habits[k], LIMITS.habitDays)) ok = false;
      else Object.keys(s.habits[k]).forEach(function (d) { if (!isObj(s.habits[k][d])) ok = false; });
    });
    s.log.forEach(function (e) {
      if (!isObj(e) || !okKey(e.id) || typeof e.date !== 'string' || typeof e.hours !== 'number') ok = false;
    });
    return ok ? '' : 'bad record';
  }

  return { emptyState: emptyState, merge: merge, same: same, stable: stable, validShape: validShape, LIMITS: LIMITS, okKey: okKey };
});
