'use strict';

// Testing Team — SevaiReady by CodeQor.
// node:test + built-in fetch, ephemeral port, in-memory DB via
// createServer options, random test passwords, admin via options.
// No real personal data anywhere: every name/email/number below is fake
// test data (example domains, invented digit patterns for redaction).

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { createServer } = require('../server');

const ROOT = path.join(__dirname, '..');
const randPw = () => `Pw${crypto.randomBytes(9).toString('hex')}7`;
const ADMIN_EMAIL = 'admin@test.example';
const ADMIN_PASSWORD = randPw();

let server;
let base;

// Shared actors, filled in as the sequential flow tests run.
const A = { email: 'user-a@test.example', password: randPw(), cookie: null, id: null };
const B = { email: 'user-b@test.example', password: randPw(), cookie: null, id: null };
let adminCookie = null;
let checklistId = null;
let trackerId = null;
let reportId = null;

async function startServer(options) {
  const srv = await createServer(options);
  await new Promise((resolve) => srv.listen(0, '127.0.0.1', resolve));
  return { srv, url: `http://127.0.0.1:${srv.address().port}` };
}

async function stopServer(srv) {
  if (srv.closeAllConnections) srv.closeAllConnections();
  await new Promise((resolve) => srv.close(resolve));
}

async function req(method, urlPath, { cookie, body, headers = {}, rawBody, contentType } = {}, origin = base) {
  const init = { method, headers: { ...headers } };
  if (cookie) init.headers.cookie = cookie;
  if (rawBody !== undefined) {
    init.body = rawBody;
    if (contentType) init.headers['content-type'] = contentType;
  } else if (body !== undefined) {
    init.body = JSON.stringify(body);
    init.headers['content-type'] = contentType || 'application/json';
  }
  const res = await fetch(origin + urlPath, init);
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* static files */ }
  const setCookie = res.headers.get('set-cookie');
  return {
    status: res.status,
    headers: res.headers,
    text,
    json,
    cookie: setCookie ? setCookie.split(';')[0] : null,
    setCookie,
  };
}

const get = (p, opts) => req('GET', p, opts);
const post = (p, body, opts = {}) => req('POST', p, { ...opts, body });
const patch = (p, body, opts = {}) => req('PATCH', p, { ...opts, body });
const del = (p, opts = {}) => req('DELETE', p, opts);

async function login(email, password) {
  const r = await post('/api/auth/login', { email, password });
  assert.equal(r.status, 200, `login ${email}`);
  assert.ok(r.cookie, 'session cookie set');
  return r;
}

test.before(async () => {
  const started = await startServer({
    dbPath: ':memory:',
    seedSampleData: false,
    adminEmail: ADMIN_EMAIL,
    adminPassword: ADMIN_PASSWORD,
  });
  server = started.srv;
  base = started.url;
});

test.after(async () => {
  await stopServer(server);
});

// ---------- health, security headers, static allowlist ----------

test('health endpoint and security headers', async () => {
  const r = await get('/api/health');
  assert.equal(r.status, 200);
  assert.equal(r.json.ok, true);
  assert.equal(r.json.app, 'SevaiReady');
  assert.equal(typeof r.json.schemaVersion, 'number');
  const csp = r.headers.get('content-security-policy') || '';
  assert.match(csp, /default-src 'self'/);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(r.headers.get('x-frame-options'), 'DENY');
  assert.equal(r.headers.get('referrer-policy'), 'no-referrer');
  assert.match(r.headers.get('content-type'), /application\/json/);
});

test('static allowlist serves only /, /index.html, /app.js, /styles.css', async () => {
  const home = await get('/');
  assert.equal(home.status, 200);
  assert.match(home.headers.get('content-type'), /text\/html/);
  assert.match(home.text, /SevaiReady by CodeQor/);
  assert.match(home.text, /skip-link/);
  assert.match(home.text, /id="main"/);
  assert.match(home.text, /id="bottom-nav"/);

  const js = await get('/app.js');
  assert.equal(js.status, 200);
  assert.match(js.headers.get('content-type'), /javascript/);
  const css = await get('/styles.css');
  assert.equal(css.status, 200);
  assert.match(css.headers.get('content-type'), /text\/css/);
  assert.equal((await get('/index.html')).status, 200);

  // Everything else is 404, including traversal attempts.
  for (const p of ['/server.js', '/lib/db.js', '/lib/catalog.js', '/package.json',
    '/.env', '/data/app.db', '/../server.js', '/%2e%2e/server.js',
    '/public/app.js', '/test/api.test.js', '/DESIGN.md', '/no-such-page']) {
    const r = await get(p);
    assert.equal(r.status, 404, `${p} must not be served`);
    assert.ok(!r.text.includes('createServer'), `${p} must not leak source`);
  }
});

// ---------- catalog seed, search, categories, detail, stats ----------

test('catalog seed: 18 services, 5 categories, every fee sourced', async () => {
  const r = await get('/api/services');
  assert.equal(r.status, 200);
  assert.equal(r.json.total, 18);
  assert.equal(r.json.services.length, 18);
  const slugs = new Set(r.json.services.map((s) => s.slug));
  assert.equal(slugs.size, 18, 'slugs unique');
  for (const s of r.json.services) {
    assert.ok(s.title_ta && s.title_en && !('title_tanglish' in s), `${s.slug} has English+Tamil titles only`);
    assert.ok(s.fee_text_en && s.fee_text_ta && s.days_text_en && s.days_text_ta, `${s.slug} fee/days in English+Tamil`);
    assert.ok(s.fee_text, `${s.slug} fee_text present (never blank)`);
    assert.match(s.fee_source_url, /^https:\/\//, `${s.slug} fee_source_url is an https source`);
    assert.match(s.official_url, /^https:\/\//, `${s.slug} official_url present`);
    assert.match(s.last_verified_at, /^\d{4}-\d{2}-\d{2}$/, `${s.slug} last_verified_at date`);
    assert.ok(s.document_count > 0, `${s.slug} document_count > 0`);
    assert.equal(s.is_active, true);
  }

  const cats = await get('/api/categories');
  assert.equal(cats.status, 200);
  assert.equal(cats.json.categories.length, 5);
  const counts = Object.fromEntries(cats.json.categories.map((c) => [c.slug, c.service_count]));
  assert.deepEqual(counts, {
    certificates: 4, 'id-ration': 8, 'licence-vehicle': 3, 'land-home': 1, 'complaints-help': 2,
  });
  assert.equal(Object.values(counts).reduce((a, b) => a + b, 0), 18);
  for (const c of cats.json.categories) {
    assert.ok(c.label_ta && c.label_en && !('label_tanglish' in c), `${c.slug} English+Tamil labels only`);
  }
});

test('search works in English and Tamil (transliterated hidden keywords still match)', async () => {
  const cases = [
    ['varumaanam', 'income-certificate'],       // hidden transliterated keyword, never displayed
    ['varumanam', 'income-certificate'],
    ['வருமானம்', 'income-certificate'],          // Tamil script
    ['income certificate', 'income-certificate'], // English
    ['saathi', 'community-certificate'],
    ['சாதி', 'community-certificate'],
    ['ration', 'smart-ration-card-new'],
    ['ரேஷன்', 'smart-ration-card-new'],
    ['patta', 'patta-chitta-view'],
    ['பட்டா', 'patta-chitta-view'],
    ['voter', 'voter-id-new'],
    ['pan card', 'pan-card-new'],
    ['licence', 'learner-licence'],
    ['current complaint', 'electricity-complaint'],
  ];
  for (const [q, slug] of cases) {
    const r = await get(`/api/services?q=${encodeURIComponent(q)}`);
    assert.equal(r.status, 200);
    assert.ok(r.json.services.some((s) => s.slug === slug),
      `search "${q}" should find ${slug}, got [${r.json.services.map((s) => s.slug)}]`);
  }
  const none = await get(`/api/services?q=${encodeURIComponent('zzzzqqqq')}`);
  assert.equal(none.json.total, 0);
});

test('category filter and category+search combination', async () => {
  const certs = await get('/api/services?category=certificates');
  assert.equal(certs.json.total, 4);
  assert.ok(certs.json.services.every((s) => s.category === 'certificates'));

  const land = await get('/api/services?category=land-home');
  assert.equal(land.json.total, 1);
  assert.equal(land.json.services[0].slug, 'patta-chitta-view');

  const combo = await get(`/api/services?category=certificates&q=${encodeURIComponent('income')}`);
  assert.equal(combo.json.total, 1);
  assert.equal(combo.json.services[0].slug, 'income-certificate');

  const mismatch = await get(`/api/services?category=land-home&q=${encodeURIComponent('income')}`);
  assert.equal(mismatch.json.total, 0);

  const unknown = await get('/api/services?category=no-such-category');
  assert.equal(unknown.status, 200);
  assert.equal(unknown.json.total, 0);
});

test('service detail: documents/steps/mistakes ordered, fee source present (all 18)', async () => {
  const list = await get('/api/services');
  for (const item of list.json.services) {
    const r = await get(`/api/services/${item.slug}`);
    assert.equal(r.status, 200, item.slug);
    const s = r.json.service;
    assert.equal(s.slug, item.slug);
    assert.ok(Array.isArray(s.documents) && s.documents.length > 0, `${s.slug} documents`);
    assert.ok(Array.isArray(s.steps) && s.steps.length > 0, `${s.slug} steps`);
    assert.ok(Array.isArray(s.mistakes) && s.mistakes.length > 0, `${s.slug} mistakes`);
    for (const arr of [s.documents, s.steps, s.mistakes]) {
      const orders = arr.map((x) => x.sort_order);
      assert.deepEqual(orders, orders.map((_, i) => i), `${s.slug} sort_order 0..n-1 in order`);
    }
    for (const d of s.documents) {
      assert.ok(d.name_ta && d.name_en, `${s.slug} document names`);
      assert.equal(typeof d.is_mandatory, 'boolean');
    }
    for (const st of s.steps) assert.ok(st.text_ta && st.text_en, `${s.slug} step text`);
    assert.match(s.fee_source_url, /^https:\/\//);
    assert.ok(s.who_ta && s.where_ta, `${s.slug} who/where guidance`);
  }

  const income = (await get('/api/services/income-certificate')).json.service;
  assert.match(income.fee_text, /₹60/, 'official e-Sevai ₹60 charge shown');
  assert.match(income.fee_source_url, /tnesevai\.tn\.gov\.in/);

  assert.equal((await get('/api/services/no-such-service')).status, 404);
});

test('public stats reflect the seeded catalog', async () => {
  const r = await get('/api/stats');
  assert.equal(r.status, 200);
  assert.equal(r.json.services, 18);
  assert.equal(r.json.categories, 5);
  assert.equal(r.json.approved_reports, 0, 'no sample data seeded in this server');
});

// ---------- guest report redaction ----------

test('guest report: phone/email/Aadhaar-like/PAN stripped, pending not public', async () => {
  const marker = `redact-check-${crypto.randomBytes(4).toString('hex')}`;
  const r = await post('/api/reports', {
    service_slug: 'income-certificate',
    district: 'Madurai',
    office_label: 'Example centre, call 9876543210',
    experience_type: 'extra_money',
    days_taken: 5,
    summary: `${marker} extra panam ketanga. En number 98765 43210, email test.person@test.example, ` +
      'aadhaar 2345 6789 0123, pan ABCDE1234F, phone +91 8765432109.',
  });
  assert.equal(r.status, 201);
  const report = r.json.report;
  assert.equal(report.status, 'pending');
  for (const secret of ['9876543210', '98765 43210', '8765432109',
    'test.person@test.example', '2345 6789 0123', '234567890123', 'ABCDE1234F']) {
    assert.ok(!report.summary.includes(secret), `summary must not contain ${secret}`);
    assert.ok(!report.office_label.includes(secret), `office_label must not contain ${secret}`);
  }
  assert.match(report.summary, /\[phone removed\]/);
  assert.match(report.summary, /\[email removed\]/);
  assert.match(report.summary, /\[number removed\]/);
  assert.ok(!('reporter_email' in report), 'no reporter identity in response');

  const pub = await get(`/api/reports?q=${marker}`);
  assert.equal(pub.json.total, 0, 'pending report is not public');
  const pubAll = await get('/api/reports?limit=50');
  assert.ok(!pubAll.json.reports.some((x) => x.id === report.id));
});

test('guest report validation rejects bad input', async () => {
  const good = {
    service_slug: 'income-certificate', district: 'Salem',
    experience_type: 'delay', summary: 'Konjam delay aachu.',
  };
  assert.equal((await post('/api/reports', { ...good, experience_type: 'bogus' })).status, 400);
  assert.equal((await post('/api/reports', { ...good, service_slug: 'no-such' })).status, 400);
  assert.equal((await post('/api/reports', { ...good, district: '' })).status, 400);
  assert.equal((await post('/api/reports', { ...good, summary: 'ab' })).status, 400);
  assert.equal((await post('/api/reports', { ...good, days_taken: -1 })).status, 400);
  assert.equal((await post('/api/reports', { ...good, days_taken: 1.5 })).status, 400);
  const noService = { ...good }; delete noService.service_slug;
  assert.equal((await post('/api/reports', noService)).status, 400);
});

// ---------- auth ----------

test('register validation, success cookie, duplicate 409', async () => {
  assert.equal((await post('/api/auth/register',
    { name: 'A', email: A.email, password: A.password })).status, 400, 'name too short');
  assert.equal((await post('/api/auth/register',
    { name: 'User A', email: 'not-an-email', password: A.password })).status, 400);
  assert.equal((await post('/api/auth/register',
    { name: 'User A', email: A.email, password: 'short1' })).status, 400, 'password too short');
  assert.equal((await post('/api/auth/register',
    { name: 'User A', email: A.email, password: 'onlyletters' })).status, 400, 'password needs a number');
  assert.equal((await post('/api/auth/register',
    { name: 'User A', email: A.email, password: A.password, lang_pref: 'klingon' })).status, 400);

  const r = await post('/api/auth/register',
    { name: 'User A', email: A.email, password: A.password, lang_pref: 'tanglish' });
  assert.equal(r.status, 201);
  assert.equal(r.json.user.lang_pref, 'en', 'legacy Tanglish preference migrates to English');
  assert.equal(r.json.user.email, A.email);
  assert.equal(r.json.user.role, 'user');
  assert.ok(!('password_hash' in r.json.user) && !('password' in r.json.user));
  assert.match(r.setCookie, /HttpOnly/);
  assert.match(r.setCookie, /SameSite=Lax/);
  A.cookie = r.cookie;
  A.id = r.json.user.id;

  const dup = await post('/api/auth/register',
    { name: 'User A2', email: A.email.toUpperCase(), password: randPw() });
  assert.equal(dup.status, 409, 'duplicate email (case-insensitive)');

  const rb = await post('/api/auth/register',
    { name: 'User B', email: B.email, password: B.password });
  assert.equal(rb.status, 201);
  B.cookie = rb.cookie;
  B.id = rb.json.user.id;
});

test('login wrong 401, correct + me + profile patch + logout', async () => {
  const wrong = await post('/api/auth/login', { email: A.email, password: randPw() });
  assert.equal(wrong.status, 401);
  const unknown = await post('/api/auth/login', { email: 'nobody@test.example', password: randPw() });
  assert.equal(unknown.status, 401);
  assert.equal(unknown.json.error, wrong.json.error, 'no account-existence leak');

  const r = await login(A.email, A.password);
  assert.equal(r.json.user.id, A.id);
  const cookie = r.cookie;

  const me = await get('/api/auth/me', { cookie });
  assert.equal(me.status, 200);
  assert.equal(me.json.user.email, A.email);

  const patched = await patch('/api/auth/me', { lang_pref: 'ta' }, { cookie });
  assert.equal(patched.status, 200);
  assert.equal(patched.json.user.lang_pref, 'ta');
  const legacy = await patch('/api/auth/me', { lang_pref: 'tanglish' }, { cookie });
  assert.equal(legacy.json.user.lang_pref, 'en', 'legacy Tanglish preference migrates to English');
  assert.equal((await patch('/api/auth/me', {}, { cookie })).status, 400);

  const out = await post('/api/auth/logout', {}, { cookie });
  assert.equal(out.status, 200);
  assert.match(out.setCookie, /Max-Age=0/);
  assert.equal((await get('/api/auth/me', { cookie })).status, 401, 'session dead after logout');
});

test('protected routes: guest 401, non-admin on admin routes 403', async () => {
  for (const p of ['/api/auth/me', '/api/me/checklists', '/api/me/trackers',
    '/api/me/dashboard', '/api/me/export', '/api/me/reports', '/api/admin/reports',
    '/api/admin/services', '/api/admin/users', '/api/admin/stats']) {
    assert.equal((await get(p)).status, 401, `guest GET ${p}`);
  }
  assert.equal((await post('/api/me/checklists', { title_snapshot: 'x', items: [] })).status, 401);
  assert.equal((await post('/api/me/trackers', { title: 'x tracker' })).status, 401);
  assert.equal((await get('/api/auth/me', { cookie: 'sevaiready_session=deadbeef' })).status, 401);

  // A is a normal user: admin surface is 403, not 401 and not data.
  const a = await login(A.email, A.password);
  A.cookie = a.cookie;
  for (const p of ['/api/admin/reports', '/api/admin/services', '/api/admin/users', '/api/admin/stats']) {
    assert.equal((await get(p, { cookie: A.cookie })).status, 403, `non-admin GET ${p}`);
  }
  assert.equal((await patch('/api/admin/services/patta-chitta-view',
    { is_active: false }, { cookie: A.cookie })).status, 403);
  assert.equal((await patch(`/api/admin/reports/${crypto.randomUUID()}`,
    { status: 'approved' }, { cookie: A.cookie })).status, 403);
  assert.equal((await del(`/api/admin/reports/${crypto.randomUUID()}`,
    { cookie: A.cookie })).status, 403);
});

// ---------- checklists ----------

test('checklist save, tick PATCH, cross-user isolation, max items', async () => {
  const detail = (await get('/api/services/income-certificate')).json.service;
  const items = detail.documents.map((d) => ({
    label: d.name_en, mandatory: d.is_mandatory, done: false,
  }));
  const created = await post('/api/me/checklists',
    { service_slug: 'income-certificate', items }, { cookie: A.cookie });
  assert.equal(created.status, 201);
  checklistId = created.json.checklist.id;
  assert.equal(created.json.checklist.items.length, items.length);
  assert.ok(created.json.checklist.title_snapshot.length > 0, 'title snapshot filled from service');

  // Tick the first two documents.
  const ticked = items.map((it, i) => ({ ...it, done: i < 2 }));
  const patched = await patch(`/api/me/checklists/${checklistId}`,
    { items: ticked }, { cookie: A.cookie });
  assert.equal(patched.status, 200);
  assert.deepEqual(patched.json.checklist.items.map((i) => i.done),
    ticked.map((i) => i.done));

  const list = await get('/api/me/checklists', { cookie: A.cookie });
  assert.ok(list.json.checklists.some((c) => c.id === checklistId));

  // Cross-user: B cannot read, patch or delete A's checklist.
  assert.equal((await get(`/api/me/checklists/${checklistId}`, { cookie: B.cookie })).status, 404);
  assert.equal((await patch(`/api/me/checklists/${checklistId}`,
    { items: ticked }, { cookie: B.cookie })).status, 404);
  assert.equal((await del(`/api/me/checklists/${checklistId}`, { cookie: B.cookie })).status, 404);
  const bList = await get('/api/me/checklists', { cookie: B.cookie });
  assert.ok(!bList.json.checklists.some((c) => c.id === checklistId));

  // Validation: max 50 items, empty label, unknown service, missing items.
  const tooMany = Array.from({ length: 51 }, (_, i) => ({ label: `Paper ${i}` }));
  assert.equal((await post('/api/me/checklists',
    { title_snapshot: 'Big', items: tooMany }, { cookie: A.cookie })).status, 400);
  const exactly50 = Array.from({ length: 50 }, (_, i) => ({ label: `Paper ${i}` }));
  const ok50 = await post('/api/me/checklists',
    { title_snapshot: 'Fifty papers', items: exactly50 }, { cookie: A.cookie });
  assert.equal(ok50.status, 201, 'exactly 50 items allowed');
  assert.equal((await del(`/api/me/checklists/${ok50.json.checklist.id}`,
    { cookie: A.cookie })).status, 200);
  assert.equal((await post('/api/me/checklists',
    { title_snapshot: 'x', items: [{ label: '  ' }] }, { cookie: A.cookie })).status, 400);
  assert.equal((await post('/api/me/checklists',
    { service_slug: 'no-such', items: [{ label: 'Paper' }] }, { cookie: A.cookie })).status, 400);
  assert.equal((await post('/api/me/checklists',
    { title_snapshot: 'No items' }, { cookie: A.cookie })).status, 400);
});

// ---------- trackers + dashboard ----------

test('tracker CRUD, status event history, secret rejection, dashboard followups_due', async () => {
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const created = await post('/api/me/trackers', {
    kind: 'application',
    title: 'Income certificate application',
    service_slug: 'income-certificate',
    office_name: 'Example e-Sevai centre',
    district: 'Madurai',
    reference_no: 'APP-2026-001',
    applied_on: yesterday,
    followup_on: yesterday,
    status: 'applied',
    notes: 'Receipt vaangiten.',
  }, { cookie: A.cookie });
  assert.equal(created.status, 201);
  trackerId = created.json.tracker.id;
  assert.equal(created.json.tracker.events.length, 1, 'creation event recorded');
  assert.equal(created.json.tracker.events[0].status, 'applied');

  // Dashboard: follow-up due (yesterday, still open status).
  let dash = await get('/api/me/dashboard', { cookie: A.cookie });
  assert.equal(dash.status, 200);
  assert.ok(dash.json.followups_due.some((t) => t.id === trackerId), 'due tracker on dashboard');
  assert.equal(dash.json.counts.followups_due, dash.json.followups_due.length);
  assert.ok(dash.json.counts.checklists >= 1 && dash.json.counts.trackers >= 1);

  // Status change appends history; note-only edit does not.
  const changed = await patch(`/api/me/trackers/${trackerId}`,
    { status: 'need_document', event_note: 'Ration card copy ketanga.' }, { cookie: A.cookie });
  assert.equal(changed.status, 200);
  assert.equal(changed.json.tracker.status, 'need_document');
  assert.deepEqual(changed.json.tracker.events.map((e) => e.status),
    ['applied', 'need_document']);
  assert.match(changed.json.tracker.events[1].note, /Ration card/);

  const noted = await patch(`/api/me/trackers/${trackerId}`,
    { notes: 'Copy ready panniten.' }, { cookie: A.cookie });
  assert.equal(noted.json.tracker.events.length, 2, 'no event without status change');

  // Secrets are rejected outright (400), never stored.
  for (const body of [
    { title: 'Bad tracker', notes: 'aadhaar 2345 6789 0123' },
    { title: 'Bad tracker', reference_no: 'ABCDE1234F' },
    { title: 'Number 234567890123 tracker' },
    { title: 'Bad tracker', event_note: 'pan ABCDE1234F' },
  ]) {
    const isCreate = !body.event_note;
    const r = isCreate
      ? await post('/api/me/trackers', body, { cookie: A.cookie })
      : await patch(`/api/me/trackers/${trackerId}`, { status: 'in_process', ...body }, { cookie: A.cookie });
    assert.equal(r.status, 400, `secret pattern rejected: ${JSON.stringify(body)}`);
  }
  const after = await get(`/api/me/trackers/${trackerId}`, { cookie: A.cookie });
  assert.ok(!JSON.stringify(after.json).includes('2345'), 'no secret stored');
  assert.equal(after.json.tracker.status, 'need_document', 'rejected patch changed nothing');

  // Validation + cross-user isolation.
  assert.equal((await post('/api/me/trackers',
    { title: 'x tracker', status: 'bogus' }, { cookie: A.cookie })).status, 400);
  assert.equal((await post('/api/me/trackers',
    { title: 'x tracker', applied_on: '23-12-2026' }, { cookie: A.cookie })).status, 400);
  assert.equal((await post('/api/me/trackers',
    { title: 'x tracker', applied_on: '2026-02-30' }, { cookie: A.cookie })).status, 400);
  assert.equal((await get(`/api/me/trackers/${trackerId}`, { cookie: B.cookie })).status, 404);
  assert.equal((await patch(`/api/me/trackers/${trackerId}`,
    { status: 'approved' }, { cookie: B.cookie })).status, 404);
  assert.equal((await del(`/api/me/trackers/${trackerId}`, { cookie: B.cookie })).status, 404);

  // Approved -> no longer follow-up due; then delete own tracker copy.
  const approved = await patch(`/api/me/trackers/${trackerId}`,
    { status: 'approved' }, { cookie: A.cookie });
  assert.deepEqual(approved.json.tracker.events.map((e) => e.status),
    ['applied', 'need_document', 'approved']);
  dash = await get('/api/me/dashboard', { cookie: A.cookie });
  assert.ok(!dash.json.followups_due.some((t) => t.id === trackerId),
    'approved tracker leaves followups_due');
});

// ---------- report moderation flow ----------

test('report flow: pending -> admin approve -> public -> owner edit -> pending hidden -> delete', async () => {
  const admin = await login(ADMIN_EMAIL, ADMIN_PASSWORD);
  adminCookie = admin.cookie;
  assert.equal(admin.json.user.role, 'admin');

  const marker = `flow-check-${crypto.randomBytes(4).toString('hex')}`;
  const created = await post('/api/reports', {
    service_slug: 'community-certificate',
    district: 'Salem',
    office_label: 'Example centre, Salem',
    experience_type: 'good',
    days_taken: 3,
    summary: `${marker} papers ready-a ponaen, work seekiram mudinjidhu.`,
  }, { cookie: A.cookie });
  assert.equal(created.status, 201);
  reportId = created.json.report.id;
  assert.equal(created.json.report.status, 'pending');

  const mine = await get('/api/me/reports', { cookie: A.cookie });
  assert.ok(mine.json.reports.some((r) => r.id === reportId && r.status === 'pending'));
  assert.equal((await get(`/api/reports?q=${marker}`)).json.total, 0, 'pending hidden from public');

  const queue = await get('/api/admin/reports?status=pending&limit=50', { cookie: adminCookie });
  assert.equal(queue.status, 200);
  assert.ok(queue.json.reports.some((r) => r.id === reportId), 'in admin pending queue');
  assert.equal((await get('/api/admin/reports?status=bogus', { cookie: adminCookie })).status, 400);

  const approved = await patch(`/api/admin/reports/${reportId}`,
    { status: 'approved' }, { cookie: adminCookie });
  assert.equal(approved.status, 200);
  assert.equal(approved.json.report.status, 'approved');

  const pub = await get(`/api/reports?q=${marker}`);
  assert.equal(pub.json.total, 1, 'approved report is public');
  assert.equal(pub.json.reports[0].note, 'User-reported, unverified');
  assert.ok(!('reporter_email' in pub.json.reports[0]), 'public report hides reporter email');
  assert.ok(!('user_id' in pub.json.reports[0]), 'public report hides user id');

  // Owner edit sends it back to moderation and hides it again.
  const edited = await patch(`/api/me/reports/${reportId}`,
    { summary: `${marker} edited summary, thirumba check pannunga.` }, { cookie: A.cookie });
  assert.equal(edited.status, 200);
  assert.equal(edited.json.report.status, 'pending');
  assert.equal((await get(`/api/reports?q=${marker}`)).json.total, 0, 'edited report hidden again');

  // Cross-user edit/delete blocked.
  assert.equal((await patch(`/api/me/reports/${reportId}`,
    { summary: 'vera user edit try' }, { cookie: B.cookie })).status, 404);
  assert.equal((await del(`/api/me/reports/${reportId}`, { cookie: B.cookie })).status, 404);

  // Re-approve, then owner deletes for good.
  await patch(`/api/admin/reports/${reportId}`, { status: 'approved' }, { cookie: adminCookie });
  assert.equal((await get(`/api/reports?q=${marker}`)).json.total, 1);
  assert.equal((await del(`/api/me/reports/${reportId}`, { cookie: A.cookie })).status, 200);
  assert.equal((await get(`/api/reports?q=${marker}`)).json.total, 0);
  const mineAfter = await get('/api/me/reports', { cookie: A.cookie });
  assert.ok(!mineAfter.json.reports.some((r) => r.id === reportId));

  // Admin reject path + admin delete path.
  const second = await post('/api/reports', {
    service_slug: 'nativity-certificate', district: 'Erode',
    experience_type: 'delay', summary: 'Reject path check report.',
  }, { cookie: A.cookie });
  const rejected = await patch(`/api/admin/reports/${second.json.report.id}`,
    { status: 'rejected' }, { cookie: adminCookie });
  assert.equal(rejected.json.report.status, 'rejected');
  assert.equal((await get('/api/reports?q=Reject%20path%20check')).json.total, 0);
  assert.equal((await patch(`/api/admin/reports/${second.json.report.id}`,
    { status: 'bogus' }, { cookie: adminCookie })).status, 400);
  assert.equal((await del(`/api/admin/reports/${second.json.report.id}`,
    { cookie: adminCookie })).status, 200);
  assert.equal((await del(`/api/admin/reports/${second.json.report.id}`,
    { cookie: adminCookie })).status, 404, 'second delete is 404');
});

// ---------- admin service edit / deactivate ----------

test('admin fee edit without source rejected, with source ok, then restored', async () => {
  const before = (await get('/api/services/income-certificate')).json.service;

  const noSource = await patch('/api/admin/services/income-certificate',
    { fee_text: 'Charge ₹999 (test)' }, { cookie: adminCookie });
  assert.equal(noSource.status, 400, 'fee change without source link rejected');
  const still = (await get('/api/services/income-certificate')).json.service;
  assert.equal(still.fee_text, before.fee_text, 'rejected edit changed nothing');

  assert.equal((await patch('/api/admin/services/income-certificate',
    { fee_text: 'Charge ₹61 (test)', fee_source_url: 'not a url' },
    { cookie: adminCookie })).status, 400, 'invalid source URL rejected');
  assert.equal((await patch('/api/admin/services/income-certificate',
    { fee_text: 'Charge ₹61 (test)', fee_source_url: 'javascript:alert(1)' },
    { cookie: adminCookie })).status, 400, 'non-http source URL rejected');

  const ok = await patch('/api/admin/services/income-certificate', {
    fee_text: 'Department charge ₹0 + e-Sevai service charge ₹60 (test edit).',
    fee_source_url: 'https://www.tnesevai.tn.gov.in/Citizen/EsevaiServiceList.html',
    last_verified_at: '2026-12-23',
  }, { cookie: adminCookie });
  assert.equal(ok.status, 200);
  assert.match(ok.json.service.fee_text, /test edit/);

  const restored = await patch('/api/admin/services/income-certificate', {
    fee_text: before.fee_text, fee_source_url: before.fee_source_url,
  }, { cookie: adminCookie });
  assert.equal(restored.status, 200);
  assert.equal(restored.json.service.fee_text, before.fee_text);

  assert.equal((await patch('/api/admin/services/no-such-service',
    { is_active: false }, { cookie: adminCookie })).status, 404);
  assert.equal((await patch('/api/admin/services/income-certificate',
    {}, { cookie: adminCookie })).status, 400, 'empty admin patch rejected');
});

test('deactivate service hides from public, reactivate restores', async () => {
  const off = await patch('/api/admin/services/patta-chitta-view',
    { is_active: false }, { cookie: adminCookie });
  assert.equal(off.status, 200);
  assert.equal(off.json.service.is_active, false);

  assert.equal((await get('/api/services')).json.total, 17);
  assert.equal((await get('/api/services/patta-chitta-view')).status, 404);
  assert.equal((await get('/api/services?q=patta')).json.services
    .some((s) => s.slug === 'patta-chitta-view'), false);
  const stats = await get('/api/stats');
  assert.equal(stats.json.services, 17);
  assert.equal(stats.json.categories, 4, 'empty land-home category drops from public stats');

  const adminList = await get('/api/admin/services', { cookie: adminCookie });
  assert.equal(adminList.json.total, 18, 'admin still sees inactive service');
  assert.equal(adminList.json.services.find((s) => s.slug === 'patta-chitta-view').is_active, false);

  const on = await patch('/api/admin/services/patta-chitta-view',
    { is_active: true }, { cookie: adminCookie });
  assert.equal(on.status, 200);
  assert.equal((await get('/api/services')).json.total, 18);
  assert.equal((await get('/api/services/patta-chitta-view')).status, 200);
});

test('admin users and stats endpoints', async () => {
  const users = await get('/api/admin/users', { cookie: adminCookie });
  assert.equal(users.status, 200);
  assert.ok(users.json.users.some((u) => u.email === ADMIN_EMAIL && u.role === 'admin'));
  assert.ok(users.json.users.some((u) => u.email === A.email));
  assert.ok(!JSON.stringify(users.json).includes('password_hash'));
  const stats = await get('/api/admin/stats', { cookie: adminCookie });
  assert.equal(stats.json.services, 18);
  assert.equal(stats.json.active_services, 18);
  assert.ok(stats.json.users >= 3);
  assert.equal(typeof stats.json.pending_reports, 'number');
});

// ---------- password change / export / delete account ----------

test('change password revokes other sessions, keeps current', async () => {
  const email = 'user-c@test.example';
  const oldPw = randPw();
  const newPw = randPw();
  const reg = await post('/api/auth/register', { name: 'User C', email, password: oldPw });
  assert.equal(reg.status, 201);
  const session1 = reg.cookie;
  const session2 = (await login(email, oldPw)).cookie;
  assert.notEqual(session1, session2);
  assert.equal((await get('/api/auth/me', { cookie: session2 })).status, 200);

  assert.equal((await post('/api/auth/change-password',
    { current_password: randPw(), new_password: newPw }, { cookie: session1 })).status, 401);
  assert.equal((await post('/api/auth/change-password',
    { current_password: oldPw, new_password: 'weak' }, { cookie: session1 })).status, 400);

  const changed = await post('/api/auth/change-password',
    { current_password: oldPw, new_password: newPw }, { cookie: session1 });
  assert.equal(changed.status, 200);
  assert.equal((await get('/api/auth/me', { cookie: session2 })).status, 401,
    'other session revoked');
  assert.equal((await get('/api/auth/me', { cookie: session1 })).status, 200,
    'current session kept');
  assert.equal((await post('/api/auth/login', { email, password: oldPw })).status, 401);
  assert.equal((await post('/api/auth/login', { email, password: newPw })).status, 200);
});

test('export my data contains own records, no password material', async () => {
  const r = await get('/api/me/export', { cookie: A.cookie });
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-disposition') || '', /attachment/);
  assert.match(r.headers.get('content-disposition') || '', /sevaiready-my-data\.json/);
  assert.equal(r.json.user.email, A.email);
  assert.ok(r.json.checklists.some((c) => c.id === checklistId));
  assert.ok(r.json.trackers.some((t) => t.id === trackerId));
  const exportedTracker = r.json.trackers.find((t) => t.id === trackerId);
  assert.equal(exportedTracker.events.length, 3, 'tracker history exported');
  assert.ok(Array.isArray(r.json.reports));
  assert.ok(!r.text.includes('password_hash'));
  assert.ok(!r.text.includes(A.password));
  assert.equal((await get('/api/me/export')).status, 401, 'guest export blocked');
});

test('delete account anonymises published reports', async () => {
  const email = 'user-d@test.example';
  const pw = randPw();
  const reg = await post('/api/auth/register', { name: 'User D', email, password: pw });
  const cookie = reg.cookie;
  const marker = `anon-check-${crypto.randomBytes(4).toString('hex')}`;
  const created = await post('/api/reports', {
    service_slug: 'voter-id-new', district: 'Trichy',
    experience_type: 'good', summary: `${marker} voter id work mudinjidhu.`,
  }, { cookie });
  const id = created.json.report.id;
  await patch(`/api/admin/reports/${id}`, { status: 'approved' }, { cookie: adminCookie });
  assert.equal((await get(`/api/reports?q=${marker}`)).json.total, 1);

  assert.equal((await req('DELETE', '/api/auth/me',
    { cookie, body: { password: randPw() } })).status, 401, 'wrong password keeps account');
  assert.equal((await get('/api/auth/me', { cookie })).status, 200);

  const deleted = await req('DELETE', '/api/auth/me', { cookie, body: { password: pw } });
  assert.equal(deleted.status, 200);
  assert.equal((await get('/api/auth/me', { cookie })).status, 401);
  assert.equal((await post('/api/auth/login', { email, password: pw })).status, 401);

  const pub = await get(`/api/reports?q=${marker}`);
  assert.equal(pub.json.total, 1, 'published report survives anonymised');
  const adminView = await get(`/api/admin/reports?status=approved&q=${marker}`,
    { cookie: adminCookie });
  assert.equal(adminView.json.reports[0].user_id, null);
  assert.equal(adminView.json.reports[0].reporter_email, null);
  assert.equal((await del(`/api/admin/reports/${id}`, { cookie: adminCookie })).status, 200);
});

// ---------- wrong input / origin / injection / XSS ----------

test('wrong input: 400 malformed, 415 content-type, 413 oversized, cross-origin block', async () => {
  const malformed = await req('POST', '/api/auth/login',
    { rawBody: '{not json', contentType: 'application/json' });
  assert.equal(malformed.status, 400);
  const arrayBody = await req('POST', '/api/auth/login',
    { rawBody: '[1,2,3]', contentType: 'application/json' });
  assert.equal(arrayBody.status, 400);
  const wrongType = await req('POST', '/api/auth/login',
    { rawBody: 'email=a@test.example', contentType: 'text/plain' });
  assert.equal(wrongType.status, 415);
  const oversized = await post('/api/reports', {
    service_slug: 'income-certificate', district: 'Madurai',
    experience_type: 'other', summary: 'x'.repeat(40 * 1024),
  });
  assert.equal(oversized.status, 413);

  const crossOrigin = await req('POST', '/api/auth/register', {
    body: { name: 'Evil User', email: 'evil@test.example', password: randPw() },
    headers: { origin: 'https://evil.example' },
  });
  assert.equal(crossOrigin.status, 403, 'cross-site Origin blocked on writes');
  const sameOrigin = await req('POST', '/api/auth/login', {
    body: { email: A.email, password: A.password },
    headers: { origin: base },
  });
  assert.equal(sameOrigin.status, 200, 'same-site Origin allowed');

  assert.equal((await get('/api/no-such-route')).status, 404);
  assert.equal((await del('/api/services')).status, 404, 'unsupported method is 404');
  assert.equal((await post('/api/services', {})).status, 404);
});

test('SQL-injection-safe search and filters', async () => {
  for (const q of ["' OR '1'='1", "' OR 1=1 --", '%', '_', "'; DROP TABLE services; --"]) {
    const r = await get(`/api/services?q=${encodeURIComponent(q)}`);
    assert.equal(r.status, 200);
    assert.ok(r.json.total < 18, `injection "${q}" must not dump all services`);
  }
  const cat = await get(`/api/services?category=${encodeURIComponent("certificates' OR '1'='1")}`);
  assert.equal(cat.json.total, 0);
  const reports = await get(`/api/reports?q=${encodeURIComponent("' OR '1'='1")}`);
  assert.equal(reports.json.total, 0);
  assert.equal((await get('/api/services')).json.total, 18, 'services table intact');
  assert.equal((await get('/api/health')).json.ok, true);
});

test('XSS payload stored inert; frontend has no innerHTML sink', async () => {
  const payload = '<script>alert(1)</script><img src=x onerror=alert(2)>';
  const marker = `xss-check-${crypto.randomBytes(4).toString('hex')}`;
  const created = await post('/api/reports', {
    service_slug: 'pan-card-new', district: 'Chennai',
    experience_type: 'other', summary: `${marker} ${payload}`,
  });
  assert.equal(created.status, 201);
  await patch(`/api/admin/reports/${created.json.report.id}`,
    { status: 'approved' }, { cookie: adminCookie });
  const pub = await get(`/api/reports?q=${marker}`);
  assert.equal(pub.json.total, 1);
  assert.ok(pub.json.reports[0].summary.includes(payload),
    'payload round-trips as plain JSON text');
  assert.match(pub.headers.get('content-type'), /application\/json/,
    'served as JSON, never as HTML');
  assert.match(pub.headers.get('content-security-policy'), /script-src 'self'/);
  await del(`/api/admin/reports/${created.json.report.id}`, { cookie: adminCookie });

  const appJs = fs.readFileSync(path.join(ROOT, 'public', 'app.js'), 'utf8');
  assert.ok(!appJs.includes('innerHTML'), 'no innerHTML in frontend');
  assert.ok(!appJs.includes('insertAdjacentHTML'), 'no insertAdjacentHTML');
  assert.ok(!appJs.includes('document.write'), 'no document.write');
  assert.ok(!/\beval\s*\(/.test(appJs), 'no eval');
  assert.ok(appJs.includes('textContent'), 'renders via textContent');
});

// ---------- frontend wiring + design tokens (static) ----------

test('every-button-wired static check: handlers, no dead/placeholder wording', () => {
  const appJs = fs.readFileSync(path.join(ROOT, 'public', 'app.js'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(ROOT, 'public', 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'public', 'styles.css'), 'utf8');

  const listeners = (appJs.match(/addEventListener/g) || []).length;
  assert.ok(listeners >= 20, `addEventListener wiring present (${listeners})`);
  // The shared button helper attaches the click handler; screens use it widely.
  assert.match(appJs, /function btn\(/);
  assert.match(appJs, /b\.addEventListener\('click', onClick\)/);
  assert.ok((appJs.match(/\bbtn\(/g) || []).length >= 30, 'worded buttons built via btn()');
  assert.ok((appJs.match(/\blinkBtn\(/g) || []).length >= 20, 'worded link buttons via linkBtn()');
  assert.match(appJs, /addEventListener\('hashchange'/, 'router wired');
  assert.match(appJs, /addEventListener\('submit'/, 'forms wired');
  assert.match(appJs, /speechSynthesis/, 'read-aloud wired');
  assert.match(appJs, /navigator\.share/, 'share wired');
  assert.match(appJs, /window\.print\(\)/, 'print wired');
  // The one href='#' is the form-error summary link with a focus handler.
  const hashLinks = appJs.match(/href\s*=\s*'#'/g) || [];
  assert.equal(hashLinks.length, 1);
  assert.match(appJs, /a\.addEventListener\('click',function\(e\)\{ e\.preventDefault\(\); var f=document\.getElementById\(err\.id\); if\(f\) f\.focus\(\); \}\)/);

  for (const [name, content] of [['app.js', appJs], ['index.html', indexHtml], ['styles.css', css]]) {
    assert.ok(!/coming soon/i.test(content), `${name}: no "coming soon"`);
    assert.ok(!/\bTODO\b/.test(content), `${name}: no TODO`);
    assert.ok(!/\bFIXME\b/.test(content), `${name}: no FIXME`);
    assert.ok(!/lorem ipsum/i.test(content), `${name}: no lorem ipsum`);
    assert.ok(!/under construction/i.test(content), `${name}: no under-construction`);
    assert.ok(!/\bprototype\b/i.test(content), `${name}: no prototype wording`);
    assert.ok(!/placeholder text/i.test(content), `${name}: no placeholder text`);
  }
});

test('design-token match: CSS :root equals DESIGN.md section 10, no stray hex', () => {
  const design = fs.readFileSync(path.join(ROOT, 'DESIGN.md'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'public', 'styles.css'), 'utf8');

  const designBlock = design.match(/## 10\.[\s\S]*?```css([\s\S]*?)```/);
  assert.ok(designBlock, 'DESIGN.md section 10 css block found');
  const parseVars = (text) => {
    const vars = {};
    for (const m of text.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
      vars[m[1]] = m[2].replace(/\s+/g, '').toLowerCase();
    }
    return vars;
  };
  const designVars = parseVars(designBlock[1]);

  const rootBlock = css.match(/:root\{([\s\S]*?)\n\}/);
  assert.ok(rootBlock, 'CSS :root block found');
  const cssVars = parseVars(rootBlock[1]);

  assert.deepEqual(Object.keys(cssVars).sort(), Object.keys(designVars).sort(),
    'same variable names as DESIGN.md section 10');
  for (const [name, value] of Object.entries(designVars)) {
    assert.equal(cssVars[name], value, `${name} value matches DESIGN.md`);
  }

  // No hard-coded hex outside :root except print #fff/#000.
  const outsideRoot = css.replace(rootBlock[0], '');
  const hexes = outsideRoot.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
  for (const hex of hexes) {
    assert.ok(['#fff', '#000'].includes(hex.toLowerCase()),
      `hard-coded hex ${hex} outside :root`);
  }
  const printSection = css.slice(css.indexOf('@media print'));
  assert.ok(printSection.length > 0, 'print stylesheet exists');
  for (const hex of hexes) {
    assert.ok(printSection.includes(hex), `${hex} only used inside @media print`);
  }
});

// ---------- sample seed + persistence ----------

test('sample seed: labelled reports, pending sample stays hidden', async () => {
  const { srv, url } = await startServer({ dbPath: ':memory:', seedSampleData: true });
  try {
    const stats = await req('GET', '/api/stats', {}, url);
    assert.equal(stats.json.services, 18);
    assert.equal(stats.json.approved_reports, 2);
    const pub = await req('GET', '/api/reports?limit=50', {}, url);
    assert.equal(pub.json.total, 2, 'only approved samples public');
    assert.ok(pub.json.reports.every((r) => r.summary.includes('[Sample data]')));
    assert.ok(pub.json.reports.every((r) => r.office_label.includes('[Sample]')));
  } finally {
    await stopServer(srv);
  }
});

test('persistence across server restart with file DB in temp dir', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sevaiready-test-'));
  const dbPath = path.join(dir, 'app.db');
  const email = 'persist@test.example';
  const pw = randPw();
  const adminPw = randPw();
  const marker = `persist-${crypto.randomBytes(4).toString('hex')}`;
  try {
    let { srv, url } = await startServer({
      dbPath, seedSampleData: false,
      adminEmail: 'persist-admin@test.example', adminPassword: adminPw,
    });
    const reg = await req('POST', '/api/auth/register',
      { body: { name: 'Persist User', email, password: pw } }, url);
    assert.equal(reg.status, 201);
    const cookie = reg.cookie;
    const cl = await req('POST', '/api/me/checklists', {
      cookie, body: { service_slug: 'patta-chitta-view', items: [{ label: 'Patta copy', done: true }] },
    }, url);
    assert.equal(cl.status, 201);
    const tr = await req('POST', '/api/me/trackers', {
      cookie, body: { title: 'Patta follow-up', status: 'in_process' },
    }, url);
    assert.equal(tr.status, 201);
    const rep = await req('POST', '/api/reports', {
      cookie,
      body: {
        service_slug: 'patta-chitta-view', district: 'Vellore',
        experience_type: 'good', summary: `${marker} patta paarka easy-a irundhudhu.`,
      },
    }, url);
    const adminLogin = await req('POST', '/api/auth/login',
      { body: { email: 'persist-admin@test.example', password: adminPw } }, url);
    await req('PATCH', `/api/admin/reports/${rep.json.report.id}`,
      { cookie: adminLogin.cookie, body: { status: 'approved' } }, url);
    const feeEdit = await req('PATCH', '/api/admin/services/patta-chitta-view', {
      cookie: adminLogin.cookie,
      body: {
        fee_text: 'Persisted fee text (test).',
        fee_source_url: 'https://www.tnesevai.tn.gov.in/Citizen/EsevaiServiceList.html',
      },
    }, url);
    assert.equal(feeEdit.status, 200);
    await stopServer(srv);

    // Restart on the same file: data and admin edit survive, catalog not duplicated.
    ({ srv, url } = await startServer({ dbPath, seedSampleData: false }));
    try {
      assert.equal((await req('GET', '/api/services', {}, url)).json.total, 18);
      const detail = await req('GET', '/api/services/patta-chitta-view', {}, url);
      assert.equal(detail.json.service.fee_text, 'Persisted fee text (test).',
        'admin fee edit persisted (seed did not overwrite)');
      const relogin = await req('POST', '/api/auth/login',
        { body: { email, password: pw } }, url);
      assert.equal(relogin.status, 200, 'user survives restart');
      const checklists = await req('GET', '/api/me/checklists',
        { cookie: relogin.cookie }, url);
      assert.equal(checklists.json.total, 1);
      assert.equal(checklists.json.checklists[0].items[0].done, true);
      const trackers = await req('GET', '/api/me/trackers',
        { cookie: relogin.cookie }, url);
      assert.equal(trackers.json.total, 1);
      assert.equal(trackers.json.trackers[0].events, undefined);
      const trackerDetail = await req('GET',
        `/api/me/trackers/${trackers.json.trackers[0].id}`,
        { cookie: relogin.cookie }, url);
      assert.equal(trackerDetail.json.tracker.events.length, 1);
      const pub = await req('GET', `/api/reports?q=${marker}`, {}, url);
      assert.equal(pub.json.total, 1, 'approved report survives restart');
    } finally {
      await stopServer(srv);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- real-world upgrade: PWA, trust pages, feedback, button sizes ----------

test('PWA shell, manifest, icons, robots, sitemap, meta served; source still hidden', async () => {
  const home = await get('/');
  assert.match(home.text, /rel="manifest"/);
  assert.match(home.text, /property="og:title"/);
  assert.match(home.text, /name="description"/);
  assert.match(home.text, /theme-color/);
  assert.match(home.text, /The first open may take a little time/, 'boot wake-up message (English)');
  assert.match(home.text, /முதல் முறை திறக்க சிறிது நேரம் ஆகலாம்/, 'boot wake-up message (Tamil)');
  assert.match(home.text, /This is not a government website/, 'not-government visible at first open (English)');
  assert.match(home.text, /இது அரசு இணையதளம் அல்ல/, 'not-government visible at first open (Tamil)');

  const manifestRes = await get('/manifest.webmanifest');
  assert.equal(manifestRes.status, 200);
  const manifest = JSON.parse(manifestRes.text);
  assert.equal(manifest.short_name, 'SevaiReady');
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.icons.some((i) => i.sizes === '192x192'));
  assert.ok(manifest.icons.some((i) => i.sizes === '512x512' && i.purpose === 'maskable'));

  for (const p of ['/sw.js', '/icon.svg', '/icon-192.png', '/icon-512.png']) {
    assert.equal((await get(p)).status, 200, `${p} served`);
  }
  const sw = await get('/sw.js');
  assert.match(sw.text, /\/api\\\/services/, 'catalogue cached for offline');
  assert.ok(!/cache\.put\([^)]*auth/.test(sw.text), 'sw never caches auth');
  assert.match(sw.text, /method !== 'GET'/, 'sw never caches writes');

  const robots = await get('/robots.txt');
  assert.equal(robots.status, 200);
  assert.match(robots.text, /Disallow: \/api\//);
  assert.match(robots.text, /Sitemap: http/);
  const sitemap = await get('/sitemap.xml');
  assert.equal(sitemap.status, 200);
  assert.match(sitemap.text, /<urlset/);
  assert.match(sitemap.text, /#\/privacy/);

  const health = await get('/api/health');
  assert.equal(health.json.schemaVersion, 3);
  assert.equal(health.headers.get('permissions-policy'), 'camera=(), microphone=(), geolocation=(), payment=()');
  assert.equal(health.headers.get('cross-origin-opener-policy'), 'same-origin');
  assert.match(health.headers.get('content-security-policy'), /worker-src 'self'/);
  assert.match(health.headers.get('content-security-policy'), /object-src 'none'/);
  // Allowlist still closed to everything else.
  for (const p of ['/lib/db.js', '/.env', '/data/app.db', '/public/sw.js']) {
    assert.equal((await get(p)).status, 404, `${p} must not be served`);
  }
});

test('feedback: guest correction redacted, admin queue/resolve/delete, validation, authz', async () => {
  const marker = `fb-${crypto.randomBytes(4).toString('hex')}`;
  const created = await post('/api/feedback', {
    kind: 'correction', service_slug: 'income-certificate',
    message: `${marker} charge thappu, phone 98765 43210, aadhaar 1234 5678 9012`,
    contact_email: 'reply@test.example',
  });
  assert.equal(created.status, 201);
  assert.equal(created.json.feedback.status, 'new');
  assert.ok(!created.json.feedback.message.includes('98765'), 'phone redacted');
  assert.ok(!created.json.feedback.message.includes('1234'), 'aadhaar-like redacted');
  assert.equal(created.json.feedback.contact_email, undefined, 'reply email not echoed');
  const id = created.json.feedback.id;

  // Validation + authz.
  assert.equal((await post('/api/feedback', { kind: 'nope', message: 'hello there' })).status, 400);
  assert.equal((await post('/api/feedback', { kind: 'other', message: 'hi' })).status, 400);
  assert.equal((await post('/api/feedback', {
    kind: 'other', message: 'hello there', service_slug: 'no-such-service',
  })).status, 400);
  assert.equal((await post('/api/feedback', {
    kind: 'other', message: 'hello there', contact_email: 'not-an-email',
  })).status, 400);
  assert.equal((await get('/api/admin/feedback')).status, 401, 'guest cannot read feedback');
  assert.equal((await get('/api/me/feedback')).status, 401);

  const admin = await login(ADMIN_EMAIL, ADMIN_PASSWORD);
  const queue = await get('/api/admin/feedback?status=new', { cookie: admin.cookie });
  const item = queue.json.feedback.find((f) => f.id === id);
  assert.ok(item, 'admin queue has the feedback');
  assert.equal(item.contact_email, 'reply@test.example', 'admin sees reply email');
  assert.equal((await patch(`/api/admin/feedback/${id}`,
    { status: 'bogus' }, { cookie: admin.cookie })).status, 400);
  const read = await patch(`/api/admin/feedback/${id}`,
    { status: 'read' }, { cookie: admin.cookie });
  assert.equal(read.json.feedback.status, 'read');
  const stats = await get('/api/admin/stats', { cookie: admin.cookie });
  assert.ok(stats.json.feedback >= 1 && typeof stats.json.feedback_new === 'number');
  assert.equal((await del(`/api/admin/feedback/${id}`, { cookie: admin.cookie })).status, 200);
  assert.equal((await del(`/api/admin/feedback/${id}`, { cookie: admin.cookie })).status, 404);
});

test('feedback: own feedback in export; account delete anonymises + clears reply email', async () => {
  const email = 'fb-user@test.example';
  const pw = randPw();
  const reg = await post('/api/auth/register', { name: 'Fb User', email, password: pw });
  assert.equal(reg.status, 201);
  const cookie = reg.cookie;
  const marker = `fb-own-${crypto.randomBytes(4).toString('hex')}`;
  const created = await post('/api/feedback', {
    kind: 'app_problem', message: `${marker} button work aagala`,
    contact_email: 'fb-reply@test.example',
  }, { cookie });
  assert.equal(created.status, 201);
  const mine = await get('/api/me/feedback', { cookie });
  assert.equal(mine.json.total, 1);
  const exported = await get('/api/me/export', { cookie });
  assert.ok(exported.json.feedback.some((f) => f.message.includes(marker)),
    'export includes own feedback');

  const deleted = await req('DELETE', '/api/auth/me', { cookie, body: { password: pw } });
  assert.equal(deleted.status, 200);
  const admin = await login(ADMIN_EMAIL, ADMIN_PASSWORD);
  const queue = await get('/api/admin/feedback', { cookie: admin.cookie });
  const item = queue.json.feedback.find((f) => f.message.includes(marker));
  assert.ok(item, 'feedback kept for fixing');
  assert.equal(item.user_id, null, 'anonymised');
  assert.equal(item.contact_email, '', 'reply email cleared');
  assert.equal(item.reporter_email, null);
  await del(`/api/admin/feedback/${item.id}`, { cookie: admin.cookie });
});

test('feedback rate limit: dedicated bucket returns 429 with Retry-After', async () => {
  const { srv, url } = await startServer({ dbPath: ':memory:', seedSampleData: false });
  try {
    let last = null;
    for (let i = 0; i < 31; i += 1) {
      last = await req('POST', '/api/feedback',
        { body: { kind: 'other', message: `rate check ${i}` } }, url);
    }
    assert.equal(last.status, 429, '31st feedback in a minute is limited');
    assert.equal(last.headers.get('retry-after'), '60');
  } finally {
    await stopServer(srv);
  }
});

test('button sizes: normal 44-48px proportions, readable text kept (owner fix)', () => {
  const css = fs.readFileSync(path.join(ROOT, 'public', 'styles.css'), 'utf8');
  const design = fs.readFileSync(path.join(ROOT, 'DESIGN.md'), 'utf8');
  const token = (name) => {
    const m = css.match(new RegExp(`${name}:(\\d+)px`));
    assert.ok(m, `${name} token present`);
    return Number(m[1]);
  };
  // Before (owner: "buttons ellam perusa iruku"): tap 52, button 56, input 56, nav 68, body 20.
  assert.equal(token('--tap-min'), 44, 'tap target 44px (was 52)');
  assert.equal(token('--button-height'), 46, 'button height 46px (was 56)');
  assert.equal(token('--input-height'), 48, 'input height 48px (was 56)');
  assert.equal(token('--bottom-nav-height'), 60, 'bottom nav 60px (was 68)');
  assert.equal(token('--font-size-body'), 18, 'body text still readable 18px (was 20)');
  assert.ok(token('--button-height') >= 44 && token('--button-height') <= 48);
  assert.match(css, /\.btn\{min-height:var\(--button-height\);padding:10px 18px;[^}]*font-size:17px/);
  assert.match(css, /\.chip\{min-height:var\(--tap-min\)/);
  assert.match(css, /\.doc-row\{[^}]*min-height:56px/);
  assert.match(design, /buttons ellam\s*\n?perusa iruku/, 'owner correction recorded in DESIGN');
  // No oversized fixed button heights left in component rules.
  const withoutTextarea = css.replace(/\ntextarea\.input\{[^}]*\}/, '');
  for (const m of withoutTextarea.matchAll(/min-height:(\d+)px/g)) {
    assert.ok(Number(m[1]) <= 72, `no giant min-height ${m[1]}px`);
  }
});

test('real-world frontend wiring: trust pages, centre finder, install, offline, share refresh', () => {
  const appJs = fs.readFileSync(path.join(ROOT, 'public', 'app.js'), 'utf8');
  for (const route of ["'#/privacy'", "'#/terms'", "'#/about'", "'#/feedback'", "'#/admin/feedback'"]) {
    assert.ok(appJs.includes(route), `${route} linked`);
  }
  assert.match(appJs, /google\.com\/maps\/search\/\?api=1&query=/, 'maps search URL, no API key');
  assert.ok(!/AIza[0-9A-Za-z_-]{10,}/.test(appJs), 'no Google API key in frontend');
  assert.match(appJs, /serviceWorker.*register\('\/sw\.js'\)/, 'service worker registered');
  assert.match(appJs, /beforeinstallprompt/, 'install prompt handled');
  assert.match(appJs, /addEventListener\('offline'/, 'offline banner wired');
  assert.match(appJs, /refreshShareLinks/, 'WhatsApp text refreshes with ticks');
  assert.match(appJs, /copyLink/, 'copy link button present');
  assert.ok(!appJs.includes("toast(t('reportThisDone'))"), 'no fake toast-only report button');
  assert.match(appJs, /kind=report_problem&report=/, 'report problem goes to real feedback');
  assert.match(appJs, /feeMayChange/, 'stale fee warning present');
  assert.match(appJs, /trustStrip\(\)/, 'trust strip on home/legal');
  assert.match(appJs, /centreFinderCard\(/, 'centre finder present');
});

test('plain utility design scan: flat, one primary, no AI-look (DESIGN section 16)', () => {
  const css = fs.readFileSync(path.join(ROOT, 'public', 'styles.css'), 'utf8');
  const appJs = fs.readFileSync(path.join(ROOT, 'public', 'app.js'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(ROOT, 'public', 'index.html'), 'utf8');
  const manifest = fs.readFileSync(path.join(ROOT, 'public', 'manifest.webmanifest'), 'utf8');
  const icon = fs.readFileSync(path.join(ROOT, 'public', 'icon.svg'), 'utf8');
  // No gradients / glow anywhere in the frontend.
  for (const [name, content] of [['styles.css', css], ['app.js', appJs], ['index.html', indexHtml]]) {
    assert.ok(!/gradient\s*\(/i.test(content), `${name}: no gradient functions`);
    assert.ok(!/box-shadow:[^;]*(0 0|glow)/i.test(content), `${name}: no glow shadow`);
  }
  assert.match(css, /--shadow-card:none/, 'cards are flat, no shadow');
  // Old decorated palette is gone everywhere it was visible.
  for (const old of ['#FFFBF2', '#FFF3DC', '#FFE9A8', '#9A3B00', '#073D27', '#0B5D3B', '#FEF3C7']) {
    for (const [name, content] of [['styles.css', css], ['index.html', indexHtml], ['manifest', manifest], ['icon.svg', icon]]) {
      assert.ok(!content.toUpperCase().includes(old), `${name}: old colour ${old} removed`);
    }
  }
  // One primary; accent is the same colour, not a second brand colour.
  const token = (name) => (css.match(new RegExp(`${name}:(#[0-9A-Fa-f]{6})`)) || [])[1];
  assert.equal(token('--color-primary'), '#14532D');
  assert.equal(token('--color-accent'), token('--color-primary'), 'single brand colour');
  assert.equal(token('--color-bg'), '#F4F5F6', 'neutral grey page');
  assert.equal(token('--color-header-bg'), '#FFFFFF', 'white header, no dark banner');
  assert.ok(manifest.includes('#14532D') && indexHtml.includes('#14532D'), 'PWA theme = primary');
  // Small consistent radius; pills only for the progress track.
  for (const name of ['--radius-sm', '--radius-md', '--radius-lg']) {
    const px = Number((css.match(new RegExp(`${name}:(\\d+)px`)) || [])[1]);
    assert.ok(px >= 4 && px <= 8, `${name} ${px}px within 4-8`);
  }
  assert.ok(!/\.chip\{[^}]*radius-pill/.test(css), 'chips are not pills');
  assert.ok(!/\.badge\{[^}]*radius-pill/.test(css), 'badges are not pills');
  assert.ok(!/\.lang-btn\{[^}]*radius-pill/.test(css), 'language toggle is not a pill');
  // 1px borders on panels/controls (no thick decorated outlines).
  assert.match(css, /\.card\{[^}]*border:1px solid var\(--color-border\)/);
  assert.match(css, /\.btn\{[^}]*border:1px solid var\(--color-primary\)/);
  assert.match(css, /\.input[^{]*\{[^}]*border:1px solid var\(--color-border-strong\)/);
  // No emoji icons in the frontend; inline SVG line icons only.
  const emoji = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{26FF}]/u; // pictographs; plain text ticks in share text are not emoji icons
  assert.ok(!emoji.test(appJs), 'app.js: no emoji');
  assert.ok(!emoji.test(indexHtml), 'index.html: no emoji');
  assert.match(appJs, /createElementNS\('http:\/\/www\.w3\.org\/2000\/svg','svg'\)/, 'SVG line icons');
  // Owner button sizes unchanged by the redesign.
  assert.match(css, /--button-height:46px/);
  assert.match(css, /--tap-min:44px/);
  assert.match(css, /--input-height:48px/);
});
