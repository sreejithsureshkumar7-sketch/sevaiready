'use strict';

// Backend Team — SevaiReady by CodeQor.
// Database: DATABASE_URL set -> cloud Postgres (Neon, data safe on free
// hosting); unset -> local SQLite file for dev/tests. One async DB interface
// (mirrors OfferCheck, which is live on Neon + Render free).
// Guest-first: search / service detail / reports reading need no account.
// NOT a government site: no application submission, no payments, and no
// Aadhaar / PAN / OTP collection anywhere. Binds 127.0.0.1 locally; the
// host sets HOST=0.0.0.0 in production. Nothing publishes without
// Sreejith's approval.

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { createDb, containsSecret, TRACKER_STATUSES, TRACKER_KINDS, EXPERIENCE_TYPES, REPORT_STATUSES, FEEDBACK_KINDS, FEEDBACK_STATUSES } = require('./lib/db');
const auth = require('./lib/auth');

const PUBLIC_DIR = path.join(__dirname, 'public');
const STATIC_FILES = {
  '/': { file: 'index.html', type: 'text/html; charset=utf-8' },
  '/index.html': { file: 'index.html', type: 'text/html; charset=utf-8' },
  '/app.js': { file: 'app.js', type: 'text/javascript; charset=utf-8' },
  '/styles.css': { file: 'styles.css', type: 'text/css; charset=utf-8' },
  '/manifest.webmanifest': { file: 'manifest.webmanifest', type: 'application/manifest+json; charset=utf-8' },
  '/sw.js': { file: 'sw.js', type: 'text/javascript; charset=utf-8' },
  '/icon.svg': { file: 'icon.svg', type: 'image/svg+xml' },
  '/icon-192.png': { file: 'icon-192.png', type: 'image/png', cache: 'public, max-age=604800' },
  '/icon-512.png': { file: 'icon-512.png', type: 'image/png', cache: 'public, max-age=604800' },
};
const MAX_BODY = 32 * 1024;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SECRET_WARNING = 'Aadhaar / PAN / OTP number inga type pannadhinga. Andha number-a remove panni save pannunga.';

function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}
function bad(message) { throw httpError(400, message); }

function sendJson(res, status, obj, extraHeaders = {}) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(body);
}

function setSecurityHeaders(req, res) {
  res.setHeader('Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; " +
    "connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; " +
    "base-uri 'self'; form-action 'self'; frame-ancestors 'none'");
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
  if (proto === 'https' || process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let tooLarge = false;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) { tooLarge = true; return; }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (tooLarge) return reject(httpError(413, 'Request romba perusu. Konjam chinna-dha anuppunga.'));
      const text = Buffer.concat(chunks).toString('utf8').trim();
      if (!text) return resolve({});
      try {
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return reject(httpError(400, 'Request JSON object-a irukkanum.'));
        }
        resolve(parsed);
      } catch {
        reject(httpError(400, 'JSON sari illa. Thirumba try pannunga.'));
      }
    });
    req.on('error', reject);
  });
}

// ---------- validation helpers ----------
function normalizeLang(value) {
  if (value === 'ta' || value === 'tamil') return 'ta';
  if (value === 'tanglish' || value === 'ta-Latn') return 'tanglish';
  if (value === 'en' || value === 'english') return 'en';
  return null;
}

function validPassword(password) {
  return typeof password === 'string' && password.length >= 8 && password.length <= 128 && /\d/.test(password);
}

function stringField(body, key, { required = false, min = 0, max = 500, label = key } = {}) {
  const value = body[key];
  if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
    if (required) bad(`${label} kandippa venum.`);
    return value === undefined ? undefined : null;
  }
  if (typeof value !== 'string') bad(`${label} text-a irukkanum.`);
  const trimmed = value.trim();
  if (trimmed.length < min) bad(`${label} romba chinnadhu.`);
  if (trimmed.length > max) bad(`${label} romba perusu (max ${max} letters).`);
  return trimmed;
}

function dateField(body, key, label) {
  const value = body[key];
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    bad(`${label} date sari illa (YYYY-MM-DD).`);
  }
  const [y, m, d] = value.trim().split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    bad(`${label} date sari illa.`);
  }
  return value.trim();
}

function urlField(body, key, label) {
  const value = stringField(body, key, { max: 500, label });
  if (value === undefined || value === null) return value;
  let parsed;
  try { parsed = new URL(value); } catch { bad(`${label} link sari illa.`); }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') bad(`${label} link sari illa.`);
  return value;
}

function validateChecklistItems(items) {
  if (!Array.isArray(items)) bad('Checklist items list-a irukkanum.');
  if (items.length > 50) bad('Checklist-la max 50 papers dhaan vaikka mudiyum.');
  return items.map((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) bad('Checklist item sari illa.');
    if (typeof item.label !== 'string' || item.label.trim() === '' || item.label.trim().length > 200) {
      bad('Ovvoru paper perum venum (max 200 letters).');
    }
    if (item.mandatory !== undefined && typeof item.mandatory !== 'boolean') bad('mandatory true/false irukkanum.');
    if (item.done !== undefined && typeof item.done !== 'boolean') bad('done true/false irukkanum.');
    return { label: item.label.trim(), mandatory: item.mandatory === true, done: item.done === true };
  });
}

// Async: resolves once the database is migrated and the catalogue seeded.
// Test injection point (same as OfferCheck): pass { dbPool } with a
// pg-compatible Pool (e.g. pg-mem's) to run the Postgres path in-process,
// plus { closeDbOnClose: false } when the pool must outlive the server
// (restart tests). { databaseUrl } overrides process.env.DATABASE_URL.
async function createServer(options = {}) {
  const databaseUrl = options.databaseUrl || process.env.DATABASE_URL || '';
  let dbPath = options.dbPath || process.env.DB_PATH || path.join(__dirname, 'data', 'app.db');
  if (dbPath !== ':memory:' && !path.isAbsolute(dbPath)) dbPath = path.join(__dirname, dbPath);
  if (!databaseUrl && !options.dbPool && dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  // [Sample] reports only when explicitly switched on (off in production
  // unless SEED_SAMPLE_DATA=true). The catalogue always seeds when empty.
  const seedSampleData = options.seedSampleData != null
    ? options.seedSampleData === true
    : process.env.SEED_SAMPLE_DATA === 'true';
  const db = await createDb({ dbPath, databaseUrl, dbPool: options.dbPool, seedSampleData });

  const rawSessionDays = Number(options.sessionDays || process.env.SESSION_DAYS);
  const sessionDays = Number.isFinite(rawSessionDays) && rawSessionDays >= 1
    ? Math.min(365, Math.floor(rawSessionDays)) : 30;
  const cookieSecure = options.cookieSecure != null
    ? !!options.cookieSecure
    : (process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production');

  // Optional first admin, created from env/options only (never hardcoded).
  const adminEmail = options.adminEmail || process.env.ADMIN_EMAIL;
  const adminPassword = options.adminPassword || process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    if (!EMAIL_RE.test(String(adminEmail).trim())) {
      console.error('ADMIN_EMAIL sari illa; admin account create pannala.');
    } else if (!(await db.getUserByEmail(adminEmail))) {
      await db.createUser({
        name: options.adminName || process.env.ADMIN_NAME || 'Admin',
        email: String(adminEmail).trim(),
        passwordHash: auth.hashPassword(String(adminPassword)),
        role: 'admin',
      });
    }
  }

  // Rate limits per IP per minute: auth stricter than general writes.
  const buckets = new Map();
  function rateLimited(req, kind, limit) {
    const key = `${kind}:${req.socket.remoteAddress || 'unknown'}`;
    const now = Date.now();
    let arr = buckets.get(key) || [];
    arr = arr.filter((t) => now - t < 60_000);
    if (arr.length >= limit) { buckets.set(key, arr); return true; }
    arr.push(now);
    buckets.set(key, arr);
    if (buckets.size > 5000) buckets.clear();
    return false;
  }

  async function currentUser(req) {
    const token = auth.parseCookies(req)[auth.COOKIE_NAME];
    if (!token) return null;
    return db.getSessionUser(auth.hashToken(token));
  }

  async function startSession(userId) {
    const token = auth.newSessionToken();
    const expiresAt = new Date(Date.now() + sessionDays * 24 * 60 * 60 * 1000).toISOString();
    await db.createSession(userId, auth.hashToken(token), expiresAt);
    return { 'Set-Cookie': auth.sessionCookie(token, sessionDays * 24 * 60 * 60, cookieSecure) };
  }

  async function requireServiceSlug(slug) {
    if (!(await db.serviceExists(slug))) bad('Indha service kedakala. Service list-la irundhu select pannunga.');
  }

  const server = http.createServer(async (req, res) => {
    setSecurityHeaders(req, res);
    let url;
    try {
      url = new URL(req.url, 'http://127.0.0.1');
    } catch {
      return sendJson(res, 400, { error: 'Link sari illa.' });
    }
    let pathname = url.pathname;
    if (pathname.length > 1 && pathname.endsWith('/')) pathname = pathname.slice(0, -1);
    const method = req.method;
    const query = url.searchParams;
    const param = (match, index = 1) => {
      try { return decodeURIComponent(match[index]); } catch { return match[index]; }
    };

    try {
      // ---- static allowlist only ----
      if ((method === 'GET' || method === 'HEAD') && STATIC_FILES[pathname]) {
        const { file, type, cache } = STATIC_FILES[pathname];
        let content;
        try {
          content = fs.readFileSync(path.join(PUBLIC_DIR, file));
        } catch {
          return sendJson(res, 404, { error: 'Indha page illa.' });
        }
        res.writeHead(200, {
          'Content-Type': type, 'Content-Length': content.length,
          'Cache-Control': cache || 'no-cache',
        });
        res.end(method === 'HEAD' ? undefined : content);
        return;
      }

      // robots.txt / sitemap.xml from the actual host (no hard-coded domain
      // in code; hash routes are listed for completeness, home is canonical).
      if ((method === 'GET' || method === 'HEAD') && (pathname === '/robots.txt' || pathname === '/sitemap.xml')) {
        const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim()
          || (process.env.NODE_ENV === 'production' ? 'https' : 'http');
        const origin = `${proto}://${req.headers.host || '127.0.0.1'}`;
        let body; let type;
        if (pathname === '/robots.txt') {
          type = 'text/plain; charset=utf-8';
          body = `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${origin}/sitemap.xml\n`;
        } else {
          type = 'application/xml; charset=utf-8';
          const paths = ['/', '/#/services', '/#/reports', '/#/help', '/#/privacy', '/#/terms', '/#/about', '/#/feedback'];
          body = '<?xml version="1.0" encoding="UTF-8"?>\n'
            + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
            + paths.map((x) => `  <url><loc>${origin}${x}</loc></url>`).join('\n')
            + '\n</urlset>\n';
        }
        res.writeHead(200, {
          'Content-Type': type, 'Content-Length': Buffer.byteLength(body),
          'Cache-Control': 'public, max-age=3600',
        });
        res.end(method === 'HEAD' ? undefined : body);
        return;
      }

      if (!pathname.startsWith('/api/')) return sendJson(res, 404, { error: 'Indha page illa.' });

      // CSRF guard: mutating requests with an Origin must come from this host.
      if (method !== 'GET' && req.headers.origin) {
        let originHost = null;
        try { originHost = new URL(req.headers.origin).host; } catch { /* blocked below */ }
        if (originHost !== req.headers.host) {
          return sendJson(res, 403, { error: 'Vera website-la irundhu request block panniyachu.' });
        }
      }

      const user = await currentUser(req);
      const publicUser = user ? (({ sessionId, ...rest }) => rest)(user) : null;
      const requireUser = () => {
        if (!user) { sendJson(res, 401, { error: 'Login panna apram dhaan idhu work aagum.' }); return false; }
        return true;
      };
      const requireAdmin = () => {
        if (!user) { sendJson(res, 401, { error: 'Login panna apram dhaan idhu work aagum.' }); return false; }
        if (user.role !== 'admin') { sendJson(res, 403, { error: 'Admin mattum dhaan idhu panna mudiyum.' }); return false; }
        return true;
      };

      async function jsonBody() {
        if (!String(req.headers['content-type'] || '').toLowerCase().includes('application/json')) {
          throw httpError(415, 'Content-Type application/json irukkanum.');
        }
        return readJsonBody(req);
      }
      const writeLimited = () => rateLimited(req, 'write', 300);
      const authLimited = () => rateLimited(req, 'auth', 60);
      const reportLimited = () => rateLimited(req, 'report', 60);
      const feedbackLimited = () => rateLimited(req, 'feedback', 30);
      const tooMany = (message) => sendJson(res, 429,
        { error: message || 'Romba try panniteenga. Oru nimisham wait pannunga.' },
        { 'Retry-After': '60' });

      // ================= public: health / catalog / stats =================
      if (method === 'GET' && pathname === '/api/health') {
        return sendJson(res, 200, {
          ok: true, app: 'SevaiReady', version: '1.1.0', dbMode: db.mode, schemaVersion: db.schemaVersion,
          time: new Date().toISOString(),
        });
      }

      if (method === 'GET' && pathname === '/api/categories') {
        return sendJson(res, 200, { categories: await db.listCategories() });
      }

      if (method === 'GET' && pathname === '/api/services') {
        const services = await db.listServices({
          q: (query.get('q') || '').trim().slice(0, 100),
          category: (query.get('category') || query.get('cat') || '').trim().slice(0, 60),
        });
        return sendJson(res, 200, { services, total: services.length });
      }

      const serviceMatch = pathname.match(/^\/api\/services\/([^/]+)$/);
      if (method === 'GET' && serviceMatch) {
        const service = await db.getServiceBySlug(param(serviceMatch));
        if (!service) return sendJson(res, 404, { error: 'Indha service kedakala.' });
        return sendJson(res, 200, { service });
      }

      if (method === 'GET' && pathname === '/api/stats') {
        return sendJson(res, 200, await db.publicStats());
      }

      // ================= auth =================
      if (method === 'POST' && pathname === '/api/auth/register') {
        if (authLimited()) return tooMany();
        const body = await jsonBody();
        const name = stringField(body, 'name', { required: true, min: 2, max: 60, label: 'Peru' });
        const email = stringField(body, 'email', { required: true, max: 254, label: 'Email' });
        if (!EMAIL_RE.test(email)) bad('Email sariya type pannunga.');
        if (!validPassword(body.password)) {
          bad('Password 8 letters-ku mela, oru number-um venum.');
        }
        let langPref = 'tanglish';
        const rawLang = body.lang_pref !== undefined ? body.lang_pref : body.langPref;
        if (rawLang !== undefined) {
          langPref = normalizeLang(rawLang);
          if (!langPref) bad('Mozhi select pannunga: ta, tanglish, illa en.');
        }
        if (await db.getUserByEmail(email)) {
          return sendJson(res, 409, { error: 'Indha email already register aagiruku. Login pannunga.' });
        }
        let created;
        try {
          created = await db.createUser({ name, email, passwordHash: auth.hashPassword(body.password), langPref });
        } catch (err) {
          if (err.code === '23505' || /UNIQUE/i.test(String(err.message))) {
            return sendJson(res, 409, { error: 'Indha email already register aagiruku. Login pannunga.' });
          }
          throw err;
        }
        return sendJson(res, 201, { user: created }, await startSession(created.id));
      }

      if (method === 'POST' && pathname === '/api/auth/login') {
        if (authLimited()) return tooMany();
        const body = await jsonBody();
        const email = stringField(body, 'email', { required: true, max: 254, label: 'Email' });
        if (typeof body.password !== 'string' || body.password === '' || body.password.length > 128) {
          bad('Password type pannunga.');
        }
        const row = await db.getUserByEmail(email);
        if (!row || !auth.verifyPassword(body.password, row.password_hash)) {
          return sendJson(res, 401, { error: 'Email illa password thappu. Check panni try pannunga.' });
        }
        return sendJson(res, 200, { user: await db.getUserById(row.id) }, await startSession(row.id));
      }

      if (method === 'POST' && pathname === '/api/auth/logout') {
        const token = auth.parseCookies(req)[auth.COOKIE_NAME];
        if (token) await db.deleteSession(auth.hashToken(token));
        return sendJson(res, 200, { ok: true }, { 'Set-Cookie': auth.clearSessionCookie(cookieSecure) });
      }

      if (method === 'GET' && pathname === '/api/auth/me') {
        if (!user) return sendJson(res, 401, { error: 'Login pannala.' });
        return sendJson(res, 200, { user: publicUser });
      }

      if (method === 'PATCH' && pathname === '/api/auth/me') {
        if (!requireUser()) return;
        if (writeLimited()) return tooMany('Romba request. Oru nimisham wait pannunga.');
        const body = await jsonBody();
        const fields = {};
        if (body.name !== undefined) {
          fields.name = stringField(body, 'name', { required: true, min: 2, max: 60, label: 'Peru' });
        }
        const rawLang = body.lang_pref !== undefined ? body.lang_pref : body.langPref;
        if (rawLang !== undefined) {
          fields.langPref = normalizeLang(rawLang);
          if (!fields.langPref) bad('Mozhi select pannunga: ta, tanglish, illa en.');
        }
        if (Object.keys(fields).length === 0) bad('Maathuradhu edhuvum illa.');
        return sendJson(res, 200, { user: await db.updateUserProfile(user.id, fields) });
      }

      if (method === 'POST' && pathname === '/api/auth/change-password') {
        if (!requireUser()) return;
        if (authLimited()) return tooMany();
        const body = await jsonBody();
        const currentPassword = body.current_password !== undefined ? body.current_password : body.currentPassword;
        const newPassword = body.new_password !== undefined ? body.new_password : body.newPassword;
        if (typeof currentPassword !== 'string' || currentPassword === '') bad('Ippo irukka password type pannunga.');
        if (!validPassword(newPassword)) bad('Pudhu password 8 letters-ku mela, oru number-um venum.');
        const row = await db.getUserByEmail(user.email);
        if (!auth.verifyPassword(currentPassword, row.password_hash)) {
          return sendJson(res, 401, { error: 'Ippo irukka password thappu.' });
        }
        await db.updatePassword(user.id, auth.hashPassword(newPassword));
        const token = auth.parseCookies(req)[auth.COOKIE_NAME];
        await db.deleteOtherSessions(user.id, auth.hashToken(token));
        return sendJson(res, 200, { ok: true, message: 'Password maathiyachu. Vera device ellam logout aayidhu.' });
      }

      if (method === 'DELETE' && pathname === '/api/auth/me') {
        if (!requireUser()) return;
        if (authLimited()) return tooMany();
        const body = await jsonBody();
        const row = await db.getUserByEmail(user.email);
        if (typeof body.password !== 'string' || !auth.verifyPassword(body.password, row.password_hash)) {
          return sendJson(res, 401, { error: 'Password thappu. Account delete pannala.' });
        }
        await db.deleteUser(user.id);
        return sendJson(res, 200,
          { ok: true, message: 'Account delete aayidhu.' },
          { 'Set-Cookie': auth.clearSessionCookie(cookieSecure) });
      }

      // ================= my checklists =================
      if (method === 'GET' && pathname === '/api/me/checklists') {
        if (!requireUser()) return;
        const checklists = await db.listChecklists(user.id);
        return sendJson(res, 200, { checklists, total: checklists.length });
      }

      if (method === 'POST' && pathname === '/api/me/checklists') {
        if (!requireUser()) return;
        if (writeLimited()) return tooMany('Romba request. Oru nimisham wait pannunga.');
        const body = await jsonBody();
        const serviceSlug = stringField(body, 'service_slug', { max: 100, label: 'Service' }) || null;
        let title = stringField(body, 'title_snapshot', { max: 160, label: 'Checklist peru' });
        if (serviceSlug) {
          await requireServiceSlug(serviceSlug);
          if (!title) {
            const svc = await db.getServiceBySlug(serviceSlug, { includeInactive: true });
            title = svc.title_tanglish || svc.title_en || svc.title_ta || serviceSlug;
          }
        }
        if (!title) bad('Service select pannunga illa checklist peru type pannunga.');
        if (body.items === undefined) bad('Checklist papers venum.');
        const items = validateChecklistItems(body.items);
        const checklist = await db.createChecklist(user.id, { serviceSlug, titleSnapshot: title, items });
        return sendJson(res, 201, { checklist, message: 'Saved! My Page-la irukku.' });
      }

      const checklistMatch = pathname.match(/^\/api\/me\/checklists\/([^/]+)$/);
      if (checklistMatch && method === 'GET') {
        if (!requireUser()) return;
        const checklist = await db.getChecklist(user.id, param(checklistMatch));
        if (!checklist) return sendJson(res, 404, { error: 'Indha checklist kedakala.' });
        return sendJson(res, 200, { checklist });
      }
      if (checklistMatch && method === 'PATCH') {
        if (!requireUser()) return;
        if (writeLimited()) return tooMany('Romba request. Oru nimisham wait pannunga.');
        const body = await jsonBody();
        const fields = {};
        if (body.service_slug !== undefined) {
          fields.serviceSlug = stringField(body, 'service_slug', { max: 100, label: 'Service' }) || null;
          if (fields.serviceSlug) await requireServiceSlug(fields.serviceSlug);
        }
        if (body.title_snapshot !== undefined) {
          fields.titleSnapshot = stringField(body, 'title_snapshot',
            { required: true, max: 160, label: 'Checklist peru' });
        }
        if (body.items !== undefined) fields.items = validateChecklistItems(body.items);
        if (Object.keys(fields).length === 0) bad('Maathuradhu edhuvum illa.');
        const checklist = await db.updateChecklist(user.id, param(checklistMatch), fields);
        if (!checklist) return sendJson(res, 404, { error: 'Indha checklist kedakala.' });
        return sendJson(res, 200, { checklist });
      }
      if (checklistMatch && method === 'DELETE') {
        if (!requireUser()) return;
        if (writeLimited()) return tooMany('Romba request. Oru nimisham wait pannunga.');
        if (!(await db.deleteChecklist(user.id, param(checklistMatch)))) {
          return sendJson(res, 404, { error: 'Indha checklist kedakala.' });
        }
        return sendJson(res, 200, { ok: true });
      }

      // ================= my trackers =================
      async function trackerFields(body, { partial = false } = {}) {
        const fields = {};
        const has = (key) => body[key] !== undefined;
        if (!partial || has('kind')) {
          const kind = has('kind') ? body.kind : 'application';
          if (!TRACKER_KINDS.includes(kind)) bad('Kind application illa complaint irukkanum.');
          fields.kind = kind;
        }
        if (!partial || has('title')) {
          fields.title = stringField(body, 'title', { required: true, min: 2, max: 120, label: 'Tracker peru' });
        }
        if (has('service_slug')) {
          fields.service_slug = stringField(body, 'service_slug', { max: 100, label: 'Service' }) || null;
          if (fields.service_slug) await requireServiceSlug(fields.service_slug);
        } else if (!partial) fields.service_slug = null;
        if (!partial || has('office_name')) {
          fields.office_name = stringField(body, 'office_name', { max: 80, label: 'Office / centre peru' }) || '';
        }
        if (!partial || has('district')) {
          fields.district = stringField(body, 'district', { max: 60, label: 'District' }) || '';
        }
        if (!partial || has('reference_no')) {
          fields.reference_no = stringField(body, 'reference_no', { max: 60, label: 'Receipt / reference number' }) || '';
        }
        if (!partial || has('applied_on')) fields.applied_on = dateField(body, 'applied_on', 'Apply panna') || null;
        if (!partial || has('followup_on')) fields.followup_on = dateField(body, 'followup_on', 'Follow-up') || null;
        if (!partial || has('status')) {
          const status = has('status') ? body.status : 'applied';
          if (!TRACKER_STATUSES.includes(status)) bad('Status sari illa.');
          fields.status = status;
        }
        if (!partial || has('notes')) {
          fields.notes = stringField(body, 'notes', { max: 1000, label: 'Note' }) || '';
        }
        if (has('event_note')) {
          fields.event_note = stringField(body, 'event_note', { max: 500, label: 'Note' }) || '';
        }
        // Never store Aadhaar / PAN in a tracker — reject, do not redact.
        for (const key of ['title', 'reference_no', 'notes', 'event_note']) {
          if (fields[key] && containsSecret(fields[key])) bad(SECRET_WARNING);
        }
        return fields;
      }

      if (method === 'GET' && pathname === '/api/me/trackers') {
        if (!requireUser()) return;
        const trackers = await db.listTrackers(user.id);
        return sendJson(res, 200, { trackers, total: trackers.length });
      }

      if (method === 'POST' && pathname === '/api/me/trackers') {
        if (!requireUser()) return;
        if (writeLimited()) return tooMany('Romba request. Oru nimisham wait pannunga.');
        const body = await jsonBody();
        const tracker = await db.createTracker(user.id, await trackerFields(body));
        return sendJson(res, 201, { tracker, message: 'Tracker save aayidhu.' });
      }

      const trackerMatch = pathname.match(/^\/api\/me\/trackers\/([^/]+)$/);
      if (trackerMatch && method === 'GET') {
        if (!requireUser()) return;
        const tracker = await db.getTracker(user.id, param(trackerMatch), { withEvents: true });
        if (!tracker) return sendJson(res, 404, { error: 'Indha tracker kedakala.' });
        return sendJson(res, 200, { tracker });
      }
      if (trackerMatch && method === 'PATCH') {
        if (!requireUser()) return;
        if (writeLimited()) return tooMany('Romba request. Oru nimisham wait pannunga.');
        const body = await jsonBody();
        const fields = await trackerFields(body, { partial: true });
        const changeKeys = Object.keys(fields).filter((k) => k !== 'event_note');
        if (changeKeys.length === 0) bad('Maathuradhu edhuvum illa.');
        const tracker = await db.updateTracker(user.id, param(trackerMatch), fields);
        if (!tracker) return sendJson(res, 404, { error: 'Indha tracker kedakala.' });
        return sendJson(res, 200, { tracker });
      }
      if (trackerMatch && method === 'DELETE') {
        if (!requireUser()) return;
        if (writeLimited()) return tooMany('Romba request. Oru nimisham wait pannunga.');
        if (!(await db.deleteTracker(user.id, param(trackerMatch)))) {
          return sendJson(res, 404, { error: 'Indha tracker kedakala.' });
        }
        return sendJson(res, 200, { ok: true });
      }

      // ================= dashboard / export =================
      if (method === 'GET' && pathname === '/api/me/dashboard') {
        if (!requireUser()) return;
        return sendJson(res, 200, { user: publicUser, ...(await db.dashboard(user.id)) });
      }

      if (method === 'GET' && pathname === '/api/me/export') {
        if (!requireUser()) return;
        const body = JSON.stringify(await db.exportUserData(user.id), null, 2);
        res.writeHead(200, {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Disposition': 'attachment; filename="sevaiready-my-data.json"',
          'Content-Length': Buffer.byteLength(body),
          'Cache-Control': 'no-store',
        });
        return res.end(body);
      }

      // ================= community reports =================
      async function reportFields(body, { partial = false } = {}) {
        const fields = {};
        const has = (key) => body[key] !== undefined;
        if (!partial || has('service_slug')) {
          fields.service_slug = stringField(body, 'service_slug',
            { required: !partial, max: 100, label: 'Service' }) || null;
          if (fields.service_slug) await requireServiceSlug(fields.service_slug);
          if (!partial && !fields.service_slug) bad('Service select pannunga.');
        }
        if (!partial || has('district')) {
          fields.district = stringField(body, 'district', { required: true, max: 60, label: 'District / oor' });
        }
        if (!partial || has('office_label')) {
          fields.office_label = stringField(body, 'office_label', { max: 120, label: 'Centre / office' }) || '';
        }
        if (!partial || has('experience_type')) {
          if (!EXPERIENCE_TYPES.includes(body.experience_type)) bad('Enna nadandhuchu-nu select pannunga.');
          fields.experience_type = body.experience_type;
        }
        if (!partial || has('days_taken')) {
          const value = body.days_taken;
          if (value === undefined || value === null || value === '') fields.days_taken = null;
          else if (!Number.isInteger(value) || value < 0 || value > 3650) {
            bad('Evlo naal aachu-nu correct number type pannunga.');
          } else fields.days_taken = value;
        }
        if (!partial || has('summary')) {
          fields.summary = stringField(body, 'summary',
            { required: true, min: 3, max: 1000, label: 'Enna nadandhuchu' });
        }
        return fields;
      }

      if (method === 'POST' && pathname === '/api/reports') {
        if (reportLimited()) return tooMany('Romba report anupiteenga. Oru nimisham wait pannunga.');
        const body = await jsonBody();
        const fields = await reportFields(body);
        // Guest or logged-in. Secrets in summary/office_label are redacted
        // in db.insertReport; report stays pending until admin approves.
        const report = await db.insertReport({
          userId: user ? user.id : null,
          serviceSlug: fields.service_slug,
          district: fields.district,
          officeLabel: fields.office_label,
          experienceType: fields.experience_type,
          daysTaken: fields.days_taken,
          summary: fields.summary,
        });
        const { reporter_name, reporter_email, ...safeReport } = report;
        return sendJson(res, 201, {
          report: safeReport,
          message: 'Report anupiyachu. Check panna apram dhaan publish aagum.',
        });
      }

      if (method === 'GET' && pathname === '/api/reports') {
        return sendJson(res, 200, await db.listReports({
          service: (query.get('service') || query.get('service_slug') || '').trim().slice(0, 100),
          district: (query.get('district') || '').trim().slice(0, 60),
          q: (query.get('q') || '').trim().slice(0, 100),
          status: 'approved',
          page: query.get('page'),
          limit: query.get('limit'),
        }));
      }

      if (method === 'GET' && pathname === '/api/me/reports') {
        if (!requireUser()) return;
        const reports = await db.listMyReports(user.id);
        return sendJson(res, 200, { reports, total: reports.length });
      }

      const myReportMatch = pathname.match(/^\/api\/me\/reports\/([^/]+)$/);
      if (myReportMatch && method === 'PATCH') {
        if (!requireUser()) return;
        if (writeLimited()) return tooMany('Romba request. Oru nimisham wait pannunga.');
        const body = await jsonBody();
        const fields = await reportFields(body, { partial: true });
        if (Object.keys(fields).length === 0) bad('Maathuradhu edhuvum illa.');
        const report = await db.updateMyReport(user.id, param(myReportMatch), fields);
        if (!report) return sendJson(res, 404, { error: 'Indha report kedakala.' });
        const { reporter_name, reporter_email, ...safeReport } = report;
        return sendJson(res, 200, {
          report: safeReport,
          message: 'Report maathiyachu. Thirumba check panna apram publish aagum.',
        });
      }
      if (myReportMatch && method === 'DELETE') {
        if (!requireUser()) return;
        if (writeLimited()) return tooMany('Romba request. Oru nimisham wait pannunga.');
        if (!(await db.deleteMyReport(user.id, param(myReportMatch)))) {
          return sendJson(res, 404, { error: 'Indha report kedakala.' });
        }
        return sendJson(res, 200, { ok: true });
      }

      // ================= feedback / corrections =================
      if (method === 'POST' && pathname === '/api/feedback') {
        if (feedbackLimited()) return tooMany('Romba feedback anupiteenga. Oru nimisham wait pannunga.');
        const body = await jsonBody();
        const kind = body.kind === undefined ? 'other' : body.kind;
        if (!FEEDBACK_KINDS.includes(kind)) bad('Enna vishayam-nu select pannunga.');
        const message = stringField(body, 'message', { required: true, min: 3, max: 1000, label: 'Message' });
        const serviceSlug = stringField(body, 'service_slug', { max: 100, label: 'Service' }) || null;
        if (serviceSlug) await requireServiceSlug(serviceSlug);
        const reportId = stringField(body, 'report_id', { max: 100, label: 'Report' }) || null;
        if (reportId && !(await db.getReportById(reportId))) bad('Indha report kedakala.');
        const contactEmail = stringField(body, 'contact_email', { max: 254, label: 'Email' }) || '';
        if (contactEmail && !EMAIL_RE.test(contactEmail)) bad('Email sariya type pannunga, illa empty-a vidunga.');
        const feedback = await db.insertFeedback({
          userId: user ? user.id : null, kind, serviceSlug, reportId, message, contactEmail,
        });
        const { user_id, contact_email, reporter_name, reporter_email, ...safeFeedback } = feedback;
        return sendJson(res, 201, {
          feedback: safeFeedback,
          message: 'Feedback anupiyachu. Nandri! Check panni sari pannuvom.',
        });
      }

      if (method === 'GET' && pathname === '/api/me/feedback') {
        if (!requireUser()) return;
        const feedback = await db.listMyFeedback(user.id);
        return sendJson(res, 200, { feedback, total: feedback.length });
      }

      // ================= admin =================
      if (method === 'GET' && pathname === '/api/admin/reports') {
        if (!requireAdmin()) return;
        const status = (query.get('status') || 'all').trim();
        if (status !== 'all' && !REPORT_STATUSES.includes(status)) bad('Status sari illa.');
        return sendJson(res, 200, await db.listReports({
          service: (query.get('service') || query.get('service_slug') || '').trim().slice(0, 100),
          district: (query.get('district') || '').trim().slice(0, 60),
          q: (query.get('q') || '').trim().slice(0, 100),
          status: status === 'all' ? '' : status,
          page: query.get('page'),
          limit: query.get('limit') || 50,
          includeUser: true,
        }));
      }

      const adminReportMatch = pathname.match(/^\/api\/admin\/reports\/([^/]+)$/);
      if (adminReportMatch && method === 'PATCH') {
        if (!requireAdmin()) return;
        if (writeLimited()) return tooMany('Romba request. Oru nimisham wait pannunga.');
        const body = await jsonBody();
        if (!REPORT_STATUSES.includes(body.status)) bad('Status pending, approved, illa rejected irukkanum.');
        const report = await db.setReportStatus(param(adminReportMatch), body.status);
        if (!report) return sendJson(res, 404, { error: 'Indha report kedakala.' });
        return sendJson(res, 200, { report });
      }
      if (adminReportMatch && method === 'DELETE') {
        if (!requireAdmin()) return;
        if (writeLimited()) return tooMany('Romba request. Oru nimisham wait pannunga.');
        if (!(await db.deleteReport(param(adminReportMatch)))) {
          return sendJson(res, 404, { error: 'Indha report kedakala.' });
        }
        return sendJson(res, 200, { ok: true });
      }

      if (method === 'GET' && pathname === '/api/admin/services') {
        if (!requireAdmin()) return;
        const services = await db.listServices({
          q: (query.get('q') || '').trim().slice(0, 100),
          category: (query.get('category') || '').trim().slice(0, 60),
          includeInactive: true,
        });
        return sendJson(res, 200, { services, total: services.length });
      }

      const adminServiceMatch = pathname.match(/^\/api\/admin\/services\/([^/]+)$/);
      if (adminServiceMatch && method === 'PATCH') {
        if (!requireAdmin()) return;
        if (writeLimited()) return tooMany('Romba request. Oru nimisham wait pannunga.');
        const slug = param(adminServiceMatch);
        const current = await db.getServiceBySlug(slug, { includeInactive: true });
        if (!current) return sendJson(res, 404, { error: 'Indha service kedakala.' });
        const body = await jsonBody();
        const fields = {};
        if (body.fee_text !== undefined) {
          fields.fee_text = stringField(body, 'fee_text', { max: 120, label: 'Official charge' }) || '';
        }
        if (body.fee_source_url !== undefined) {
          fields.fee_source_url = urlField(body, 'fee_source_url', 'Charge source') || '';
        }
        if (body.days_text !== undefined) {
          fields.days_text = stringField(body, 'days_text', { max: 120, label: 'Evlo naal' }) || '';
        }
        if (body.official_url !== undefined) {
          fields.official_url = urlField(body, 'official_url', 'Official site') || '';
        }
        if (body.last_verified_at !== undefined) {
          fields.last_verified_at = dateField(body, 'last_verified_at', 'Checked') || '';
        }
        if (body.is_active !== undefined) {
          if (typeof body.is_active === 'boolean') fields.is_active = body.is_active;
          else if (body.is_active === 0 || body.is_active === 1) fields.is_active = body.is_active === 1;
          else bad('is_active true/false irukkanum.');
        }
        if (Object.keys(fields).length === 0) bad('Maathuradhu edhuvum illa.');
        // A charge change must carry its source in the same request —
        // never present an unsourced charge as official.
        if (fields.fee_text !== undefined && fields.fee_text !== current.fee_text && !fields.fee_source_url) {
          bad('Charge maathina, charge source link-um kandippa venum.');
        }
        const service = await db.updateServiceAdmin(slug, fields);
        return sendJson(res, 200, { service });
      }

      if (method === 'GET' && pathname === '/api/admin/feedback') {
        if (!requireAdmin()) return;
        const status = (query.get('status') || 'all').trim();
        if (status !== 'all' && !FEEDBACK_STATUSES.includes(status)) bad('Status sari illa.');
        return sendJson(res, 200, await db.listFeedback({
          status: status === 'all' ? '' : status,
          page: query.get('page'), limit: query.get('limit') || 50,
        }));
      }

      const adminFeedbackMatch = pathname.match(/^\/api\/admin\/feedback\/([^/]+)$/);
      if (adminFeedbackMatch && method === 'PATCH') {
        if (!requireAdmin()) return;
        if (writeLimited()) return tooMany('Romba request. Oru nimisham wait pannunga.');
        const body = await jsonBody();
        if (!FEEDBACK_STATUSES.includes(body.status)) bad('Status new, read, illa resolved irukkanum.');
        const feedback = await db.setFeedbackStatus(param(adminFeedbackMatch), body.status);
        if (!feedback) return sendJson(res, 404, { error: 'Indha feedback kedakala.' });
        return sendJson(res, 200, { feedback });
      }
      if (adminFeedbackMatch && method === 'DELETE') {
        if (!requireAdmin()) return;
        if (writeLimited()) return tooMany('Romba request. Oru nimisham wait pannunga.');
        if (!(await db.deleteFeedback(param(adminFeedbackMatch)))) {
          return sendJson(res, 404, { error: 'Indha feedback kedakala.' });
        }
        return sendJson(res, 200, { ok: true });
      }

      if (method === 'GET' && pathname === '/api/admin/users') {
        if (!requireAdmin()) return;
        const users = await db.listUsers();
        return sendJson(res, 200, { users, total: users.length });
      }

      if (method === 'GET' && pathname === '/api/admin/stats') {
        if (!requireAdmin()) return;
        return sendJson(res, 200, await db.adminStats());
      }

      return sendJson(res, 404, { error: 'Indha page illa.' });
    } catch (err) {
      const status = err.status || 500;
      if (status === 500) console.error('Server error:', err.message);
      if (!res.headersSent) {
        sendJson(res, status, { error: status === 500 ? 'Server-la problem. Konjam wait panni try pannunga.' : err.message });
      } else {
        res.end();
      }
    }
  });

  server.on('close', () => {
    if (options.closeDbOnClose === false) return;
    Promise.resolve(db.close()).catch(() => { /* already closed */ });
  });
  server.dbMode = db.mode;
  return server;
}

if (require.main === module) {
  try { process.loadEnvFile(path.join(__dirname, '.env')); } catch { /* no .env file; defaults apply */ }
  const port = Number(process.env.PORT) || 4174;
  const host = process.env.HOST || '127.0.0.1';
  (async () => {
    let server;
    try {
      server = await createServer({});
    } catch (err) {
      // Never print the connection string or password. Code only.
      const code = /^[A-Za-z0-9_]+$/.test(err.code || '') ? ` (${err.code})` : '';
      console.error(`SevaiReady start aagala${code}: database connection check pannunga.`);
      console.error('DATABASE_URL set panni irundha, Neon pooled connection string correct-a,');
      console.error('host env-la paste panniyacha nu check pannunga. Local run-na DATABASE_URL remove pannunga.');
      process.exit(1);
    }
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`Port ${port} already use-la irukku. Vera port use pannunga, e.g. PORT=4175 node server.js`);
        process.exit(1);
      }
      throw err;
    });
    const shutdown = () => server.close(() => process.exit(0));
    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
    server.listen(port, host, () => {
      console.log(`SevaiReady running at http://${host}:${port} (database: ${server.dbMode})`);
    });
  })();
}

module.exports = { createServer };
