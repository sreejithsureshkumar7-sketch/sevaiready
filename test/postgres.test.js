'use strict';

// Testing Team — SevaiReady Postgres path (Neon cloud route) without a real
// cloud account: pg-mem emulates Postgres in-process and the server runs
// against its pg-compatible Pool via the { dbPool } injection point, exactly
// like DATABASE_URL mode in production. Main suite is production-like:
// seedSampleData off, so the catalogue seeds (18) but no [Sample] reports.
// pg-mem is not real Neon (no TLS/pooler/network), so this proves SQL and
// app behaviour on the Postgres dialect, not the live cloud connection.
// No real personal data: example domains, invented digit patterns only.

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { newDb } = require('pg-mem');
const { createServer } = require('../server');

const randPw = () => `Pw${crypto.randomBytes(9).toString('hex')}7`;
const ADMIN_EMAIL = 'admin@sevaiready-pg.test';
const ADMIN_PASSWORD = randPw();
const A = { email: 'pg-user-a@test.example', password: randPw(), cookie: null, id: null };
const B = { email: 'pg-user-b@test.example', password: randPw(), cookie: null, id: null };
let adminCookie = null;
let checklistId = null;
let trackerId = null;
let reportId = null;
let reportMarker = null;

let mem;
let pool;
let server;
let base;

async function startOnPool(p, options = {}) {
  const srv = await createServer({
    dbPool: p,
    seedSampleData: false,
    adminEmail: ADMIN_EMAIL,
    adminPassword: ADMIN_PASSWORD,
    adminName: 'Test Admin',
    closeDbOnClose: false, // pool must outlive the server (restart test)
    ...options,
  });
  await new Promise((resolve) => srv.listen(0, '127.0.0.1', resolve));
  return { srv, url: `http://127.0.0.1:${srv.address().port}` };
}

async function stop(srv) {
  if (srv.closeAllConnections) srv.closeAllConnections();
  await new Promise((resolve) => srv.close(resolve));
}

async function req(method, urlPath, { body, cookie } = {}, origin = base) {
  const res = await fetch(origin + urlPath, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* static files */ }
  const setCookie = res.headers.get('set-cookie');
  return {
    status: res.status,
    headers: res.headers,
    text,
    json,
    setCookie,
    cookie: setCookie ? setCookie.split(';')[0] : null,
  };
}
const get = (p, opts) => req('GET', p, opts);
const post = (p, body, opts = {}) => req('POST', p, { ...opts, body });
const patch = (p, body, opts = {}) => req('PATCH', p, { ...opts, body });
const del = (p, opts = {}) => req('DELETE', p, opts);

async function login(email, password, origin) {
  const r = await req('POST', '/api/auth/login', { body: { email, password } }, origin);
  assert.equal(r.status, 200, `login ${email}`);
  assert.ok(r.cookie && r.cookie.startsWith('sevaiready_session='), 'session cookie set');
  return r;
}

async function ensureAdmin() {
  const r = await login(ADMIN_EMAIL, ADMIN_PASSWORD);
  assert.equal(r.json.user.role, 'admin');
  adminCookie = r.cookie;
  return adminCookie;
}

before(async () => {
  mem = newDb();
  pool = new (mem.adapters.createPg().Pool)();
  ({ srv: server, url: base } = await startOnPool(pool));
});

after(async () => {
  await stop(server);
  await pool.end();
});

test('postgres: health dbMode postgres, catalogue 18 seeds, samples off (approved 0)', async () => {
  const health = await get('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.json.ok, true);
  assert.equal(health.json.app, 'SevaiReady');
  assert.equal(health.json.dbMode, 'postgres');
  assert.equal(health.json.schemaVersion, 3);

  const services = await get('/api/services');
  assert.equal(services.status, 200);
  assert.equal(services.json.total, 18);
  assert.equal(new Set(services.json.services.map((s) => s.slug)).size, 18, 'slugs unique');
  for (const s of services.json.services) {
    assert.ok(s.title_ta && s.title_en && !('title_tanglish' in s), `${s.slug} English+Tamil titles only`);
    assert.ok(s.fee_text_en && s.fee_text_ta, `${s.slug} fee in English+Tamil`);
    assert.ok(s.fee_text, `${s.slug} fee_text present`);
    assert.match(s.fee_source_url, /^https:\/\//, `${s.slug} fee source`);
    assert.equal(s.is_active, true);
    assert.ok(s.document_count > 0, `${s.slug} document_count > 0`);
  }
  const cats = await get('/api/categories');
  assert.equal(cats.json.categories.length, 5);
  assert.equal(cats.json.categories.reduce((a, c) => a + c.service_count, 0), 18);

  const detail = await get('/api/services/income-certificate');
  assert.equal(detail.status, 200);
  assert.ok(detail.json.service.documents.length > 0);
  assert.ok(detail.json.service.steps.length > 0);
  assert.match(detail.json.service.fee_text, /₹60/);

  // Production-like: no sample reports seeded.
  const stats = await get('/api/stats');
  assert.equal(stats.json.services, 18);
  assert.equal(stats.json.categories, 5);
  assert.equal(stats.json.approved_reports, 0, 'samples off: no approved reports');
  assert.equal((await get('/api/reports?limit=50')).json.total, 0);

  // Admin created from options, and only the admin so far.
  await ensureAdmin();
  const adminStats = await get('/api/admin/stats', { cookie: adminCookie });
  assert.equal(adminStats.json.users, 1);
  assert.equal(adminStats.json.services, 18);
  assert.equal(adminStats.json.reports, 0);
});

test('postgres: search English, Tamil and hidden transliterated keyword', async () => {
  const cases = [
    ['varumaanam', 'income-certificate'],
    ['வருமானம்', 'income-certificate'],
    ['income certificate', 'income-certificate'],
    ['ration', 'smart-ration-card-new'],
    ['ரேஷன்', 'smart-ration-card-new'],
    ['patta', 'patta-chitta-view'],
  ];
  for (const [q, slug] of cases) {
    const r = await get(`/api/services?q=${encodeURIComponent(q)}`);
    assert.equal(r.status, 200);
    assert.ok(r.json.services.some((s) => s.slug === slug),
      `search "${q}" should find ${slug}, got [${r.json.services.map((s) => s.slug)}]`);
  }
  assert.equal((await get(`/api/services?q=${encodeURIComponent('zzzzqqqq')}`)).json.total, 0);
  // ILIKE path stays injection-safe.
  const inj = await get(`/api/services?q=${encodeURIComponent("' OR '1'='1")}`);
  assert.equal(inj.status, 200);
  assert.ok(inj.json.total < 18);
});

test('postgres: register, duplicate 409, wrong login 401, login + me', async () => {
  const reg = await post('/api/auth/register',
    { name: 'Pg User A', email: A.email, password: A.password, lang_pref: 'tanglish' });
  assert.equal(reg.status, 201);
  assert.equal(reg.json.user.lang_pref, 'en', 'legacy Tanglish preference migrates to English');
  assert.equal(reg.json.user.email, A.email);
  assert.equal(reg.json.user.role, 'user');
  assert.ok(!('password_hash' in reg.json.user) && !('password' in reg.json.user));
  assert.match(reg.setCookie, /sevaiready_session=/);
  assert.match(reg.setCookie, /HttpOnly/);
  A.cookie = reg.cookie;
  A.id = reg.json.user.id;

  const dup = await post('/api/auth/register',
    { name: 'Pg User A2', email: A.email.toUpperCase(), password: randPw() });
  assert.equal(dup.status, 409, 'duplicate email (case-insensitive)');

  assert.equal((await post('/api/auth/login',
    { email: A.email, password: randPw() })).status, 401, 'wrong password');
  assert.equal((await post('/api/auth/login',
    { email: 'nobody@test.example', password: randPw() })).status, 401, 'unknown email');

  const loggedIn = await login(A.email, A.password);
  assert.equal(loggedIn.json.user.id, A.id);
  A.cookie = loggedIn.cookie;
  const me = await get('/api/auth/me', { cookie: A.cookie });
  assert.equal(me.status, 200);
  assert.equal(me.json.user.email, A.email);
  assert.equal((await get('/api/auth/me')).status, 401, 'guest blocked');
});

test('postgres: checklist save, tick PATCH, cross-user isolation', async () => {
  const detail = (await get('/api/services/income-certificate')).json.service;
  const items = detail.documents.map((d) => ({
    label: d.name_en, mandatory: d.is_mandatory, done: false,
  }));
  const created = await post('/api/me/checklists',
    { service_slug: 'income-certificate', items }, { cookie: A.cookie });
  assert.equal(created.status, 201);
  checklistId = created.json.checklist.id;
  assert.equal(created.json.checklist.items.length, items.length);
  assert.ok(created.json.checklist.title_snapshot.length > 0);

  const ticked = items.map((it, i) => ({ ...it, done: i < 2 }));
  const patched = await patch(`/api/me/checklists/${checklistId}`,
    { items: ticked }, { cookie: A.cookie });
  assert.equal(patched.status, 200);
  assert.deepEqual(patched.json.checklist.items.map((i) => i.done), ticked.map((i) => i.done));

  const fetched = await get(`/api/me/checklists/${checklistId}`, { cookie: A.cookie });
  assert.equal(fetched.status, 200);
  assert.deepEqual(fetched.json.checklist.items.map((i) => i.done), ticked.map((i) => i.done));

  const regB = await post('/api/auth/register',
    { name: 'Pg User B', email: B.email, password: B.password });
  assert.equal(regB.status, 201);
  B.cookie = regB.cookie;
  B.id = regB.json.user.id;

  assert.equal((await get(`/api/me/checklists/${checklistId}`, { cookie: B.cookie })).status, 404);
  assert.equal((await patch(`/api/me/checklists/${checklistId}`,
    { items: ticked }, { cookie: B.cookie })).status, 404);
  assert.equal((await del(`/api/me/checklists/${checklistId}`, { cookie: B.cookie })).status, 404);
  const bList = await get('/api/me/checklists', { cookie: B.cookie });
  assert.equal(bList.json.total, 0, 'B sees none of A checklists');
});

test('postgres: tracker, event history, secret rejection, isolation', async () => {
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

  const changed = await patch(`/api/me/trackers/${trackerId}`,
    { status: 'need_document', event_note: 'Ration card copy ketanga.' }, { cookie: A.cookie });
  assert.equal(changed.status, 200);
  assert.deepEqual(changed.json.tracker.events.map((e) => e.status),
    ['applied', 'need_document']);
  assert.match(changed.json.tracker.events[1].note, /Ration card/);

  const noted = await patch(`/api/me/trackers/${trackerId}`,
    { notes: 'Copy ready panniten.' }, { cookie: A.cookie });
  assert.equal(noted.json.tracker.events.length, 2, 'no event without status change');

  // Aadhaar/PAN-like secrets are rejected outright, never stored.
  for (const body of [
    { title: 'Bad tracker', notes: 'aadhaar 2345 6789 0123' },
    { title: 'Bad tracker', reference_no: 'ABCDE1234F' },
    { title: 'Number 234567890123 tracker' },
  ]) {
    assert.equal((await post('/api/me/trackers', body, { cookie: A.cookie })).status, 400,
      `secret rejected: ${JSON.stringify(body)}`);
  }
  assert.equal((await patch(`/api/me/trackers/${trackerId}`,
    { status: 'in_process', event_note: 'pan ABCDE1234F' }, { cookie: A.cookie })).status, 400);
  const after = await get(`/api/me/trackers/${trackerId}`, { cookie: A.cookie });
  assert.ok(!JSON.stringify(after.json).includes('2345'), 'no secret stored');
  assert.equal(after.json.tracker.status, 'need_document', 'rejected patch changed nothing');
  assert.equal(after.json.tracker.events.length, 2);

  assert.equal((await get(`/api/me/trackers/${trackerId}`, { cookie: B.cookie })).status, 404);
  assert.equal((await patch(`/api/me/trackers/${trackerId}`,
    { status: 'approved' }, { cookie: B.cookie })).status, 404);
  assert.equal((await del(`/api/me/trackers/${trackerId}`, { cookie: B.cookie })).status, 404);

  const dash = await get('/api/me/dashboard', { cookie: A.cookie });
  assert.ok(dash.json.followups_due.some((t) => t.id === trackerId), 'due tracker on dashboard');
});

test('postgres: report redaction, pending hidden, admin approve, public', async () => {
  reportMarker = `pg-flow-${crypto.randomBytes(4).toString('hex')}`;
  const created = await post('/api/reports', {
    service_slug: 'income-certificate',
    district: 'Madurai',
    office_label: 'Example centre, call 9876543210',
    experience_type: 'extra_money',
    days_taken: 5,
    summary: `${reportMarker} extra panam ketanga. En number 98765 43210, ` +
      'email test.person@test.example, aadhaar 2345 6789 0123, pan ABCDE1234F.',
  }, { cookie: A.cookie });
  assert.equal(created.status, 201);
  reportId = created.json.report.id;
  assert.equal(created.json.report.status, 'pending');
  for (const secret of ['9876543210', '98765 43210', 'test.person@test.example',
    '2345 6789 0123', '234567890123', 'ABCDE1234F']) {
    assert.ok(!created.json.report.summary.includes(secret), `summary redacts ${secret}`);
    assert.ok(!created.json.report.office_label.includes(secret), `office_label redacts ${secret}`);
  }
  assert.match(created.json.report.summary, /\[phone removed\]/);
  assert.match(created.json.report.summary, /\[email removed\]/);
  assert.match(created.json.report.summary, /\[number removed\]/);
  assert.ok(!('reporter_email' in created.json.report));

  assert.equal((await get(`/api/reports?q=${reportMarker}`)).json.total, 0,
    'pending report hidden from public');
  const mine = await get('/api/me/reports', { cookie: A.cookie });
  assert.ok(mine.json.reports.some((r) => r.id === reportId && r.status === 'pending'));

  await ensureAdmin();
  const queue = await get('/api/admin/reports?status=pending&limit=50', { cookie: adminCookie });
  assert.ok(queue.json.reports.some((r) => r.id === reportId), 'in admin pending queue');
  // Non-admin cannot moderate.
  assert.equal((await patch(`/api/admin/reports/${reportId}`,
    { status: 'approved' }, { cookie: B.cookie })).status, 403);

  const approved = await patch(`/api/admin/reports/${reportId}`,
    { status: 'approved' }, { cookie: adminCookie });
  assert.equal(approved.status, 200);
  assert.equal(approved.json.report.status, 'approved');

  const pub = await get(`/api/reports?q=${reportMarker}`);
  assert.equal(pub.json.total, 1, 'approved report public');
  assert.equal(pub.json.reports[0].note, 'User-reported, unverified');
  assert.ok(!('reporter_email' in pub.json.reports[0]));
  assert.ok(!('user_id' in pub.json.reports[0]));
  assert.equal((await get('/api/stats')).json.approved_reports, 1);
});

test('postgres: admin fee edit needs source in same request, then restored', async () => {
  await ensureAdmin();
  const before = (await get('/api/services/income-certificate')).json.service;

  const noSource = await patch('/api/admin/services/income-certificate',
    { fee_text: 'Charge ₹999 (test)' }, { cookie: adminCookie });
  assert.equal(noSource.status, 400, 'fee change without source rejected');
  assert.equal((await get('/api/services/income-certificate')).json.service.fee_text,
    before.fee_text, 'rejected edit changed nothing');

  assert.equal((await patch('/api/admin/services/income-certificate',
    { fee_text: 'Charge ₹61 (test)', fee_source_url: 'javascript:alert(1)' },
    { cookie: adminCookie })).status, 400, 'non-http source rejected');
  assert.equal((await patch('/api/admin/services/income-certificate',
    { fee_text: 'Charge ₹61 (test)' }, { cookie: A.cookie })).status, 403,
    'non-admin fee edit blocked');

  const ok = await patch('/api/admin/services/income-certificate', {
    fee_text: 'Department charge ₹0 + e-Sevai service charge ₹60 (pg test edit).',
    fee_source_url: 'https://www.tnesevai.tn.gov.in/Citizen/EsevaiServiceList.html',
    last_verified_at: '2026-12-23',
  }, { cookie: adminCookie });
  assert.equal(ok.status, 200);
  assert.match(ok.json.service.fee_text, /pg test edit/);

  const restored = await patch('/api/admin/services/income-certificate', {
    fee_text: before.fee_text, fee_source_url: before.fee_source_url,
  }, { cookie: adminCookie });
  assert.equal(restored.status, 200);
  assert.equal(restored.json.service.fee_text, before.fee_text);
});

test('postgres: deactivate hides from public, reactivate restores', async () => {
  await ensureAdmin();
  const off = await patch('/api/admin/services/patta-chitta-view',
    { is_active: false }, { cookie: adminCookie });
  assert.equal(off.status, 200);
  assert.equal(off.json.service.is_active, false);
  assert.equal((await get('/api/services')).json.total, 17);
  assert.equal((await get('/api/services/patta-chitta-view')).status, 404);
  assert.equal((await get('/api/stats')).json.services, 17);
  const adminList = await get('/api/admin/services', { cookie: adminCookie });
  assert.equal(adminList.json.total, 18, 'admin still sees inactive service');

  const on = await patch('/api/admin/services/patta-chitta-view',
    { is_active: true }, { cookie: adminCookie });
  assert.equal(on.status, 200);
  assert.equal(on.json.service.is_active, true);
  assert.equal((await get('/api/services')).json.total, 18);
  assert.equal((await get('/api/services/patta-chitta-view')).status, 200);
});

test('postgres: restart on same pool — catalogue not duplicated, user/report survive', async () => {
  await stop(server);
  // Even with samples switched on at restart, a non-empty reports table must
  // not gain [Sample] rows, and the catalogue must not re-seed.
  ({ srv: server, url: base } = await startOnPool(pool, { seedSampleData: true }));

  const health = await get('/api/health');
  assert.equal(health.json.dbMode, 'postgres');
  assert.equal((await get('/api/services')).json.total, 18, 'catalogue not duplicated');
  const stats = await get('/api/stats');
  assert.equal(stats.json.services, 18);
  assert.equal(stats.json.approved_reports, 1, 'no sample seed injected on restart');

  const relogin = await login(A.email, A.password);
  A.cookie = relogin.cookie;
  const checklists = await get('/api/me/checklists', { cookie: A.cookie });
  assert.ok(checklists.json.checklists.some((c) => c.id === checklistId),
    'checklist survives restart');
  const tracker = await get(`/api/me/trackers/${trackerId}`, { cookie: A.cookie });
  assert.equal(tracker.status, 200);
  assert.deepEqual(tracker.json.tracker.events.map((e) => e.status),
    ['applied', 'need_document'], 'tracker history survives restart');
  const mine = await get('/api/me/reports', { cookie: A.cookie });
  assert.ok(mine.json.reports.some((r) => r.id === reportId), 'report survives restart');
  assert.equal((await get(`/api/reports?q=${reportMarker}`)).json.total, 1,
    'approved report still public after restart');
});

test('postgres: delete account anonymises published report', async () => {
  const email = 'pg-user-d@test.example';
  const pw = randPw();
  const reg = await post('/api/auth/register', { name: 'Pg User D', email, password: pw });
  assert.equal(reg.status, 201);
  const cookie = reg.cookie;
  const marker = `pg-anon-${crypto.randomBytes(4).toString('hex')}`;
  const created = await post('/api/reports', {
    service_slug: 'voter-id-new', district: 'Trichy',
    experience_type: 'good', summary: `${marker} voter id work mudinjidhu.`,
  }, { cookie });
  assert.equal(created.status, 201);
  const id = created.json.report.id;
  await ensureAdmin();
  await patch(`/api/admin/reports/${id}`, { status: 'approved' }, { cookie: adminCookie });
  assert.equal((await get(`/api/reports?q=${marker}`)).json.total, 1);

  assert.equal((await req('DELETE', '/api/auth/me',
    { cookie, body: { password: randPw() } })).status, 401, 'wrong password keeps account');
  const deleted = await req('DELETE', '/api/auth/me', { cookie, body: { password: pw } });
  assert.equal(deleted.status, 200);
  assert.equal((await get('/api/auth/me', { cookie })).status, 401, 'session gone');
  assert.equal((await post('/api/auth/login', { email, password: pw })).status, 401,
    'deleted user cannot log in');

  assert.equal((await get(`/api/reports?q=${marker}`)).json.total, 1,
    'published report survives anonymised');
  const adminView = await get(`/api/admin/reports?status=approved&q=${marker}`,
    { cookie: adminCookie });
  assert.equal(adminView.json.reports.length, 1);
  assert.equal(adminView.json.reports[0].user_id, null);
  assert.equal(adminView.json.reports[0].reporter_email, null);
  assert.equal((await del(`/api/admin/reports/${id}`, { cookie: adminCookie })).status, 200);
});

test('postgres: sample seeding only when flag on, and never duplicated', async () => {
  // Flag off on a fresh database: catalogue yes, samples no.
  const memOff = newDb();
  const poolOff = new (memOff.adapters.createPg().Pool)();
  let started = await startOnPool(poolOff, { seedSampleData: false });
  try {
    assert.equal((await req('GET', '/api/health', {}, started.url)).json.dbMode, 'postgres');
    assert.equal((await req('GET', '/api/services', {}, started.url)).json.total, 18);
    assert.equal((await req('GET', '/api/stats', {}, started.url)).json.approved_reports, 0);
    assert.equal((await req('GET', '/api/reports?limit=50', {}, started.url)).json.total, 0);
  } finally {
    await stop(started.srv);
    await poolOff.end();
  }

  // Flag on: 2 approved + 1 pending [Sample] reports, pending stays hidden.
  const memOn = newDb();
  const poolOn = new (memOn.adapters.createPg().Pool)();
  started = await startOnPool(poolOn, { seedSampleData: true });
  try {
    assert.equal((await req('GET', '/api/services', {}, started.url)).json.total, 18);
    assert.equal((await req('GET', '/api/stats', {}, started.url)).json.approved_reports, 2);
    const pub = await req('GET', '/api/reports?limit=50', {}, started.url);
    assert.equal(pub.json.total, 2, 'only approved samples public');
    assert.ok(pub.json.reports.every((r) => r.summary.includes('[Sample data]')));
    assert.ok(pub.json.reports.every((r) => r.office_label.includes('[Sample]')));
    const admin = await login(ADMIN_EMAIL, ADMIN_PASSWORD, started.url);
    const adminStats = await req('GET', '/api/admin/stats', { cookie: admin.cookie }, started.url);
    assert.deepEqual(adminStats.json.reports_by_status,
      { pending: 1, approved: 2, rejected: 0 });
  } finally {
    await stop(started.srv);
  }

  // Restart the same pool with the flag still on: no duplicate samples.
  started = await startOnPool(poolOn, { seedSampleData: true });
  try {
    assert.equal((await req('GET', '/api/services', {}, started.url)).json.total, 18);
    assert.equal((await req('GET', '/api/stats', {}, started.url)).json.approved_reports, 2,
      'samples not duplicated on restart');
    assert.equal((await req('GET', '/api/reports?limit=50', {}, started.url)).json.total, 2);
  } finally {
    await stop(started.srv);
    await poolOn.end();
  }
});

test('postgres: feedback correction flow, redaction, admin resolve, restart-safe', async () => {
  const marker = `pg-fb-${crypto.randomBytes(4).toString('hex')}`;
  const created = await post('/api/feedback', {
    kind: 'correction', service_slug: 'income-certificate',
    message: `${marker} charge check pannunga, call 98765 43210`,
    contact_email: 'pg-feedback@test.example',
  });
  assert.equal(created.status, 201);
  assert.equal(created.json.feedback.status, 'new');
  assert.ok(!created.json.feedback.message.includes('98765'), 'phone redacted on postgres');
  assert.equal(created.json.feedback.contact_email, undefined, 'reply email not echoed');
  await ensureAdmin();
  const queue = await get('/api/admin/feedback?status=new', { cookie: adminCookie });
  const item = queue.json.feedback.find((f) => f.message.includes(marker));
  assert.ok(item, 'admin sees feedback');
  assert.equal(item.contact_email, 'pg-feedback@test.example');
  const resolved = await patch(`/api/admin/feedback/${item.id}`,
    { status: 'resolved' }, { cookie: adminCookie });
  assert.equal(resolved.status, 200);
  assert.equal(resolved.json.feedback.status, 'resolved');
  // Additive v2 table survives a restart on the same pool; catalogue intact.
  const restarted = await startOnPool(pool);
  try {
    assert.equal((await req('GET', '/api/services', {}, restarted.url)).json.total, 18);
    const admin2 = await login(ADMIN_EMAIL, ADMIN_PASSWORD, restarted.url);
    const after = await req('GET', '/api/admin/feedback?status=resolved',
      { cookie: admin2.cookie }, restarted.url);
    assert.ok(after.json.feedback.some((f) => f.message.includes(marker)),
      'feedback survives restart');
    assert.equal((await req('DELETE', `/api/admin/feedback/${item.id}`,
      { cookie: admin2.cookie }, restarted.url)).status, 200);
  } finally {
    await stop(restarted.srv);
  }
});
