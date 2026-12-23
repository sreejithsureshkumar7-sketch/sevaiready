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
const SECRET_WARNING = 'Do not type an Aadhaar / PAN / OTP number here. Remove that number and save again.';

// Errors carry a stable code; the frontend shows the message in the
// selected language (English | Tamil). The English message here is the
// API fallback for non-browser clients.
function httpError(status, message, code) {
  return Object.assign(new Error(message), { status, code: code || 'validation' });
}
function bad(message, code) { throw httpError(400, message, code); }
function sendError(res, status, code, message) {
  return sendJson(res, status, { error: message, code });
}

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
      if (tooLarge) return reject(httpError(413, 'The request is too large. Please send a smaller one.', 'too_large'));
      const text = Buffer.concat(chunks).toString('utf8').trim();
      if (!text) return resolve({});
      try {
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return reject(httpError(400, 'The request must be a JSON object.', 'bad_json'));
        }
        resolve(parsed);
      } catch {
        reject(httpError(400, 'The JSON is not valid. Please try again.', 'bad_json'));
      }
    });
    req.on('error', reject);
  });
}

// ---------- validation helpers ----------
function normalizeLang(value) {
  if (value === 'ta' || value === 'tamil') return 'ta';
  if (value === 'en' || value === 'english') return 'en';
  // Legacy preference from before the English/Tamil-only update:
  // those users were reading Roman script, so migrate to English.
  if (value === 'tanglish' || value === 'ta-Latn') return 'en';
  return null;
}

function validPassword(password) {
  return typeof password === 'string' && password.length >= 8 && password.length <= 128 && /\d/.test(password);
}

function stringField(body, key, { required = false, min = 0, max = 500, label = key } = {}) {
  const value = body[key];
  if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
    if (required) bad(`${label} is required.`);
    return value === undefined ? undefined : null;
  }
  if (typeof value !== 'string') bad(`${label} must be text.`);
  const trimmed = value.trim();
  if (trimmed.length < min) bad(`${label} is too short.`);
  if (trimmed.length > max) bad(`${label} is too long (maximum ${max} characters).`);
  return trimmed;
}

function dateField(body, key, label) {
  const value = body[key];
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    bad(`${label} date is not valid (YYYY-MM-DD).`);
  }
  const [y, m, d] = value.trim().split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    bad(`${label} date is not valid.`);
  }
  return value.trim();
}

function urlField(body, key, label) {
  const value = stringField(body, key, { max: 500, label });
  if (value === undefined || value === null) return value;
  let parsed;
  try { parsed = new URL(value); } catch { bad(`${label} link is not valid.`); }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') bad(`${label} link is not valid.`);
  return value;
}

function validateChecklistItems(items) {
  if (!Array.isArray(items)) bad('Checklist items must be a list.');
  if (items.length > 50) bad('A checklist can have at most 50 documents.');
  return items.map((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) bad('A checklist item is not valid.');
    if (typeof item.label !== 'string' || item.label.trim() === '' || item.label.trim().length > 200) {
      bad('Every document needs a name (maximum 200 characters).');
    }
    if (item.mandatory !== undefined && typeof item.mandatory !== 'boolean') bad('mandatory must be true or false.');
    if (item.done !== undefined && typeof item.done !== 'boolean') bad('done must be true or false.');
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
      console.error('ADMIN_EMAIL is not valid; admin account was not created.');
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
    if (!(await db.serviceExists(slug))) bad('This service was not found. Please select from the service list.', 'not_found_service');
  }

  const server = http.createServer(async (req, res) => {
    setSecurityHeaders(req, res);
    let url;
    try {
      url = new URL(req.url, 'http://127.0.0.1');
    } catch {
      return sendError(res, 400, 'bad_link', 'The link is not valid.');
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
          return sendError(res, 404, 'not_found_page', 'This page does not exist.');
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

      if (!pathname.startsWith('/api/')) return sendError(res, 404, 'not_found_page', 'This page does not exist.');

      // CSRF guard: mutating requests with an Origin must come from this host.
      if (method !== 'GET' && req.headers.origin) {
        let originHost = null;
        try { originHost = new URL(req.headers.origin).host; } catch { /* blocked below */ }
        if (originHost !== req.headers.host) {
          return sendError(res, 403, 'cross_origin', 'Requests from another website are blocked.');
        }
      }

      const user = await currentUser(req);
      const publicUser = user ? (({ sessionId, ...rest }) => rest)(user) : null;
      const requireUser = () => {
        if (!user) { sendError(res, 401, 'login_required', 'Please log in first.'); return false; }
        return true;
      };
      const requireAdmin = () => {
        if (!user) { sendError(res, 401, 'login_required', 'Please log in first.'); return false; }
        if (user.role !== 'admin') { sendError(res, 403, 'admin_only', 'Only an admin can do this.'); return false; }
        return true;
      };

      async function jsonBody() {
        if (!String(req.headers['content-type'] || '').toLowerCase().includes('application/json')) {
          throw httpError(415, 'Content-Type must be application/json.', 'bad_content_type');
        }
        return readJsonBody(req);
      }
      const writeLimited = () => rateLimited(req, 'write', 300);
      const authLimited = () => rateLimited(req, 'auth', 60);
      const reportLimited = () => rateLimited(req, 'report', 60);
      const feedbackLimited = () => rateLimited(req, 'feedback', 30);
      const tooMany = () => sendJson(res, 429,
        { error: 'Too many tries. Please wait one minute.', code: 'rate_limited' },
        { 'Retry-After': '60' });

      // ================= public: health / catalog / stats =================
      if (method === 'GET' && pathname === '/api/health') {
        return sendJson(res, 200, {
          ok: true, app: 'SevaiReady', version: '1.3.0', dbMode: db.mode, schemaVersion: db.schemaVersion,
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
        if (!service) return sendError(res, 404, 'not_found_service', 'This service was not found.');
        return sendJson(res, 200, { service });
      }

      if (method === 'GET' && pathname === '/api/stats') {
        return sendJson(res, 200, await db.publicStats());
      }

      // ================= auth =================
      if (method === 'POST' && pathname === '/api/auth/register') {
        if (authLimited()) return tooMany();
        const body = await jsonBody();
        const name = stringField(body, 'name', { required: true, min: 2, max: 60, label: 'Name' });
        const email = stringField(body, 'email', { required: true, max: 254, label: 'Email' });
        if (!EMAIL_RE.test(email)) bad('Please type a correct email.', 'email_invalid');
        if (!validPassword(body.password)) {
          bad('Password needs at least 8 characters and one number.', 'password_weak');
        }
        let langPref = 'en';
        const rawLang = body.lang_pref !== undefined ? body.lang_pref : body.langPref;
        if (rawLang !== undefined) {
          langPref = normalizeLang(rawLang);
          if (!langPref) bad('Please choose a language: English or Tamil.', 'language_invalid');
        }
        if (await db.getUserByEmail(email)) {
          return sendError(res, 409, 'email_taken', 'This email is already registered. Please log in.');
        }
        let created;
        try {
          created = await db.createUser({ name, email, passwordHash: auth.hashPassword(body.password), langPref });
        } catch (err) {
          if (err.code === '23505' || /UNIQUE/i.test(String(err.message))) {
            return sendError(res, 409, 'email_taken', 'This email is already registered. Please log in.');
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
          bad('Please type your password.', 'password_required');
        }
        const row = await db.getUserByEmail(email);
        if (!row || !auth.verifyPassword(body.password, row.password_hash)) {
          return sendError(res, 401, 'bad_credentials', 'Email or password is wrong. Please check and try again.');
        }
        return sendJson(res, 200, { user: await db.getUserById(row.id) }, await startSession(row.id));
      }

      if (method === 'POST' && pathname === '/api/auth/logout') {
        const token = auth.parseCookies(req)[auth.COOKIE_NAME];
        if (token) await db.deleteSession(auth.hashToken(token));
        return sendJson(res, 200, { ok: true }, { 'Set-Cookie': auth.clearSessionCookie(cookieSecure) });
      }

      if (method === 'GET' && pathname === '/api/auth/me') {
        if (!user) return sendError(res, 401, 'login_required', 'Please log in first.');
        return sendJson(res, 200, { user: publicUser });
      }

      if (method === 'PATCH' && pathname === '/api/auth/me') {
        if (!requireUser()) return;
        if (writeLimited()) return tooMany();
        const body = await jsonBody();
        const fields = {};
        if (body.name !== undefined) {
          fields.name = stringField(body, 'name', { required: true, min: 2, max: 60, label: 'Name' });
        }
        const rawLang = body.lang_pref !== undefined ? body.lang_pref : body.langPref;
        if (rawLang !== undefined) {
          fields.langPref = normalizeLang(rawLang);
          if (!fields.langPref) bad('Please choose a language: English or Tamil.', 'language_invalid');
        }
        if (Object.keys(fields).length === 0) bad('There is nothing to change.', 'nothing_to_change');
        return sendJson(res, 200, { user: await db.updateUserProfile(user.id, fields) });
      }

      if (method === 'POST' && pathname === '/api/auth/change-password') {
        if (!requireUser()) return;
        if (authLimited()) return tooMany();
        const body = await jsonBody();
        const currentPassword = body.current_password !== undefined ? body.current_password : body.currentPassword;
        const newPassword = body.new_password !== undefined ? body.new_password : body.newPassword;
        if (typeof currentPassword !== 'string' || currentPassword === '') bad('Please type your current password.', 'password_required');
        if (!validPassword(newPassword)) bad('The new password needs at least 8 characters and one number.', 'password_weak');
        const row = await db.getUserByEmail(user.email);
        if (!auth.verifyPassword(currentPassword, row.password_hash)) {
          return sendError(res, 401, 'wrong_password', 'The current password is wrong.');
        }
        await db.updatePassword(user.id, auth.hashPassword(newPassword));
        const token = auth.parseCookies(req)[auth.COOKIE_NAME];
        await db.deleteOtherSessions(user.id, auth.hashToken(token));
        return sendJson(res, 200, { ok: true, message: 'Password changed. Other devices have been logged out.' });
      }

      if (method === 'DELETE' && pathname === '/api/auth/me') {
        if (!requireUser()) return;
        if (authLimited()) return tooMany();
        const body = await jsonBody();
        const row = await db.getUserByEmail(user.email);
        if (typeof body.password !== 'string' || !auth.verifyPassword(body.password, row.password_hash)) {
          return sendError(res, 401, 'wrong_password', 'The password is wrong. The account was not deleted.');
        }
        await db.deleteUser(user.id);
        return sendJson(res, 200,
          { ok: true, message: 'Account deleted.' },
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
        if (writeLimited()) return tooMany();
        const body = await jsonBody();
        const serviceSlug = stringField(body, 'service_slug', { max: 100, label: 'Service' }) || null;
        let title = stringField(body, 'title_snapshot', { max: 160, label: 'Checklist name' });
        if (serviceSlug) {
          await requireServiceSlug(serviceSlug);
          if (!title) {
            const svc = await db.getServiceBySlug(serviceSlug, { includeInactive: true });
            title = svc.title_en || svc.title_ta || serviceSlug;
          }
        }
        if (!title) bad('Please select a service or type a checklist name.');
        if (body.items === undefined) bad('Checklist documents are required.');
        const items = validateChecklistItems(body.items);
        const checklist = await db.createChecklist(user.id, { serviceSlug, titleSnapshot: title, items });
        return sendJson(res, 201, { checklist, message: 'Saved! It is in My Page.' });
      }

      const checklistMatch = pathname.match(/^\/api\/me\/checklists\/([^/]+)$/);
      if (checklistMatch && method === 'GET') {
        if (!requireUser()) return;
        const checklist = await db.getChecklist(user.id, param(checklistMatch));
        if (!checklist) return sendError(res, 404, 'not_found_checklist', 'This checklist was not found.');
        return sendJson(res, 200, { checklist });
      }
      if (checklistMatch && method === 'PATCH') {
        if (!requireUser()) return;
        if (writeLimited()) return tooMany();
        const body = await jsonBody();
        const fields = {};
        if (body.service_slug !== undefined) {
          fields.serviceSlug = stringField(body, 'service_slug', { max: 100, label: 'Service' }) || null;
          if (fields.serviceSlug) await requireServiceSlug(fields.serviceSlug);
        }
        if (body.title_snapshot !== undefined) {
          fields.titleSnapshot = stringField(body, 'title_snapshot',
            { required: true, max: 160, label: 'Checklist name' });
        }
        if (body.items !== undefined) fields.items = validateChecklistItems(body.items);
        if (Object.keys(fields).length === 0) bad('There is nothing to change.', 'nothing_to_change');
        const checklist = await db.updateChecklist(user.id, param(checklistMatch), fields);
        if (!checklist) return sendError(res, 404, 'not_found_checklist', 'This checklist was not found.');
        return sendJson(res, 200, { checklist });
      }
      if (checklistMatch && method === 'DELETE') {
        if (!requireUser()) return;
        if (writeLimited()) return tooMany();
        if (!(await db.deleteChecklist(user.id, param(checklistMatch)))) {
          return sendError(res, 404, 'not_found_checklist', 'This checklist was not found.');
        }
        return sendJson(res, 200, { ok: true });
      }

      // ================= my trackers =================
      async function trackerFields(body, { partial = false } = {}) {
        const fields = {};
        const has = (key) => body[key] !== undefined;
        if (!partial || has('kind')) {
          const kind = has('kind') ? body.kind : 'application';
          if (!TRACKER_KINDS.includes(kind)) bad('Kind must be application or complaint.');
          fields.kind = kind;
        }
        if (!partial || has('title')) {
          fields.title = stringField(body, 'title', { required: true, min: 2, max: 120, label: 'Tracker name' });
        }
        if (has('service_slug')) {
          fields.service_slug = stringField(body, 'service_slug', { max: 100, label: 'Service' }) || null;
          if (fields.service_slug) await requireServiceSlug(fields.service_slug);
        } else if (!partial) fields.service_slug = null;
        if (!partial || has('office_name')) {
          fields.office_name = stringField(body, 'office_name', { max: 80, label: 'Office / centre name' }) || '';
        }
        if (!partial || has('district')) {
          fields.district = stringField(body, 'district', { max: 60, label: 'District' }) || '';
        }
        if (!partial || has('reference_no')) {
          fields.reference_no = stringField(body, 'reference_no', { max: 60, label: 'Receipt / reference number' }) || '';
        }
        if (!partial || has('applied_on')) fields.applied_on = dateField(body, 'applied_on', 'Applied') || null;
        if (!partial || has('followup_on')) fields.followup_on = dateField(body, 'followup_on', 'Follow-up') || null;
        if (!partial || has('status')) {
          const status = has('status') ? body.status : 'applied';
          if (!TRACKER_STATUSES.includes(status)) bad('The status is not valid.');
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
          if (fields[key] && containsSecret(fields[key])) bad(SECRET_WARNING, 'secret_warning');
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
        if (writeLimited()) return tooMany();
        const body = await jsonBody();
        const tracker = await db.createTracker(user.id, await trackerFields(body));
        return sendJson(res, 201, { tracker, message: 'Tracker saved.' });
      }

      const trackerMatch = pathname.match(/^\/api\/me\/trackers\/([^/]+)$/);
      if (trackerMatch && method === 'GET') {
        if (!requireUser()) return;
        const tracker = await db.getTracker(user.id, param(trackerMatch), { withEvents: true });
        if (!tracker) return sendError(res, 404, 'not_found_tracker', 'This tracker was not found.');
        return sendJson(res, 200, { tracker });
      }
      if (trackerMatch && method === 'PATCH') {
        if (!requireUser()) return;
        if (writeLimited()) return tooMany();
        const body = await jsonBody();
        const fields = await trackerFields(body, { partial: true });
        const changeKeys = Object.keys(fields).filter((k) => k !== 'event_note');
        if (changeKeys.length === 0) bad('There is nothing to change.', 'nothing_to_change');
        const tracker = await db.updateTracker(user.id, param(trackerMatch), fields);
        if (!tracker) return sendError(res, 404, 'not_found_tracker', 'This tracker was not found.');
        return sendJson(res, 200, { tracker });
      }
      if (trackerMatch && method === 'DELETE') {
        if (!requireUser()) return;
        if (writeLimited()) return tooMany();
        if (!(await db.deleteTracker(user.id, param(trackerMatch)))) {
          return sendError(res, 404, 'not_found_tracker', 'This tracker was not found.');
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
          if (!partial && !fields.service_slug) bad('Please select a service.');
        }
        if (!partial || has('district')) {
          fields.district = stringField(body, 'district', { required: true, max: 60, label: 'District / town' });
        }
        if (!partial || has('office_label')) {
          fields.office_label = stringField(body, 'office_label', { max: 120, label: 'Centre / office' }) || '';
        }
        if (!partial || has('experience_type')) {
          if (!EXPERIENCE_TYPES.includes(body.experience_type)) bad('Please select what happened.');
          fields.experience_type = body.experience_type;
        }
        if (!partial || has('days_taken')) {
          const value = body.days_taken;
          if (value === undefined || value === null || value === '') fields.days_taken = null;
          else if (!Number.isInteger(value) || value < 0 || value > 3650) {
            bad('Please type a correct number of days.');
          } else fields.days_taken = value;
        }
        if (!partial || has('summary')) {
          fields.summary = stringField(body, 'summary',
            { required: true, min: 3, max: 1000, label: 'What happened' });
        }
        return fields;
      }

      if (method === 'POST' && pathname === '/api/reports') {
        if (reportLimited()) return tooMany();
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
          message: 'Report sent. It will be published after checking.',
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
        if (writeLimited()) return tooMany();
        const body = await jsonBody();
        const fields = await reportFields(body, { partial: true });
        if (Object.keys(fields).length === 0) bad('There is nothing to change.', 'nothing_to_change');
        const report = await db.updateMyReport(user.id, param(myReportMatch), fields);
        if (!report) return sendError(res, 404, 'not_found_report', 'This report was not found.');
        const { reporter_name, reporter_email, ...safeReport } = report;
        return sendJson(res, 200, {
          report: safeReport,
          message: 'Report updated. It will be published after checking again.',
        });
      }
      if (myReportMatch && method === 'DELETE') {
        if (!requireUser()) return;
        if (writeLimited()) return tooMany();
        if (!(await db.deleteMyReport(user.id, param(myReportMatch)))) {
          return sendError(res, 404, 'not_found_report', 'This report was not found.');
        }
        return sendJson(res, 200, { ok: true });
      }

      // ================= feedback / corrections =================
      if (method === 'POST' && pathname === '/api/feedback') {
        if (feedbackLimited()) return tooMany();
        const body = await jsonBody();
        const kind = body.kind === undefined ? 'other' : body.kind;
        if (!FEEDBACK_KINDS.includes(kind)) bad('Please select what this is about.');
        const message = stringField(body, 'message', { required: true, min: 3, max: 1000, label: 'Message' });
        const serviceSlug = stringField(body, 'service_slug', { max: 100, label: 'Service' }) || null;
        if (serviceSlug) await requireServiceSlug(serviceSlug);
        const reportId = stringField(body, 'report_id', { max: 100, label: 'Report' }) || null;
        if (reportId && !(await db.getReportById(reportId))) bad('This report was not found.', 'not_found_report');
        const contactEmail = stringField(body, 'contact_email', { max: 254, label: 'Email' }) || '';
        if (contactEmail && !EMAIL_RE.test(contactEmail)) bad('Please type a correct email, or leave it empty.', 'email_invalid');
        const feedback = await db.insertFeedback({
          userId: user ? user.id : null, kind, serviceSlug, reportId, message, contactEmail,
        });
        const { user_id, contact_email, reporter_name, reporter_email, ...safeFeedback } = feedback;
        return sendJson(res, 201, {
          feedback: safeFeedback,
          message: 'Feedback sent. Thank you! We will check and fix it.',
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
        if (status !== 'all' && !REPORT_STATUSES.includes(status)) bad('The status is not valid.');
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
        if (writeLimited()) return tooMany();
        const body = await jsonBody();
        if (!REPORT_STATUSES.includes(body.status)) bad('Status must be pending, approved or rejected.');
        const report = await db.setReportStatus(param(adminReportMatch), body.status);
        if (!report) return sendError(res, 404, 'not_found_report', 'This report was not found.');
        return sendJson(res, 200, { report });
      }
      if (adminReportMatch && method === 'DELETE') {
        if (!requireAdmin()) return;
        if (writeLimited()) return tooMany();
        if (!(await db.deleteReport(param(adminReportMatch)))) {
          return sendError(res, 404, 'not_found_report', 'This report was not found.');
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
        if (writeLimited()) return tooMany();
        const slug = param(adminServiceMatch);
        const current = await db.getServiceBySlug(slug, { includeInactive: true });
        if (!current) return sendError(res, 404, 'not_found_service', 'This service was not found.');
        const body = await jsonBody();
        const fields = {};
        if (body.fee_text !== undefined) {
          fields.fee_text = stringField(body, 'fee_text', { max: 500, label: 'Official charge (English)' }) || '';
        }
        if (body.fee_text_en !== undefined) {
          fields.fee_text_en = stringField(body, 'fee_text_en', { max: 500, label: 'Official charge (English)' }) || '';
        }
        if (body.fee_text_ta !== undefined) {
          fields.fee_text_ta = stringField(body, 'fee_text_ta', { max: 500, label: 'Official charge (Tamil)' }) || '';
        }
        if (body.fee_source_url !== undefined) {
          fields.fee_source_url = urlField(body, 'fee_source_url', 'Charge source') || '';
        }
        if (body.days_text !== undefined) {
          fields.days_text = stringField(body, 'days_text', { max: 500, label: 'How many days (English)' }) || '';
        }
        if (body.days_text_en !== undefined) {
          fields.days_text_en = stringField(body, 'days_text_en', { max: 500, label: 'How many days (English)' }) || '';
        }
        if (body.days_text_ta !== undefined) {
          fields.days_text_ta = stringField(body, 'days_text_ta', { max: 500, label: 'How many days (Tamil)' }) || '';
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
          else bad('is_active must be true or false.');
        }
        if (Object.keys(fields).length === 0) bad('There is nothing to change.', 'nothing_to_change');
        // A charge change must carry its source in the same request —
        // never present an unsourced charge as official.
        const feeChanged =
          (fields.fee_text !== undefined && fields.fee_text !== current.fee_text_en) ||
          (fields.fee_text_en !== undefined && fields.fee_text_en !== current.fee_text_en) ||
          (fields.fee_text_ta !== undefined && fields.fee_text_ta !== current.fee_text_ta);
        if (feeChanged && !fields.fee_source_url) {
          bad('If you change the charge, the charge source link is required.', 'fee_source_required');
        }
        const service = await db.updateServiceAdmin(slug, fields);
        return sendJson(res, 200, { service });
      }

      if (method === 'GET' && pathname === '/api/admin/feedback') {
        if (!requireAdmin()) return;
        const status = (query.get('status') || 'all').trim();
        if (status !== 'all' && !FEEDBACK_STATUSES.includes(status)) bad('The status is not valid.');
        return sendJson(res, 200, await db.listFeedback({
          status: status === 'all' ? '' : status,
          page: query.get('page'), limit: query.get('limit') || 50,
        }));
      }

      const adminFeedbackMatch = pathname.match(/^\/api\/admin\/feedback\/([^/]+)$/);
      if (adminFeedbackMatch && method === 'PATCH') {
        if (!requireAdmin()) return;
        if (writeLimited()) return tooMany();
        const body = await jsonBody();
        if (!FEEDBACK_STATUSES.includes(body.status)) bad('Status must be new, read or resolved.');
        const feedback = await db.setFeedbackStatus(param(adminFeedbackMatch), body.status);
        if (!feedback) return sendError(res, 404, 'not_found_feedback', 'This feedback was not found.');
        return sendJson(res, 200, { feedback });
      }
      if (adminFeedbackMatch && method === 'DELETE') {
        if (!requireAdmin()) return;
        if (writeLimited()) return tooMany();
        if (!(await db.deleteFeedback(param(adminFeedbackMatch)))) {
          return sendError(res, 404, 'not_found_feedback', 'This feedback was not found.');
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

      return sendError(res, 404, 'not_found_page', 'This page does not exist.');
    } catch (err) {
      const status = err.status || 500;
      if (status === 500) console.error('Server error:', err.message);
      if (!res.headersSent) {
        sendJson(res, status, {
          error: status === 500 ? 'There is a server problem. Please wait a little and try again.' : err.message,
          code: status === 500 ? 'server_error' : (err.code || 'validation'),
        });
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
      console.error(`SevaiReady could not start${code}: please check the database connection.`);
      console.error('If DATABASE_URL is set, check the Neon pooled connection string is correct');
      console.error('and pasted into the host environment. For a local run, remove DATABASE_URL.');
      process.exit(1);
    }
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`Port ${port} is already in use. Use another port, e.g. PORT=4175 node server.js`);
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
