'use strict';

// Language audit — SevaiReady is English | Tamil only (owner instruction).
// Proves: every UI string exists in full English and proper Tamil, no
// Tanglish toggle or display string remains, all 18 services are complete
// in both languages with unchanged fee amounts, search works in English
// and Tamil script (transliterated words are hidden keywords only), and
// the schema-v3 catalogue sync updates an existing production-style
// database on deploy without touching user data.
// No real personal data: example domains and invented values only.

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { createServer } = require('../server');
const auth = require('../lib/auth');
const { CATEGORIES, SERVICES } = require('../lib/catalog');

const ROOT = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const TAMIL = /[\u0B80-\u0BFF]/;
const randPw = () => `Pw${crypto.randomBytes(9).toString('hex')}7`;

// Latin words allowed inside Tamil text: proper nouns, official terms and
// literal portal menu labels only — never Tanglish or loanwords that have
// a clear Tamil word.
const LATIN_ALLOWED = new Set([
  'SevaiReady', 'CodeQor', 'e', 'Sevai', 'e-Sevai', 'CSC', 'Aadhaar', 'PAN', 'OTP',
  'WhatsApp', 'Google', 'Maps', 'Language', 'JavaScript',
  'TN', 'Citizen', 'Login', 'CAN', 'REV', 'TC', 'TNPDS', 'Smart', 'Card',
  'Application', 'Services', 'Apply', 'New', 'Related', 'Form', 'BLO',
  'ERO', 'Voters', 'Service', 'Portal', 'EPIC', 'PVC', 'UIDAI',
  'myAadhaar', 'Download', 'Order', 'Instant', 'e-PAN', 'e-Filing',
  'Protean', 'UTIITSL', 'DigiLocker', 'Sarathi', 'Parivahan', 'RTO',
  'DL', 'Renewal', 'Duplicate', 'FMB', 'View', 'Patta', 'Chitta',
  'Quick', 'Links', 'PIN', 'TNPDCL', 'TANGEDCO', 'consumerhelpline',
  'gov', 'in', 'e-Services', 'Seva', 'Kendra', 'A', 'Filing',
]);
function latinTokens(text) {
  return (String(text).match(/[A-Za-z]+(?:-[A-Za-z]+)*/g) || [])
    .flatMap((tok) => [tok, ...tok.split('-')]);
}
function assertTamilClean(text, where) {
  assert.ok(TAMIL.test(text), `${where}: Tamil text must use Tamil script: ${text}`);
  for (const tok of latinTokens(text)) {
    assert.ok(LATIN_ALLOWED.has(tok), `${where}: Latin word "${tok}" is not an allowed name/official term in Tamil text: ${text}`);
  }
}
function assertEnglishClean(text, where) {
  assert.ok(!TAMIL.test(text), `${where}: English text must not contain Tamil script: ${text}`);
  assert.ok(/[A-Za-z]/.test(text), `${where}: English text must contain English: ${text}`);
}
function assertPair(pair, where) {
  assert.ok(Array.isArray(pair) && pair.length === 2, `${where}: exactly [english, tamil]`);
  assert.ok(pair[0] && pair[1], `${where}: both languages non-empty`);
  assertEnglishClean(pair[0], where);
  assertTamilClean(pair[1], where);
}

test('language audit: UI strings complete in English + Tamil, no Tanglish toggle', () => {
  const app = read('public/app.js');
  const strBlock = app.slice(app.indexOf('var STR'), app.indexOf('var STATUS_CLASS'));
  const { STR, STATUS } = new Function(`${strBlock}; return { STR, STATUS };`)();
  assert.ok(Object.keys(STR).length >= 200, 'string table is complete');
  for (const [key, pair] of Object.entries(STR)) {
    if (key === 'languageWord') continue; // bilingual label by design
    assertPair(pair, `STR.${key}`);
  }
  assert.deepEqual(STR.languageWord, ['Language / மொழி', 'Language / மொழி']);
  for (const [key, pair] of Object.entries(STATUS)) assertPair(pair, `STATUS.${key}`);

  const legalBlock = app.slice(app.indexOf('var LEGAL'), app.indexOf('function legalText'));
  const { LEGAL } = new Function(`${legalBlock}; return { LEGAL };`)();
  for (const [page, def] of Object.entries(LEGAL)) {
    assert.ok(STR[def.title], `LEGAL.${page} title key exists`);
    for (const [heading, body] of def.sections) {
      assertPair(heading, `LEGAL.${page} heading`);
      assertPair(body, `LEGAL.${page} body`);
    }
  }

  // Toggle is English | தமிழ் only, remembered on device + account.
  assert.match(app, /var LANGS = \['en','ta'\]/);
  assert.match(app, /\[\['en','English'\],\['ta','தமிழ்'\]\]/);
  assert.match(app, /localStorage\.setItem\('sevaiready_lang'/);
  assert.match(app, /lang_pref:lang/);
  assert.ok(!/tanglish/i.test(app), 'no Tanglish anywhere in the frontend');
  assert.ok(!/ta-Latn/.test(app), 'no ta-Latn language tag');
});

test('language audit: no Tanglish display strings in user-visible files', () => {
  const banned = /\b(pannunga|pannu|paarunga|thedunga|sollunga|kelunga|vaangunga|pogalam|mudiyadhu|mudiyum|venum|illa|irukku|dhaan|apram|konjam|romba|ellame|indha|unga|ungal|enna|eppadi|enga|ketta|kettaanga|aagum|aachu|aayidhu|thappu|panam)\b/i;
  const files = ['public/app.js', 'public/index.html', 'public/manifest.webmanifest',
    'public/sw.js', 'server.js', 'lib/db.js'];
  for (const rel of files) {
    const text = read(rel);
    assert.ok(!banned.test(text), `${rel} contains a Tanglish display word: ${(text.match(banned) || [])[0]}`);
  }
  // Catalogue display fields: keywords lines are hidden search data and
  // are the only place transliterated words may remain.
  const catalog = read('lib/catalog.js');
  assert.ok(!/tanglish/i.test(catalog), 'catalogue has no Tanglish fields');
  for (const line of catalog.split('\n')) {
    if (/^\s*keywords:/.test(line)) continue;
    assert.ok(!banned.test(line), `catalogue display line contains Tanglish: ${line.trim()}`);
  }
  for (const rel of ['public/index.html', 'public/manifest.webmanifest', 'public/sw.js']) {
    assert.ok(!/tanglish/i.test(read(rel)), `${rel} has no Tanglish`);
  }
  // Server: only the legacy-preference migration may mention the old value.
  const serverMentions = read('server.js').split('\n').filter((l) => /tanglish/i.test(l));
  assert.equal(serverMentions.length, 1);
  assert.match(serverMentions[0], /normalizeLang|value === 'tanglish'/);
  // DB layer: only legacy column names (values are filled with English).
  for (const line of read('lib/db.js').split('\n')) {
    if (/tanglish/i.test(line)) assert.match(line, /_tanglish/, `db.js Tanglish mention is a legacy column only: ${line.trim()}`);
  }
  // Boot splash + meta carry the not-a-government line in both languages.
  const index = read('public/index.html');
  assert.match(index, /This is not a government website/);
  assert.match(index, /இது அரசு இணையதளம் அல்ல/);
  assert.match(index, /<html lang="en">/);
});

test('language audit: all 18 services complete in English + Tamil, fees unchanged', () => {
  assert.equal(SERVICES.length, 18);
  assert.equal(CATEGORIES.length, 5);
  for (const c of CATEGORIES) {
    assertEnglishClean(c.label_en, `category ${c.id}`);
    assertTamilClean(c.label_ta, `category ${c.id}`);
    assert.ok(!('label_tanglish' in c));
  }
  const amounts = (s) => [...new Set(s.match(/₹[\d,]+/g) || [])].sort().join(',');
  for (const s of SERVICES) {
    for (const base of ['title', 'who', 'where', 'fee_text', 'days_text', 'source_note']) {
      assertEnglishClean(s[`${base}_en`], `${s.slug}.${base}_en`);
      assertTamilClean(s[`${base}_ta`], `${s.slug}.${base}_ta`);
    }
    assert.equal(amounts(s.fee_text_en), amounts(s.fee_text_ta),
      `${s.slug}: fee amounts identical in English and Tamil`);
    assert.ok(s.documents.length > 0 && s.steps.length > 0 && s.mistakes.length > 0);
    for (const d of s.documents) {
      assertEnglishClean(d.name_en, `${s.slug} document`);
      assertTamilClean(d.name_ta, `${s.slug} document`);
      assertEnglishClean(d.note_en, `${s.slug} document note`);
      assertTamilClean(d.note_ta, `${s.slug} document note`);
    }
    for (const st of s.steps) {
      assertEnglishClean(st.text_en, `${s.slug} step`);
      assertTamilClean(st.text_ta, `${s.slug} step`);
    }
    for (const m of s.mistakes) {
      assertEnglishClean(m.text_en, `${s.slug} mistake`);
      assertTamilClean(m.text_ta, `${s.slug} mistake`);
    }
    assert.ok(!('title_tanglish' in s) && !('fee_text' in s), `${s.slug}: no legacy display fields in catalogue`);
  }
});

// ---------- old (schema v2) database fixtures ----------
const OLD_DDL = [
  `CREATE TABLE schema_migrations (version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL)`,
  `CREATE TABLE users (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
     password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin')),
     lang_pref TEXT NOT NULL DEFAULT 'tanglish' CHECK (lang_pref IN ('ta','tanglish','en')),
     created_at TEXT NOT NULL)`,
  `CREATE TABLE sessions (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
     token_hash TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL, expires_at TEXT NOT NULL)`,
  `CREATE TABLE services (id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE,
     category TEXT NOT NULL DEFAULT '', title_ta TEXT NOT NULL DEFAULT '',
     title_tanglish TEXT NOT NULL DEFAULT '', title_en TEXT NOT NULL DEFAULT '',
     keywords TEXT NOT NULL DEFAULT '', who_ta TEXT NOT NULL DEFAULT '', who_en TEXT NOT NULL DEFAULT '',
     where_ta TEXT NOT NULL DEFAULT '', where_en TEXT NOT NULL DEFAULT '',
     fee_text TEXT NOT NULL DEFAULT '', fee_source_url TEXT NOT NULL DEFAULT '',
     days_text TEXT NOT NULL DEFAULT '', official_url TEXT NOT NULL DEFAULT '',
     source_note TEXT NOT NULL DEFAULT '', last_verified_at TEXT NOT NULL DEFAULT '',
     is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
     sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE service_documents (id TEXT PRIMARY KEY, service_id TEXT NOT NULL REFERENCES services(id),
     name_ta TEXT NOT NULL DEFAULT '', name_tanglish TEXT NOT NULL DEFAULT '', name_en TEXT NOT NULL DEFAULT '',
     note_ta TEXT NOT NULL DEFAULT '', note_tanglish TEXT NOT NULL DEFAULT '', note_en TEXT NOT NULL DEFAULT '',
     is_mandatory INTEGER NOT NULL DEFAULT 1 CHECK (is_mandatory IN (0,1)), sort_order INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE service_steps (id TEXT PRIMARY KEY, service_id TEXT NOT NULL REFERENCES services(id),
     text_ta TEXT NOT NULL DEFAULT '', text_tanglish TEXT NOT NULL DEFAULT '', text_en TEXT NOT NULL DEFAULT '',
     sort_order INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE service_mistakes (id TEXT PRIMARY KEY, service_id TEXT NOT NULL REFERENCES services(id),
     text_ta TEXT NOT NULL DEFAULT '', text_tanglish TEXT NOT NULL DEFAULT '', text_en TEXT NOT NULL DEFAULT '',
     sort_order INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE saved_checklists (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
     service_slug TEXT, title_snapshot TEXT NOT NULL DEFAULT '', items_json TEXT NOT NULL DEFAULT '[]',
     created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE trackers (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
     kind TEXT NOT NULL DEFAULT 'application', title TEXT NOT NULL, service_slug TEXT,
     office_name TEXT NOT NULL DEFAULT '', district TEXT NOT NULL DEFAULT '',
     reference_no TEXT NOT NULL DEFAULT '', applied_on TEXT, followup_on TEXT,
     status TEXT NOT NULL DEFAULT 'applied', notes TEXT NOT NULL DEFAULT '',
     created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE tracker_events (id TEXT PRIMARY KEY, tracker_id TEXT NOT NULL REFERENCES trackers(id),
     status TEXT NOT NULL, note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL)`,
  `CREATE TABLE community_reports (id TEXT PRIMARY KEY, user_id TEXT REFERENCES users(id),
     service_slug TEXT, district TEXT NOT NULL DEFAULT '', office_label TEXT NOT NULL DEFAULT '',
     experience_type TEXT NOT NULL DEFAULT 'other', days_taken INTEGER,
     summary TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'pending',
     created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE feedback (id TEXT PRIMARY KEY, user_id TEXT REFERENCES users(id),
     kind TEXT NOT NULL DEFAULT 'other', service_slug TEXT, report_id TEXT,
     message TEXT NOT NULL DEFAULT '', contact_email TEXT NOT NULL DEFAULT '',
     status TEXT NOT NULL DEFAULT 'new', created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
];
const TS = '2026-12-23T00:00:00.000Z';
function oldRows(password) {
  return [
    [`INSERT INTO schema_migrations VALUES (2, '${TS}')`],
    [`INSERT INTO users VALUES ('u1','Old User','old@test.example',$1,'user','tanglish','${TS}')`,
      [auth.hashPassword(password)]],
    // One existing service with old transliterated display text, hidden by admin.
    [`INSERT INTO services VALUES ('s1','income-certificate','certificates','OLD TA','Varumana Saandridhazh','OLD EN',
      'varumanam','old','old','old','old','OLD FEE','https://example.org/old','OLD DAYS',
      'https://example.org/old','OLD SRC','2026-01-01',0,0,'${TS}','${TS}')`],
    [`INSERT INTO service_documents VALUES ('d1','s1','OLD','Old doc','OLD','OLD','Old note','OLD',1,0)`],
    [`INSERT INTO saved_checklists VALUES ('c1','u1','income-certificate','My saved list',
      '[{"label":"Photo","mandatory":true,"done":true}]','${TS}','${TS}')`],
    [`INSERT INTO trackers VALUES ('t1','u1','application','My application','income-certificate',
      'e-Sevai centre','Madurai','REF-1','2026-12-20','2026-12-27','applied','keep me','${TS}','${TS}')`],
    [`INSERT INTO community_reports VALUES ('r1','u1','income-certificate','Madurai','Centre, Madurai',
      'good',3,'Went well','approved','${TS}','${TS}')`],
    [`INSERT INTO feedback VALUES ('f1','u1','correction','income-certificate',NULL,
      'Please check this','old@test.example','new','${TS}','${TS}')`],
  ];
}

async function start(options) {
  const srv = await createServer(options);
  await new Promise((resolve) => srv.listen(0, '127.0.0.1', resolve));
  return { srv, url: `http://127.0.0.1:${srv.address().port}` };
}
async function stop(srv) {
  if (srv.closeAllConnections) srv.closeAllConnections();
  await new Promise((resolve) => srv.close(resolve));
}
async function call(base, method, urlPath, { body, cookie } = {}) {
  const res = await fetch(base + urlPath, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* static */ }
  const setCookie = res.headers.get('set-cookie') || '';
  return { status: res.status, json, text, cookie: setCookie.split(';')[0] };
}

test('migration: existing SQLite database syncs catalogue, keeps user data', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sevaiready-lang-'));
  const dbPath = path.join(dir, 'app.db');
  const password = randPw();
  const { DatabaseSync } = require('node:sqlite');
  const raw = new DatabaseSync(dbPath);
  for (const stmt of OLD_DDL) raw.exec(stmt);
  for (const [sql, params] of oldRows(password)) {
    raw.prepare(sql.replace('$1', '?')).run(...(params || []));
  }
  raw.close();

  const adminPassword = randPw();
  let started = await start({
    dbPath, seedSampleData: false,
    adminEmail: 'admin@test.example', adminPassword,
  });
  try {
    const health = await call(started.url, 'GET', '/api/health');
    assert.equal(health.json.schemaVersion, 3);
    assert.equal(health.json.version, '1.3.0');

    // 17 newly inserted + income-certificate still hidden (is_active kept).
    const pub = await call(started.url, 'GET', '/api/services');
    assert.equal(pub.json.total, 17);
    const login = await call(started.url, 'POST', '/api/auth/login',
      { body: { email: 'old@test.example', password } });
    assert.equal(login.status, 200);
    assert.equal(login.json.user.lang_pref, 'en', 'legacy preference migrated');
    const cookie = login.cookie;

    const checklists = await call(started.url, 'GET', '/api/me/checklists', { cookie });
    assert.equal(checklists.json.checklists[0].title_snapshot, 'My saved list');
    const trackers = await call(started.url, 'GET', '/api/me/trackers', { cookie });
    assert.equal(trackers.json.trackers[0].notes, 'keep me');
    const reports = await call(started.url, 'GET', '/api/me/reports', { cookie });
    assert.equal(reports.json.reports[0].summary, 'Went well');
    const feedback = await call(started.url, 'GET', '/api/me/feedback', { cookie });
    assert.equal(feedback.json.feedback[0].message, 'Please check this');

    const adminLogin = await call(started.url, 'POST', '/api/auth/login',
      { body: { email: 'admin@test.example', password: adminPassword } });
    const adminCookie = adminLogin.cookie;
    const adminServices = await call(started.url, 'GET', '/api/admin/services', { cookie: adminCookie });
    assert.equal(adminServices.json.total, 18, 'missing services inserted by sync');
    const income = adminServices.json.services.find((s) => s.slug === 'income-certificate');
    assert.equal(income.title_en, 'Income Certificate');
    assert.equal(income.title_ta, 'வருமானச் சான்றிதழ்');
    assert.match(income.fee_text_en, /₹60/);
    assert.match(income.fee_text_ta, /₹60/);
    assert.equal(income.is_active, false, 'admin visibility choice preserved');
    assert.ok(!('title_tanglish' in income));

    // Admin edits after the sync must survive a restart (no re-sync).
    const edit = await call(started.url, 'PATCH', '/api/admin/services/income-certificate', {
      cookie: adminCookie,
      body: {
        fee_text_en: 'Edited charge ₹61 (test).', fee_text_ta: 'மாற்றிய கட்டணம் ₹61 (சோதனை).',
        fee_source_url: 'https://example.org/source', last_verified_at: '2026-12-23',
        is_active: true,
      },
    });
    assert.equal(edit.status, 200);
  } finally {
    await stop(started.srv);
  }

  started = await start({ dbPath, seedSampleData: false });
  try {
    const detail = await call(started.url, 'GET', '/api/services/income-certificate');
    assert.equal(detail.status, 200);
    assert.match(detail.json.service.fee_text_en, /Edited charge/);
    assert.match(detail.json.service.fee_text_ta, /மாற்றிய கட்டணம்/);
    assert.equal(detail.json.service.documents.length, 6, 'documents replaced by sync');
    assert.ok(detail.json.service.documents.every((d) => d.name_en && d.name_ta && !('name_tanglish' in d)));
  } finally {
    await stop(started.srv);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('migration: existing Postgres (pg-mem) database syncs catalogue, keeps user data', async () => {
  const { newDb } = require('pg-mem');
  const mem = newDb();
  const { Pool } = mem.adapters.createPg();
  const pool = new Pool();
  const password = randPw();
  for (const stmt of OLD_DDL) await pool.query(stmt);
  for (const [sql, params] of oldRows(password)) await pool.query(sql, params || []);

  const started = await start({ dbPool: pool, seedSampleData: false, closeDbOnClose: false });
  try {
    const health = await call(started.url, 'GET', '/api/health');
    assert.equal(health.json.dbMode, 'postgres');
    assert.equal(health.json.schemaVersion, 3);
    const pub = await call(started.url, 'GET', '/api/services');
    assert.equal(pub.json.total, 17);
    const tamilSearch = await call(started.url, 'GET',
      `/api/services?q=${encodeURIComponent('ரேஷன்')}`);
    assert.ok(tamilSearch.json.services.some((s) => s.slug === 'smart-ration-card-new'));
    const login = await call(started.url, 'POST', '/api/auth/login',
      { body: { email: 'old@test.example', password } });
    assert.equal(login.status, 200);
    assert.equal(login.json.user.lang_pref, 'en');
    const checklists = await call(started.url, 'GET', '/api/me/checklists', { cookie: login.cookie });
    assert.equal(checklists.json.checklists[0].title_snapshot, 'My saved list');
  } finally {
    await stop(started.srv);
    await pool.end();
  }
});

test('api language: search both languages, error codes, remembered preference', async () => {
  const started = await start({ dbPath: ':memory:', seedSampleData: false });
  try {
    for (const [q, slug] of [
      ['income certificate', 'income-certificate'],
      ['வருமானம்', 'income-certificate'],
      ['varumaanam', 'income-certificate'], // hidden keyword only
    ]) {
      const r = await call(started.url, 'GET', `/api/services?q=${encodeURIComponent(q)}`);
      assert.ok(r.json.services.some((s) => s.slug === slug), `search ${q}`);
      assert.ok(!JSON.stringify(r.json).includes('title_tanglish'));
    }
    const detail = await call(started.url, 'GET', '/api/services/income-certificate');
    assert.match(detail.json.service.fee_text_ta, /துறைக் கட்டணம் ₹0/);
    assert.match(detail.json.service.source_note_ta, /சரிபார்க்கப்பட்டது/);

    const bad = await call(started.url, 'POST', '/api/auth/login',
      { body: { email: 'nobody@test.example', password: randPw() } });
    assert.equal(bad.status, 401);
    assert.equal(bad.json.code, 'bad_credentials');
    assert.match(bad.json.error, /Email or password is wrong/);

    const reg = await call(started.url, 'POST', '/api/auth/register',
      { body: { name: 'Lang User', email: 'lang@test.example', password: randPw() } });
    assert.equal(reg.status, 201);
    assert.equal(reg.json.user.lang_pref, 'en', 'default language is English');
    const patched = await call(started.url, 'PATCH', '/api/auth/me',
      { body: { lang_pref: 'ta' }, cookie: reg.cookie });
    assert.equal(patched.json.user.lang_pref, 'ta', 'Tamil choice remembered on account');
  } finally {
    await stop(started.srv);
  }
});
