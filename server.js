'use strict';
/* Weekend PM + BA Track: tiny zero-dependency server.
   - serves the static app from ./public
   - password login (cookie session)
   - stores your progress as one JSON file so every device sees the same data */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const SyncCore = require('./public/sync-core.js');

const PUBLIC_DIR = path.join(__dirname, 'public');
const MAX_BODY = 1024 * 1024;
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const COOKIE = 'pmba_session';
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8'
};

function createApp(opts) {
  const password = String(opts.password || '');
  if (password.length < 8) throw new Error('APP_PASSWORD must be set and at least 8 characters long.');
  const dataDir = opts.dataDir;
  const persistent = opts.persistent !== false;
  const log = opts.log || function () {};
  fs.mkdirSync(dataDir, { recursive: true });
  const file = path.join(dataDir, 'progress.json');
  const bak = file + '.bak';
  const secret = crypto.createHash('sha256').update('pm-ba-track|' + String(opts.secret || '') + '|' + password).digest();
  const pwHash = crypto.createHash('sha256').update(password).digest();
  const attempts = new Map();

  /* ---------- storage ---------- */
  function freshDoc() { return { epoch: 1, rev: 0, updatedAt: null, state: SyncCore.emptyState() }; }
  function readDoc(f) {
    try {
      const d = JSON.parse(fs.readFileSync(f, 'utf8'));
      if (d && Number.isInteger(d.epoch) && Number.isInteger(d.rev) && !SyncCore.validShape(d.state)) return d;
    } catch (e) { /* fall through */ }
    return null;
  }
  function loadDoc() {
    if (!fs.existsSync(file) && !fs.existsSync(bak)) return freshDoc();
    const d = readDoc(file);
    if (d) return d;
    const b = readDoc(bak);
    if (fs.existsSync(file)) {
      const moved = file + '.corrupt-' + Date.now();
      try { fs.renameSync(file, moved); log('progress.json was unreadable; kept as ' + moved); } catch (e) { /* ignore */ }
    }
    if (b) { log('Recovered progress from progress.json.bak'); return b; }
    return freshDoc();
  }
  function saveDoc(next) {
    const tmp = file + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(next));
    if (fs.existsSync(file)) fs.copyFileSync(file, bak);
    fs.renameSync(tmp, file);
  }
  let doc = loadDoc();

  /* ---------- helpers ---------- */
  function hmac(x) { return crypto.createHmac('sha256', secret).update(x).digest('base64url'); }
  function makeToken() { const exp = String(Date.now() + SESSION_MS); return exp + '.' + hmac(exp); }
  function verifyToken(t) {
    if (!t) return false;
    const i = t.indexOf('.');
    if (i < 1) return false;
    const exp = t.slice(0, i), sig = t.slice(i + 1);
    if (!/^\d{10,15}$/.test(exp) || Number(exp) < Date.now()) return false;
    const a = Buffer.from(sig), b = Buffer.from(hmac(exp));
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  function cookies(req) {
    const out = {};
    String(req.headers.cookie || '').split(';').forEach(function (p) {
      const i = p.indexOf('=');
      if (i > 0) out[p.slice(0, i).trim()] = p.slice(i + 1).trim();
    });
    return out;
  }
  function isHttps(req) { return String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https' || !!req.socket.encrypted; }
  function clientIp(req) {
    const xff = String(req.headers['x-forwarded-for'] || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    return xff.length ? xff[xff.length - 1] : (req.socket.remoteAddress || 'unknown');
  }
  function authed(req) { return verifyToken(cookies(req)[COOKIE]); }
  function sessionCookie(req, value, maxAge) {
    return COOKIE + '=' + value + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + maxAge + (isHttps(req) ? '; Secure' : '');
  }
  function headers(req, res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'");
    if (isHttps(req)) res.setHeader('Strict-Transport-Security', 'max-age=15552000');
  }
  function send(res, code, obj, extra) {
    const body = JSON.stringify(obj);
    res.writeHead(code, Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(body) }, extra || {}));
    res.end(body);
  }
  function readBody(req) {
    return new Promise(function (resolve, reject) {
      let size = 0, tooBig = false; const chunks = [];
      req.on('data', function (c) {
        size += c.length;
        if (size > 10 * MAX_BODY) { reject({ code: 413, msg: 'Request too large' }); req.destroy(); return; }
        if (size > MAX_BODY) { tooBig = true; return; } /* discard the excess, answer once the upload ends */
        chunks.push(c);
      });
      req.on('end', function () {
        if (tooBig) return reject({ code: 413, msg: 'Request too large' });
        try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || 'null')); }
        catch (e) { reject({ code: 400, msg: 'Invalid JSON' }); }
      });
      req.on('error', function () { reject({ code: 400, msg: 'Read error' }); });
    });
  }
  function originOk(req) {
    const o = req.headers.origin;
    if (!o) return true;
    try { return new URL(o).host === req.headers.host; } catch (e) { return false; }
  }
  function limited(ip) {
    const now = Date.now(); const a = attempts.get(ip);
    if (a && a.reset > now && a.count >= 10) return Math.ceil((a.reset - now) / 1000);
    return 0;
  }
  function fail(ip) {
    const now = Date.now(); let a = attempts.get(ip);
    if (!a || a.reset <= now) a = { count: 0, reset: now + 15 * 60 * 1000 };
    a.count++; attempts.set(ip, a);
    if (attempts.size > 1000) attempts.forEach(function (v, k) { if (v.reset <= now) attempts.delete(k); });
  }

  /* ---------- API ---------- */
  async function api(req, res, p) {
    if (p === '/api/health') return send(res, 200, { ok: true });
    const writes = req.method === 'POST' || req.method === 'PUT';
    if (writes) {
      if (!originOk(req)) return send(res, 403, { error: 'Cross-origin request blocked' });
      if (!/^application\/json/i.test(String(req.headers['content-type'] || ''))) return send(res, 415, { error: 'Send JSON' });
    }

    if (p === '/api/login' && req.method === 'POST') {
      const ip = clientIp(req); const wait = limited(ip);
      if (wait) return send(res, 429, { error: 'Too many attempts. Try again later.', retryAfter: wait }, { 'Retry-After': String(wait) });
      const body = await readBody(req);
      const given = crypto.createHash('sha256').update(String(body && body.password || '')).digest();
      if (!crypto.timingSafeEqual(given, pwHash)) { fail(ip); return send(res, 401, { error: 'Wrong password' }); }
      attempts.delete(ip);
      return send(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(req, makeToken(), SESSION_MS / 1000) });
    }
    if (p === '/api/logout' && req.method === 'POST') {
      return send(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(req, '', 0) });
    }
    if (p === '/api/state') {
      if (!authed(req)) return send(res, 401, { error: 'Sign in required' });
      if (req.method === 'GET') {
        return send(res, 200, { rev: doc.rev, epoch: doc.epoch, updatedAt: doc.updatedAt, persistent: persistent, state: doc.state });
      }
      if (req.method === 'PUT') {
        const body = await readBody(req);
        if (!body || typeof body !== 'object') return send(res, 400, { error: 'Invalid body' });
        const bad = SyncCore.validShape(body.state);
        if (bad) return send(res, 400, { error: 'Invalid progress data: ' + bad });
        let next;
        if (body.replace === true) {
          next = { epoch: doc.epoch + 1, rev: doc.rev + 1, updatedAt: new Date().toISOString(), state: SyncCore.merge(body.state, body.state) };
        } else {
          if (body.epoch !== null && body.epoch !== undefined && body.epoch !== doc.epoch) {
            return send(res, 409, { reason: 'epoch', rev: doc.rev, epoch: doc.epoch, persistent: persistent, state: doc.state });
          }
          const merged = SyncCore.merge(doc.state, body.state);
          if (SyncCore.validShape(merged)) return send(res, 413, { error: 'Progress data is too large' });
          if (SyncCore.same(merged, doc.state)) {
            return send(res, 200, { rev: doc.rev, epoch: doc.epoch, persistent: persistent, state: doc.state });
          }
          next = { epoch: doc.epoch, rev: doc.rev + 1, updatedAt: new Date().toISOString(), state: merged };
        }
        try { saveDoc(next); } catch (e) { log('Write failed: ' + e.message); return send(res, 500, { error: 'Could not save on the server' }); }
        doc = next;
        return send(res, 200, { rev: doc.rev, epoch: doc.epoch, persistent: persistent, state: doc.state });
      }
      return send(res, 405, { error: 'Method not allowed' }, { Allow: 'GET, PUT' });
    }
    return send(res, 404, { error: 'Not found' });
  }

  /* ---------- static files ---------- */
  function serveStatic(req, res, p) {
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end(); }
    let rel;
    try { rel = decodeURIComponent(p); } catch (e) { res.writeHead(400); return res.end('Bad request'); }
    if (rel.indexOf('\0') !== -1) { res.writeHead(400); return res.end('Bad request'); }
    if (rel === '/') rel = '/index.html';
    const full = path.resolve(PUBLIC_DIR, '.' + rel);
    if (full !== PUBLIC_DIR && full.indexOf(PUBLIC_DIR + path.sep) !== 0) { res.writeHead(404); return res.end('Not found'); }
    fs.stat(full, function (err, st) {
      if (err || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Not found'); }
      const etag = '"' + st.size.toString(16) + '-' + Math.floor(st.mtimeMs).toString(16) + '"';
      if (req.headers['if-none-match'] === etag) { res.writeHead(304, { ETag: etag }); return res.end(); }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': 'no-cache', ETag: etag });
      if (req.method === 'HEAD') return res.end();
      fs.createReadStream(full).pipe(res);
    });
  }

  const server = http.createServer(function (req, res) {
    headers(req, res);
    const p = new URL(req.url, 'http://localhost').pathname;
    if (p.indexOf('/api/') === 0) {
      api(req, res, p).catch(function (e) {
        if (e && e.code) return send(res, e.code, { error: e.msg });
        log('Unexpected error: ' + (e && e.stack || e));
        if (!res.headersSent) send(res, 500, { error: 'Server error' });
      });
    } else serveStatic(req, res, p);
  });
  server.getDoc = function () { return doc; };
  return server;
}

module.exports = { createApp };

if (require.main === module) {
  const password = process.env.APP_PASSWORD || '';
  if (password.length < 8) {
    console.error('\nSTOP: set the APP_PASSWORD environment variable (at least 8 characters).\n' +
      'It is the password you will type to open your tracker. On Railway: service > Variables > New Variable.\n');
    process.exit(1);
  }
  const onRailway = !!(process.env.RAILWAY_ENVIRONMENT || process.env.RAILWAY_PROJECT_ID || process.env.RAILWAY_SERVICE_ID);
  const dir = process.env.DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || path.join(__dirname, 'data');
  const persistent = !onRailway || !!(process.env.DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH);
  const server = createApp({ password: password, secret: process.env.SESSION_SECRET, dataDir: dir, persistent: persistent, log: function (m) { console.log(m); } });
  const port = Number(process.env.PORT) || 3000;
  server.listen(port, '0.0.0.0', function () {
    console.log('Weekend PM + BA Track listening on port ' + port);
    console.log('Progress file: ' + path.join(dir, 'progress.json'));
    if (!persistent) console.warn('WARNING: no volume is attached, so progress is lost on every deploy. Add a Volume in Railway (see README).');
  });
  const stop = function () { server.close(function () { process.exit(0); }); setTimeout(function () { process.exit(0); }, 3000).unref(); };
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);
}
