'use strict';

// Database Team layer — one async interface, two adapters (mirrors OfferCheck):
//   * DATABASE_URL set  -> cloud Postgres (Neon free route; data survives
//     free-host sleep/restart/redeploy because it lives in Neon, not the host)
//   * DATABASE_URL unset -> local SQLite file (node:sqlite) for dev/tests
// SevaiReady by CodeQor: guest-first government-service readiness guide for
// common people in Tamil Nadu. NOT a government site. No submission, no
// payments, and no Aadhaar / PAN / OTP is ever stored: free-text reports are
// redacted before insert, and tracker secrets are rejected in server.js.
// The service catalogue is CORE content: it seeds from lib/catalog.js in
// every mode (including production) whenever the services table is empty.
// Schema v3 (English/Tamil-only language update) additionally runs a
// one-time, version-gated catalogue sync so existing production rows get
// the new English/Tamil content on deploy; after that, restarts never
// overwrite admin edits. User data is never touched by the sync (only a
// legacy language preference value is migrated). [Sample] reports seed
// only when seedSampleData is explicitly true and reports are empty.

const crypto = require('node:crypto');

const SCHEMA_VERSION = 3;

const TRACKER_STATUSES = ['applied', 'in_process', 'need_document', 'approved', 'rejected', 'completed'];
const TRACKER_KINDS = ['application', 'complaint'];
const EXPERIENCE_TYPES = ['extra_doc', 'extra_money', 'delay', 'good', 'other'];
const REPORT_STATUSES = ['pending', 'approved', 'rejected'];
const LANG_PREFS = ['ta', 'en'];
// Legacy preference from before the English/Tamil-only update. Those
// users were reading Roman script, so it migrates to English.
function normalizeLangPref(value) {
  return value === 'ta' ? 'ta' : 'en';
}
const FEEDBACK_KINDS = ['correction', 'app_problem', 'report_problem', 'other'];
const FEEDBACK_STATUSES = ['new', 'read', 'resolved'];

// ---------- secret redaction (reports) / detection (trackers) ----------
// Aadhaar-like: 12 digits, plain or grouped 4-4-4 with space/hyphen.
const AADHAAR_RE = /\b\d{4}[\s-]\d{4}[\s-]\d{4}\b|\b\d{12}\b/g;
const PAN_RE = /\b[A-Za-z]{5}\d{4}[A-Za-z]\b/g;
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const PHONE_RE = /(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/g;

function redact(text) {
  return String(text == null ? '' : text)
    .replace(EMAIL_RE, '[email removed]')
    .replace(AADHAAR_RE, '[number removed]')
    .replace(PAN_RE, '[number removed]')
    .replace(PHONE_RE, '[phone removed]');
}

// True if text contains an Aadhaar-like 12-digit sequence or a PAN pattern.
function containsSecret(text) {
  const s = String(text == null ? '' : text);
  return /\b\d{4}[\s-]\d{4}[\s-]\d{4}\b/.test(s) || /\b\d{12}\b/.test(s) || /\b[A-Za-z]{5}\d{4}[A-Za-z]\b/.test(s);
}

// ---------- catalog (written by the Catalog team as lib/catalog.js) ----------
function loadCatalog() {
  try {
    const catalog = require('./catalog');
    return {
      CATEGORIES: Array.isArray(catalog.CATEGORIES) ? catalog.CATEGORIES : [],
      SERVICES: Array.isArray(catalog.SERVICES) ? catalog.SERVICES : [],
    };
  } catch (err) {
    // Catalog not delivered yet: start with an empty catalogue. Because
    // seeding runs whenever the services table is empty, the real catalog
    // is picked up on the next start once lib/catalog.js exists.
    if (err && err.code === 'MODULE_NOT_FOUND' && /catalog/.test(String(err.message))) {
      return { CATEGORIES: [], SERVICES: [] };
    }
    throw err;
  }
}

function asText(value) {
  if (value == null) return '';
  if (Array.isArray(value)) return value.map((v) => String(v)).join(', ');
  return String(value);
}

function escapeLike(value) {
  return String(value).replace(/[%_\\]/g, '\\$&');
}

// Strictly increasing timestamps: replaces the old SQLite-only
// "ORDER BY created_at, rowid" tie-break (Postgres has no rowid), so
// tracker-event history and report ordering stay insertion-ordered even
// when several rows are written inside the same millisecond.
let lastTimestampMs = 0;
function now() {
  const ms = Math.max(Date.now(), lastTimestampMs + 1);
  lastTimestampMs = ms;
  return new Date(ms).toISOString();
}

const SAMPLE_REPORTS = [
  {
    district: 'Madurai',
    office_label: '[Sample] Example e-Sevai centre, Madurai',
    experience_type: 'extra_money',
    days_taken: 7,
    summary: '[Sample data] They asked for more than the official charge. When I asked for a receipt, they took the correct charge.',
    status: 'approved',
  },
  {
    district: 'Salem',
    office_label: '[Sample] Example taluk office, Salem',
    experience_type: 'delay',
    days_taken: 21,
    summary: '[Sample data] The certificate took 3 weeks. It was ready only after I followed up.',
    status: 'approved',
  },
  {
    district: 'Coimbatore',
    office_label: '[Sample] Example e-Sevai centre, Coimbatore',
    experience_type: 'good',
    days_taken: 3,
    summary: '[Sample data] I took all the documents ready. The work finished quickly and no extra money was asked.',
    status: 'pending',
  },
];

// Generic implementation over a tiny query executor so both dialects share
// behaviour exactly. `q(sql, params)` returns { rows, rowCount } with
// $1..$n placeholders (translated to ? for SQLite). `tx(fn)` runs fn(q)
// inside a transaction. The only dialect difference in queries is
// LIKE (SQLite, ASCII case-insensitive) vs ILIKE (Postgres).
function buildDb({ mode, q, tx, close, catalog }) {
  const cat = catalog || loadCatalog();
  const like = mode === 'postgres' ? 'ILIKE' : 'LIKE';
  // Backslash is Postgres' default LIKE escape character, so no ESCAPE
  // clause there (pg-mem cannot parse one); SQLite needs it spelled out.
  const escapeClause = mode === 'postgres' ? '' : " ESCAPE '\\'";
  const count = async (sql, params = []) => Number((await q(sql, params)).rows[0].c);

  // ---------- users & sessions ----------
  function publicUser(row) {
    if (!row) return null;
    return {
      id: row.id, name: row.name, email: row.email, role: row.role,
      lang_pref: normalizeLangPref(row.lang_pref), created_at: row.created_at,
    };
  }

  async function createUser({ name, email, passwordHash, role = 'user', langPref = 'en' }) {
    const id = crypto.randomUUID();
    const cleanEmail = String(email).trim().toLowerCase();
    await q(`
      INSERT INTO users (id, name, email, password_hash, role, lang_pref, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `, [id, name, cleanEmail, passwordHash, role,
      LANG_PREFS.includes(langPref) ? langPref : 'en', now()]);
    return getUserById(id);
  }

  async function getUserByEmail(email) {
    const { rows } = await q('SELECT * FROM users WHERE email = $1',
      [String(email).trim().toLowerCase()]);
    return rows[0] || null;
  }

  async function getUserById(id) {
    const { rows } = await q(
      'SELECT id, name, email, role, lang_pref, created_at FROM users WHERE id = $1', [id]);
    return rows[0] ? publicUser(rows[0]) : null;
  }

  async function updateUserProfile(userId, { name, langPref }) {
    const current = await getUserById(userId);
    if (!current) return null;
    await q('UPDATE users SET name = $1, lang_pref = $2 WHERE id = $3', [
      name != null ? name : current.name,
      langPref != null ? normalizeLangPref(langPref) : current.lang_pref,
      userId,
    ]);
    return getUserById(userId);
  }

  async function listUsers() {
    // LEFT JOIN aggregates (not correlated subqueries) so the same SQL
    // runs on SQLite, Postgres and pg-mem in tests.
    const { rows } = await q(`
      SELECT u.id, u.name, u.email, u.role, u.lang_pref, u.created_at,
        COALESCE(c.c, 0) AS checklist_count,
        COALESCE(t.c, 0) AS tracker_count,
        COALESCE(r.c, 0) AS report_count
      FROM users u
      LEFT JOIN (SELECT user_id, COUNT(*) AS c FROM saved_checklists GROUP BY user_id) c
        ON c.user_id = u.id
      LEFT JOIN (SELECT user_id, COUNT(*) AS c FROM trackers GROUP BY user_id) t
        ON t.user_id = u.id
      LEFT JOIN (SELECT user_id, COUNT(*) AS c FROM community_reports GROUP BY user_id) r
        ON r.user_id = u.id
      ORDER BY u.created_at ASC
    `);
    return rows.map((row) => ({
      ...publicUser(row),
      checklist_count: Number(row.checklist_count),
      tracker_count: Number(row.tracker_count),
      report_count: Number(row.report_count),
    }));
  }

  async function updatePassword(userId, passwordHash) {
    await q('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, userId]);
  }

  async function deleteUser(userId) {
    await tx(async (tq) => {
      await tq('DELETE FROM sessions WHERE user_id = $1', [userId]);
      await tq('DELETE FROM saved_checklists WHERE user_id = $1', [userId]);
      await tq(`
        DELETE FROM tracker_events WHERE tracker_id IN (SELECT id FROM trackers WHERE user_id = $1)
      `, [userId]);
      await tq('DELETE FROM trackers WHERE user_id = $1', [userId]);
      // Published/pending reports stay, anonymised (shown as "A user").
      await tq('UPDATE community_reports SET user_id = NULL, updated_at = $1 WHERE user_id = $2',
        [now(), userId]);
      // Feedback stays for fixing wrong info, anonymised + reply email cleared.
      await tq('UPDATE feedback SET user_id = NULL, contact_email = $1, updated_at = $2 WHERE user_id = $3',
        ['', now(), userId]);
      await tq('DELETE FROM users WHERE id = $1', [userId]);
    });
  }

  async function createSession(userId, tokenHash, expiresAt) {
    const id = crypto.randomUUID();
    await q('INSERT INTO sessions (id, user_id, token_hash, created_at, expires_at) VALUES ($1, $2, $3, $4, $5)',
      [id, userId, tokenHash, now(), expiresAt]);
    return id;
  }

  async function getSessionUser(tokenHash) {
    const { rows } = await q(`
      SELECT u.id, u.name, u.email, u.role, u.lang_pref, u.created_at,
             s.id AS session_id, s.expires_at
      FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = $1
    `, [tokenHash]);
    const row = rows[0];
    if (!row) return null;
    if (new Date(row.expires_at).getTime() < Date.now()) {
      await q('DELETE FROM sessions WHERE id = $1', [row.session_id]);
      return null;
    }
    return { ...publicUser(row), sessionId: row.session_id };
  }

  async function deleteSession(tokenHash) {
    await q('DELETE FROM sessions WHERE token_hash = $1', [tokenHash]);
  }

  async function deleteOtherSessions(userId, keepTokenHash) {
    await q('DELETE FROM sessions WHERE user_id = $1 AND token_hash <> $2', [userId, keepTokenHash]);
  }

  // ---------- services / categories ----------
  function serviceRow(r) {
    if (!r) return null;
    const out = {
      id: r.id, slug: r.slug, category: r.category,
      title_ta: r.title_ta, title_en: r.title_en,
      keywords: r.keywords, who_ta: r.who_ta, who_en: r.who_en,
      where_ta: r.where_ta, where_en: r.where_en,
      // fee_text/days_text/source_note are legacy aliases of the English
      // text, kept for older clients; the UI uses *_en / *_ta.
      fee_text: r.fee_text_en || r.fee_text,
      fee_text_en: r.fee_text_en || r.fee_text, fee_text_ta: r.fee_text_ta || '',
      fee_source_url: r.fee_source_url,
      days_text: r.days_text_en || r.days_text,
      days_text_en: r.days_text_en || r.days_text, days_text_ta: r.days_text_ta || '',
      official_url: r.official_url,
      source_note: r.source_note_en || r.source_note,
      source_note_en: r.source_note_en || r.source_note,
      source_note_ta: r.source_note_ta || '',
      last_verified_at: r.last_verified_at,
      is_active: Number(r.is_active) === 1, sort_order: Number(r.sort_order),
      created_at: r.created_at, updated_at: r.updated_at,
    };
    if (r.document_count != null) {
      out.document_count = Number(r.document_count);
      out.documents_count = Number(r.document_count);
    }
    return out;
  }

  async function listCategories() {
    const counts = {};
    for (const row of (await q(
      'SELECT category, COUNT(*) AS c FROM services WHERE is_active = 1 GROUP BY category'
    )).rows) counts[row.category] = Number(row.c);

    const seen = new Set();
    const categories = [];
    const push = (slug, meta = {}) => {
      if (!slug || seen.has(slug)) return;
      seen.add(slug);
      const categoryCount = counts[slug] || 0;
      const ta = meta.title_ta || meta.name_ta || meta.label_ta || '';
      const en = meta.title_en || meta.name_en || meta.label_en || meta.name || meta.label || slug;
      categories.push({
        slug, id: slug,
        title_ta: ta, title_en: en,
        name_ta: ta, name_en: en,
        label_ta: ta, label_en: en,
        icon: meta.icon || '',
        service_count: categoryCount, count: categoryCount,
      });
    };

    for (const entry of cat.CATEGORIES) {
      if (typeof entry === 'string') push(entry, { title_en: entry });
      else if (entry && typeof entry === 'object') {
        push(entry.slug || entry.id || entry.key || entry.category, entry);
      }
    }
    // Any category present on services but missing from the catalog list.
    for (const row of (await q(
      'SELECT DISTINCT category FROM services WHERE is_active = 1 ORDER BY category ASC'
    )).rows) push(row.category);
    return categories;
  }

  async function listServices({ q: search = '', category = '', includeInactive = false } = {}) {
    const where = [];
    const params = [];
    const ph = () => `$${params.length + 1}`;
    if (!includeInactive) where.push('s.is_active = 1');
    if (category) { where.push(`s.category = ${ph()}`); params.push(category); }
    if (search) {
      const pattern = `%${escapeLike(search)}%`;
      const fields = ['title_ta', 'title_en', 'keywords', 'slug', 'category'];
      const clauses = fields.map((field) => {
        const placeholder = ph();
        params.push(pattern);
        return `s.${field} ${like} ${placeholder}${escapeClause}`;
      });
      where.push(`(${clauses.join(' OR ')})`);
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const { rows } = await q(`
      SELECT s.*,
        COALESCE(dc.c, 0) AS document_count
      FROM services s
      LEFT JOIN (SELECT service_id, COUNT(*) AS c FROM service_documents GROUP BY service_id) dc
        ON dc.service_id = s.id ${whereSql}
      ORDER BY s.sort_order ASC, s.title_en ASC
    `, params);
    if (!search) return rows.map(serviceRow);

    // Token-prefix fallback merged in: typing "வருமானம்" should find the
    // service whose keyword is "வருமான", and "varumanam certificate" should
    // match even when the words are not adjacent. Every query word must
    // prefix-match (or be prefixed by) some word in the searchable fields.
    // Transliterated spelling in the hidden keywords varies in doubled
    // vowels ("varumaanam" typed for "varumanam"): collapse aa/ee/oo on
    // both sides so either spelling finds the service. This runs in JS
    // over the (small) catalogue, so it behaves identically on SQLite
    // and Postgres — no dialect-specific text functions involved.
    const normWord = (w) => w.replace(/aa+/g, 'a').replace(/ee+/g, 'e').replace(/oo+/g, 'o');
    const tokens = String(search).toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u)
      .filter((t) => t.length >= 3).map(normWord);
    if (tokens.length === 0) return rows.map(serviceRow);
    const seen = new Set(rows.map((r) => r.id));
    const extraWhere = [];
    const extraParams = [];
    if (!includeInactive) extraWhere.push('s.is_active = 1');
    if (category) { extraWhere.push('s.category = $1'); extraParams.push(category); }
    const candidates = (await q(`
      SELECT s.*,
        COALESCE(dc.c, 0) AS document_count
      FROM services s
      LEFT JOIN (SELECT service_id, COUNT(*) AS c FROM service_documents GROUP BY service_id) dc
        ON dc.service_id = s.id ${extraWhere.length ? `WHERE ${extraWhere.join(' AND ')}` : ''}
      ORDER BY s.sort_order ASC, s.title_en ASC
    `, extraParams)).rows;
    for (const row of candidates) {
      if (seen.has(row.id)) continue;
      const words = [row.title_ta, row.title_en, row.keywords, row.slug, row.category]
        .join(' ').toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean).map(normWord);
      const matches = tokens.every((token) => words.some(
        (word) => word.startsWith(token) || (word.length >= 3 && token.startsWith(word)),
      ));
      if (matches) { rows.push(row); seen.add(row.id); }
    }
    rows.sort((a, b) => (Number(a.sort_order) - Number(b.sort_order))
      || String(a.title_en).localeCompare(String(b.title_en)));
    return rows.map(serviceRow);
  }

  async function getServiceBySlug(slug, { includeInactive = false } = {}) {
    const { rows } = await q(`
      SELECT s.*,
        COALESCE(dc.c, 0) AS document_count
      FROM services s
      LEFT JOIN (SELECT service_id, COUNT(*) AS c FROM service_documents GROUP BY service_id) dc
        ON dc.service_id = s.id WHERE s.slug = $1 ${includeInactive ? '' : 'AND s.is_active = 1'}
    `, [slug]);
    const row = rows[0];
    if (!row) return null;
    const service = serviceRow(row);
    service.documents = (await q(`
      SELECT id, name_ta, name_en, note_ta, note_en, is_mandatory, sort_order
      FROM service_documents WHERE service_id = $1 ORDER BY sort_order ASC, id ASC
    `, [row.id])).rows.map((d) => ({ ...d, is_mandatory: Number(d.is_mandatory) === 1, sort_order: Number(d.sort_order) }));
    service.steps = (await q(`
      SELECT id, text_ta, text_en, sort_order
      FROM service_steps WHERE service_id = $1 ORDER BY sort_order ASC, id ASC
    `, [row.id])).rows.map((s) => ({ ...s, sort_order: Number(s.sort_order) }));
    service.mistakes = (await q(`
      SELECT id, text_ta, text_en, sort_order
      FROM service_mistakes WHERE service_id = $1 ORDER BY sort_order ASC, id ASC
    `, [row.id])).rows.map((m) => ({ ...m, sort_order: Number(m.sort_order) }));
    return service;
  }

  async function serviceExists(slug) {
    if (!slug) return false;
    const { rows } = await q('SELECT id FROM services WHERE slug = $1', [slug]);
    return rows.length > 0;
  }

  async function updateServiceAdmin(slug, fields) {
    const { rows } = await q('SELECT * FROM services WHERE slug = $1', [slug]);
    const current = rows[0];
    if (!current) return null;
    const next = { ...current };
    for (const key of ['fee_text_en', 'fee_text_ta', 'fee_source_url',
      'days_text_en', 'days_text_ta', 'official_url', 'last_verified_at']) {
      if (fields[key] !== undefined) next[key] = fields[key];
    }
    // Legacy single-field aliases map to the English text.
    if (fields.fee_text !== undefined && fields.fee_text_en === undefined) next.fee_text_en = fields.fee_text;
    if (fields.days_text !== undefined && fields.days_text_en === undefined) next.days_text_en = fields.days_text;
    if (fields.is_active !== undefined) next.is_active = fields.is_active ? 1 : 0;
    await q(`
      UPDATE services SET fee_text = $1, fee_text_en = $2, fee_text_ta = $3,
        fee_source_url = $4, days_text = $5, days_text_en = $6, days_text_ta = $7,
        official_url = $8, last_verified_at = $9, is_active = $10, updated_at = $11
      WHERE slug = $12
    `, [next.fee_text_en || '', next.fee_text_en || '', next.fee_text_ta || '',
      next.fee_source_url, next.days_text_en || '', next.days_text_en || '',
      next.days_text_ta || '', next.official_url,
      next.last_verified_at, Number(next.is_active), now(), slug]);
    return getServiceBySlug(slug, { includeInactive: true });
  }

  // ---------- saved checklists ----------
  function checklistRow(r) {
    let items = [];
    try { items = typeof r.items_json === 'string' ? JSON.parse(r.items_json) : r.items_json; } catch { items = []; }
    return {
      id: r.id, user_id: r.user_id, service_slug: r.service_slug,
      title_snapshot: r.title_snapshot, items,
      created_at: r.created_at, updated_at: r.updated_at,
    };
  }

  async function createChecklist(userId, { serviceSlug, titleSnapshot, items }) {
    const id = crypto.randomUUID();
    const ts = now();
    await q(`
      INSERT INTO saved_checklists (id, user_id, service_slug, title_snapshot, items_json, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `, [id, userId, serviceSlug || null, titleSnapshot, JSON.stringify(items), ts, ts]);
    return getChecklist(userId, id);
  }

  async function listChecklists(userId, limit = 100) {
    const safeLimit = Math.max(1, Math.min(200, Number(limit) || 100));
    const { rows } = await q(
      'SELECT * FROM saved_checklists WHERE user_id = $1 ORDER BY updated_at DESC LIMIT $2',
      [userId, safeLimit]);
    return rows.map(checklistRow);
  }

  async function getChecklist(userId, checklistId) {
    const { rows } = await q('SELECT * FROM saved_checklists WHERE id = $1 AND user_id = $2',
      [checklistId, userId]);
    return rows[0] ? checklistRow(rows[0]) : null;
  }

  async function updateChecklist(userId, checklistId, { serviceSlug, titleSnapshot, items }) {
    const current = await getChecklist(userId, checklistId);
    if (!current) return null;
    await q(`
      UPDATE saved_checklists SET service_slug = $1, title_snapshot = $2, items_json = $3, updated_at = $4
      WHERE id = $5 AND user_id = $6
    `, [
      serviceSlug !== undefined ? serviceSlug : current.service_slug,
      titleSnapshot !== undefined ? titleSnapshot : current.title_snapshot,
      JSON.stringify(items !== undefined ? items : current.items),
      now(), checklistId, userId,
    ]);
    return getChecklist(userId, checklistId);
  }

  async function deleteChecklist(userId, checklistId) {
    const { rowCount } = await q('DELETE FROM saved_checklists WHERE id = $1 AND user_id = $2',
      [checklistId, userId]);
    return rowCount > 0;
  }

  // ---------- trackers ----------
  function trackerRow(r) {
    return {
      id: r.id, user_id: r.user_id, kind: r.kind, title: r.title,
      service_slug: r.service_slug, office_name: r.office_name, district: r.district,
      reference_no: r.reference_no, applied_on: r.applied_on, followup_on: r.followup_on,
      status: r.status, notes: r.notes,
      created_at: r.created_at, updated_at: r.updated_at,
    };
  }

  async function addTrackerEvent(tq, trackerId, status, note) {
    await tq('INSERT INTO tracker_events (id, tracker_id, status, note, created_at) VALUES ($1, $2, $3, $4, $5)',
      [crypto.randomUUID(), trackerId, status, note || '', now()]);
  }

  async function listTrackerEvents(trackerId) {
    const { rows } = await q(
      'SELECT id, tracker_id, status, note, created_at FROM tracker_events WHERE tracker_id = $1 ORDER BY created_at ASC',
      [trackerId]);
    return rows;
  }

  async function createTracker(userId, fields) {
    const id = crypto.randomUUID();
    const ts = now();
    await tx(async (tq) => {
      await tq(`
        INSERT INTO trackers (id, user_id, kind, title, service_slug, office_name, district,
          reference_no, applied_on, followup_on, status, notes, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      `, [id, userId, fields.kind, fields.title, fields.service_slug || null,
        fields.office_name || '', fields.district || '', fields.reference_no || '',
        fields.applied_on || null, fields.followup_on || null, fields.status,
        fields.notes || '', ts, ts]);
      await addTrackerEvent(tq, id, fields.status, fields.notes || '');
    });
    return getTracker(userId, id, { withEvents: true });
  }

  async function listTrackers(userId, limit = 100) {
    const safeLimit = Math.max(1, Math.min(200, Number(limit) || 100));
    const { rows } = await q(
      'SELECT * FROM trackers WHERE user_id = $1 ORDER BY updated_at DESC LIMIT $2',
      [userId, safeLimit]);
    return rows.map(trackerRow);
  }

  async function getTracker(userId, trackerId, { withEvents = false } = {}) {
    const { rows } = await q('SELECT * FROM trackers WHERE id = $1 AND user_id = $2',
      [trackerId, userId]);
    if (!rows[0]) return null;
    const tracker = trackerRow(rows[0]);
    if (withEvents) tracker.events = await listTrackerEvents(trackerId);
    return tracker;
  }

  async function updateTracker(userId, trackerId, fields) {
    const current = await getTracker(userId, trackerId);
    if (!current) return null;
    const next = { ...current };
    for (const key of ['kind', 'title', 'service_slug', 'office_name', 'district',
      'reference_no', 'applied_on', 'followup_on', 'status', 'notes']) {
      if (fields[key] !== undefined) next[key] = fields[key];
    }
    const statusChanged = next.status !== current.status;
    await tx(async (tq) => {
      await tq(`
        UPDATE trackers SET kind = $1, title = $2, service_slug = $3, office_name = $4,
          district = $5, reference_no = $6, applied_on = $7, followup_on = $8,
          status = $9, notes = $10, updated_at = $11
        WHERE id = $12 AND user_id = $13
      `, [next.kind, next.title, next.service_slug || null, next.office_name || '',
        next.district || '', next.reference_no || '', next.applied_on || null,
        next.followup_on || null, next.status, next.notes || '', now(), trackerId, userId]);
      if (statusChanged) {
        await addTrackerEvent(tq, trackerId, next.status,
          fields.event_note !== undefined ? fields.event_note : (next.notes || ''));
      }
    });
    return getTracker(userId, trackerId, { withEvents: true });
  }

  async function deleteTracker(userId, trackerId) {
    const current = await getTracker(userId, trackerId);
    if (!current) return false;
    await tx(async (tq) => {
      await tq('DELETE FROM tracker_events WHERE tracker_id = $1', [trackerId]);
      await tq('DELETE FROM trackers WHERE id = $1 AND user_id = $2', [trackerId, userId]);
    });
    return true;
  }

  // ---------- dashboard / export ----------
  async function dashboard(userId) {
    const today = new Date().toISOString().slice(0, 10);
    const counts = {
      checklists: await count('SELECT COUNT(*) AS c FROM saved_checklists WHERE user_id = $1', [userId]),
      trackers: await count('SELECT COUNT(*) AS c FROM trackers WHERE user_id = $1', [userId]),
      reports: await count('SELECT COUNT(*) AS c FROM community_reports WHERE user_id = $1', [userId]),
      pending_reports: await count(
        "SELECT COUNT(*) AS c FROM community_reports WHERE user_id = $1 AND status = 'pending'",
        [userId]),
      approved_reports: await count(
        "SELECT COUNT(*) AS c FROM community_reports WHERE user_id = $1 AND status = 'approved'",
        [userId]),
    };
    const followupsDue = (await q(`
      SELECT * FROM trackers
      WHERE user_id = $1 AND followup_on IS NOT NULL AND followup_on <> ''
        AND followup_on <= $2 AND status NOT IN ('approved', 'rejected', 'completed')
      ORDER BY followup_on ASC
    `, [userId, today])).rows.map(trackerRow);
    counts.followups_due = followupsDue.length;
    return {
      counts,
      followups_due: followupsDue,
      recent_checklists: await listChecklists(userId, 5),
      recent_trackers: await listTrackers(userId, 5),
    };
  }

  async function exportUserData(userId) {
    const trackers = [];
    for (const tracker of await listTrackers(userId, 200)) {
      trackers.push({ ...tracker, events: await listTrackerEvents(tracker.id) });
    }
    return {
      exported_at: now(),
      user: await getUserById(userId),
      checklists: await listChecklists(userId, 200),
      trackers,
      reports: await listMyReports(userId),
      feedback: await listMyFeedback(userId),
    };
  }

  // ---------- community reports ----------
  function reportRow(r, { includeUser = false } = {}) {
    const out = {
      id: r.id, service_slug: r.service_slug, district: r.district,
      office_label: r.office_label, experience_type: r.experience_type,
      days_taken: r.days_taken == null ? null : Number(r.days_taken),
      summary: r.summary, status: r.status,
      created_at: r.created_at, updated_at: r.updated_at,
      note: 'User-reported, unverified',
    };
    if (includeUser) {
      out.user_id = r.user_id || null;
      if (r.reporter_name !== undefined) out.reporter_name = r.reporter_name || null;
      if (r.reporter_email !== undefined) out.reporter_email = r.reporter_email || null;
    }
    return out;
  }

  async function getReportById(id, { includeUser = false } = {}) {
    const { rows } = await q(`
      SELECT r.*, u.name AS reporter_name, u.email AS reporter_email
      FROM community_reports r LEFT JOIN users u ON u.id = r.user_id
      WHERE r.id = $1
    `, [id]);
    return rows[0] ? reportRow(rows[0], { includeUser }) : null;
  }

  async function insertReport({ userId = null, serviceSlug, district, officeLabel, experienceType, daysTaken, summary }) {
    const id = crypto.randomUUID();
    const ts = now();
    await q(`
      INSERT INTO community_reports (id, user_id, service_slug, district, office_label,
        experience_type, days_taken, summary, status, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending', $9, $10)
    `, [id, userId, serviceSlug || null, district,
      redact(officeLabel || '').slice(0, 120), experienceType,
      daysTaken == null ? null : daysTaken,
      redact(summary || '').slice(0, 1000), ts, ts]);
    return getReportById(id, { includeUser: true });
  }

  async function listReports({ service = '', district = '', q: search = '', status = 'approved', page = 1, limit = 20, includeUser = false } = {}) {
    const safeLimit = Math.max(1, Math.min(50, Math.floor(Number(limit)) || 20));
    const safePage = Math.max(1, Math.floor(Number(page)) || 1);
    const offset = (safePage - 1) * safeLimit;
    const where = [];
    const params = [];
    const ph = () => `$${params.length + 1}`;
    if (status) { where.push(`r.status = ${ph()}`); params.push(status); }
    if (service) { where.push(`r.service_slug = ${ph()}`); params.push(service); }
    if (district) {
      where.push(`r.district ${like} ${ph()}${escapeClause}`);
      params.push(`%${escapeLike(district)}%`);
    }
    if (search) {
      const pattern = `%${escapeLike(search)}%`;
      const fields = ['summary', 'office_label', 'district', 'service_slug'];
      const clauses = fields.map((field) => {
        const placeholder = ph();
        params.push(pattern);
        return `r.${field} ${like} ${placeholder}${escapeClause}`;
      });
      where.push(`(${clauses.join(' OR ')})`);
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const total = await count(
      `SELECT COUNT(*) AS c FROM community_reports r ${whereSql}`, params);
    const { rows } = await q(`
      SELECT r.*, u.name AS reporter_name, u.email AS reporter_email
      FROM community_reports r LEFT JOIN users u ON u.id = r.user_id
      ${whereSql} ORDER BY r.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `, [...params, safeLimit, offset]);
    return {
      reports: rows.map((r) => reportRow(r, { includeUser })),
      total, page: safePage, limit: safeLimit,
    };
  }

  async function listMyReports(userId) {
    const { rows } = await q(
      'SELECT * FROM community_reports WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]);
    return rows.map((r) => reportRow(r, { includeUser: true }));
  }

  async function updateMyReport(userId, reportId, fields) {
    const { rows } = await q('SELECT * FROM community_reports WHERE id = $1 AND user_id = $2',
      [reportId, userId]);
    const row = rows[0];
    if (!row) return null;
    const next = {
      service_slug: fields.service_slug !== undefined ? fields.service_slug : row.service_slug,
      district: fields.district !== undefined ? fields.district : row.district,
      office_label: fields.office_label !== undefined
        ? redact(fields.office_label).slice(0, 120) : row.office_label,
      experience_type: fields.experience_type !== undefined ? fields.experience_type : row.experience_type,
      days_taken: fields.days_taken !== undefined ? fields.days_taken : row.days_taken,
      summary: fields.summary !== undefined ? redact(fields.summary).slice(0, 1000) : row.summary,
    };
    // Editing sends the report back to moderation.
    await q(`
      UPDATE community_reports SET service_slug = $1, district = $2, office_label = $3,
        experience_type = $4, days_taken = $5, summary = $6, status = 'pending', updated_at = $7
      WHERE id = $8 AND user_id = $9
    `, [next.service_slug || null, next.district, next.office_label, next.experience_type,
      next.days_taken == null ? null : Number(next.days_taken), next.summary, now(), reportId, userId]);
    return getReportById(reportId, { includeUser: true });
  }

  async function deleteMyReport(userId, reportId) {
    const { rowCount } = await q('DELETE FROM community_reports WHERE id = $1 AND user_id = $2',
      [reportId, userId]);
    return rowCount > 0;
  }

  async function setReportStatus(reportId, status) {
    const { rowCount } = await q(
      'UPDATE community_reports SET status = $1, updated_at = $2 WHERE id = $3',
      [status, now(), reportId]);
    return rowCount > 0 ? getReportById(reportId, { includeUser: true }) : null;
  }

  async function deleteReport(reportId) {
    const { rowCount } = await q('DELETE FROM community_reports WHERE id = $1', [reportId]);
    return rowCount > 0;
  }

  // ---------- feedback / corrections (never public) ----------
  function feedbackRow(r, { includeUser = false } = {}) {
    const out = {
      id: r.id, kind: r.kind, service_slug: r.service_slug, report_id: r.report_id,
      message: r.message, status: r.status,
      created_at: r.created_at, updated_at: r.updated_at,
    };
    if (includeUser) {
      out.user_id = r.user_id || null;
      out.contact_email = r.contact_email || '';
      if (r.reporter_name !== undefined) out.reporter_name = r.reporter_name || null;
      if (r.reporter_email !== undefined) out.reporter_email = r.reporter_email || null;
    }
    return out;
  }

  async function getFeedbackById(id, { includeUser = false } = {}) {
    const { rows } = await q(`
      SELECT f.*, u.name AS reporter_name, u.email AS reporter_email
      FROM feedback f LEFT JOIN users u ON u.id = f.user_id
      WHERE f.id = $1
    `, [id]);
    return rows[0] ? feedbackRow(rows[0], { includeUser }) : null;
  }

  async function insertFeedback({ userId = null, kind, serviceSlug = null, reportId = null, message, contactEmail = '' }) {
    const id = crypto.randomUUID();
    const ts = now();
    await q(`
      INSERT INTO feedback (id, user_id, kind, service_slug, report_id, message,
        contact_email, status, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'new', $8, $9)
    `, [id, userId, FEEDBACK_KINDS.includes(kind) ? kind : 'other',
      serviceSlug || null, reportId || null,
      redact(message || '').slice(0, 1000),
      String(contactEmail || '').trim().toLowerCase().slice(0, 254), ts, ts]);
    return getFeedbackById(id, { includeUser: true });
  }

  async function listFeedback({ status = '', page = 1, limit = 50 } = {}) {
    const safeLimit = Math.max(1, Math.min(50, Math.floor(Number(limit)) || 50));
    const safePage = Math.max(1, Math.floor(Number(page)) || 1);
    const offset = (safePage - 1) * safeLimit;
    const where = status ? 'WHERE f.status = $1' : '';
    const params = status ? [status] : [];
    const total = await count(`SELECT COUNT(*) AS c FROM feedback f ${where}`, params);
    const { rows } = await q(`
      SELECT f.*, u.name AS reporter_name, u.email AS reporter_email
      FROM feedback f LEFT JOIN users u ON u.id = f.user_id
      ${where} ORDER BY f.created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `, [...params, safeLimit, offset]);
    return {
      feedback: rows.map((r) => feedbackRow(r, { includeUser: true })),
      total, page: safePage, limit: safeLimit,
    };
  }

  async function listMyFeedback(userId) {
    const { rows } = await q(
      'SELECT * FROM feedback WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
    return rows.map((r) => feedbackRow(r));
  }

  async function setFeedbackStatus(feedbackId, status) {
    const { rowCount } = await q(
      'UPDATE feedback SET status = $1, updated_at = $2 WHERE id = $3',
      [status, now(), feedbackId]);
    return rowCount > 0 ? getFeedbackById(feedbackId, { includeUser: true }) : null;
  }

  async function deleteFeedback(feedbackId) {
    const { rowCount } = await q('DELETE FROM feedback WHERE id = $1', [feedbackId]);
    return rowCount > 0;
  }

  // ---------- stats ----------
  async function publicStats() {
    const services = await count('SELECT COUNT(*) AS c FROM services WHERE is_active = 1');
    const categories = (await listCategories()).filter((c) => c.service_count > 0).length;
    const approvedReports = await count(
      "SELECT COUNT(*) AS c FROM community_reports WHERE status = 'approved'");
    return {
      services, services_count: services,
      categories, categories_count: categories,
      approved_reports: approvedReports, approved_reports_count: approvedReports,
    };
  }

  async function adminStats() {
    const byStatus = { pending: 0, approved: 0, rejected: 0 };
    for (const row of (await q(
      'SELECT status, COUNT(*) AS c FROM community_reports GROUP BY status'
    )).rows) byStatus[row.status] = Number(row.c);
    return {
      users: await count('SELECT COUNT(*) AS c FROM users'),
      services: await count('SELECT COUNT(*) AS c FROM services'),
      active_services: await count('SELECT COUNT(*) AS c FROM services WHERE is_active = 1'),
      inactive_services: await count('SELECT COUNT(*) AS c FROM services WHERE is_active = 0'),
      categories: (await listCategories()).length,
      checklists: await count('SELECT COUNT(*) AS c FROM saved_checklists'),
      trackers: await count('SELECT COUNT(*) AS c FROM trackers'),
      reports: byStatus.pending + byStatus.approved + byStatus.rejected,
      reports_by_status: byStatus,
      pending_reports: byStatus.pending,
      approved_reports: byStatus.approved,
      rejected_reports: byStatus.rejected,
      feedback: await count('SELECT COUNT(*) AS c FROM feedback'),
      feedback_new: await count("SELECT COUNT(*) AS c FROM feedback WHERE status = 'new'"),
    };
  }

  return {
    mode,
    createUser, getUserByEmail, getUserById, updateUserProfile, listUsers,
    updatePassword, deleteUser,
    createSession, getSessionUser, deleteSession, deleteOtherSessions,
    listCategories, listServices, getServiceBySlug, serviceExists, updateServiceAdmin,
    createChecklist, listChecklists, getChecklist, updateChecklist, deleteChecklist,
    createTracker, listTrackers, getTracker, updateTracker, deleteTracker, listTrackerEvents,
    dashboard, exportUserData,
    insertReport, getReportById, listReports, listMyReports, updateMyReport,
    deleteMyReport, setReportStatus, deleteReport,
    insertFeedback, getFeedbackById, listFeedback, listMyFeedback,
    setFeedbackStatus, deleteFeedback,
    publicStats, adminStats,
    schemaVersion: SCHEMA_VERSION,
    close,
  };
}

// ---------- schema (identical DDL on SQLite and Postgres) ----------
const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS schema_migrations (
     version INTEGER PRIMARY KEY,
     applied_at TEXT NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS users (
     id TEXT PRIMARY KEY,
     name TEXT NOT NULL,
     email TEXT NOT NULL UNIQUE,
     password_hash TEXT NOT NULL,
     role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin')),
     lang_pref TEXT NOT NULL DEFAULT 'en' CHECK (lang_pref IN ('ta','en')),
     created_at TEXT NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS sessions (
     id TEXT PRIMARY KEY,
     user_id TEXT NOT NULL REFERENCES users(id),
     token_hash TEXT NOT NULL UNIQUE,
     created_at TEXT NOT NULL,
     expires_at TEXT NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS services (
     id TEXT PRIMARY KEY,
     slug TEXT NOT NULL UNIQUE,
     category TEXT NOT NULL DEFAULT '',
     title_ta TEXT NOT NULL DEFAULT '',
     title_tanglish TEXT NOT NULL DEFAULT '',
     title_en TEXT NOT NULL DEFAULT '',
     keywords TEXT NOT NULL DEFAULT '',
     who_ta TEXT NOT NULL DEFAULT '',
     who_en TEXT NOT NULL DEFAULT '',
     where_ta TEXT NOT NULL DEFAULT '',
     where_en TEXT NOT NULL DEFAULT '',
     fee_text TEXT NOT NULL DEFAULT '',
     fee_text_en TEXT NOT NULL DEFAULT '',
     fee_text_ta TEXT NOT NULL DEFAULT '',
     fee_source_url TEXT NOT NULL DEFAULT '',
     days_text TEXT NOT NULL DEFAULT '',
     days_text_en TEXT NOT NULL DEFAULT '',
     days_text_ta TEXT NOT NULL DEFAULT '',
     official_url TEXT NOT NULL DEFAULT '',
     source_note TEXT NOT NULL DEFAULT '',
     source_note_en TEXT NOT NULL DEFAULT '',
     source_note_ta TEXT NOT NULL DEFAULT '',
     last_verified_at TEXT NOT NULL DEFAULT '',
     is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
     sort_order INTEGER NOT NULL DEFAULT 0,
     created_at TEXT NOT NULL,
     updated_at TEXT NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS service_documents (
     id TEXT PRIMARY KEY,
     service_id TEXT NOT NULL REFERENCES services(id),
     name_ta TEXT NOT NULL DEFAULT '',
     name_tanglish TEXT NOT NULL DEFAULT '',
     name_en TEXT NOT NULL DEFAULT '',
     note_ta TEXT NOT NULL DEFAULT '',
     note_tanglish TEXT NOT NULL DEFAULT '',
     note_en TEXT NOT NULL DEFAULT '',
     is_mandatory INTEGER NOT NULL DEFAULT 1 CHECK (is_mandatory IN (0,1)),
     sort_order INTEGER NOT NULL DEFAULT 0
   )`,
  `CREATE TABLE IF NOT EXISTS service_steps (
     id TEXT PRIMARY KEY,
     service_id TEXT NOT NULL REFERENCES services(id),
     text_ta TEXT NOT NULL DEFAULT '',
     text_tanglish TEXT NOT NULL DEFAULT '',
     text_en TEXT NOT NULL DEFAULT '',
     sort_order INTEGER NOT NULL DEFAULT 0
   )`,
  `CREATE TABLE IF NOT EXISTS service_mistakes (
     id TEXT PRIMARY KEY,
     service_id TEXT NOT NULL REFERENCES services(id),
     text_ta TEXT NOT NULL DEFAULT '',
     text_tanglish TEXT NOT NULL DEFAULT '',
     text_en TEXT NOT NULL DEFAULT '',
     sort_order INTEGER NOT NULL DEFAULT 0
   )`,
  `CREATE TABLE IF NOT EXISTS saved_checklists (
     id TEXT PRIMARY KEY,
     user_id TEXT NOT NULL REFERENCES users(id),
     service_slug TEXT,
     title_snapshot TEXT NOT NULL DEFAULT '',
     items_json TEXT NOT NULL DEFAULT '[]',
     created_at TEXT NOT NULL,
     updated_at TEXT NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS trackers (
     id TEXT PRIMARY KEY,
     user_id TEXT NOT NULL REFERENCES users(id),
     kind TEXT NOT NULL DEFAULT 'application' CHECK (kind IN ('application','complaint')),
     title TEXT NOT NULL,
     service_slug TEXT,
     office_name TEXT NOT NULL DEFAULT '',
     district TEXT NOT NULL DEFAULT '',
     reference_no TEXT NOT NULL DEFAULT '',
     applied_on TEXT,
     followup_on TEXT,
     status TEXT NOT NULL DEFAULT 'applied'
       CHECK (status IN ('applied','in_process','need_document','approved','rejected','completed')),
     notes TEXT NOT NULL DEFAULT '',
     created_at TEXT NOT NULL,
     updated_at TEXT NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS tracker_events (
     id TEXT PRIMARY KEY,
     tracker_id TEXT NOT NULL REFERENCES trackers(id),
     status TEXT NOT NULL,
     note TEXT NOT NULL DEFAULT '',
     created_at TEXT NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS community_reports (
     id TEXT PRIMARY KEY,
     user_id TEXT REFERENCES users(id),
     service_slug TEXT,
     district TEXT NOT NULL DEFAULT '',
     office_label TEXT NOT NULL DEFAULT '',
     experience_type TEXT NOT NULL DEFAULT 'other'
       CHECK (experience_type IN ('extra_doc','extra_money','delay','good','other')),
     days_taken INTEGER,
     summary TEXT NOT NULL DEFAULT '',
     status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
     created_at TEXT NOT NULL,
     updated_at TEXT NOT NULL
   )`,
  'CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)',
  'CREATE INDEX IF NOT EXISTS idx_services_category ON services(category, is_active)',
  'CREATE INDEX IF NOT EXISTS idx_service_documents_service ON service_documents(service_id, sort_order)',
  'CREATE INDEX IF NOT EXISTS idx_service_steps_service ON service_steps(service_id, sort_order)',
  'CREATE INDEX IF NOT EXISTS idx_service_mistakes_service ON service_mistakes(service_id, sort_order)',
  'CREATE INDEX IF NOT EXISTS idx_checklists_user ON saved_checklists(user_id, updated_at)',
  'CREATE INDEX IF NOT EXISTS idx_trackers_user ON trackers(user_id, updated_at)',
  'CREATE INDEX IF NOT EXISTS idx_tracker_events_tracker ON tracker_events(tracker_id, created_at)',
  'CREATE INDEX IF NOT EXISTS idx_reports_status ON community_reports(status, created_at)',
  'CREATE INDEX IF NOT EXISTS idx_reports_service ON community_reports(service_slug, status)',
  'CREATE INDEX IF NOT EXISTS idx_reports_user ON community_reports(user_id)',
  // v2 (additive): correction/feedback inbox. CREATE IF NOT EXISTS only,
  // so existing Neon data and the 18-service catalogue are untouched.
  `CREATE TABLE IF NOT EXISTS feedback (
     id TEXT PRIMARY KEY,
     user_id TEXT REFERENCES users(id),
     kind TEXT NOT NULL DEFAULT 'other'
       CHECK (kind IN ('correction','app_problem','report_problem','other')),
     service_slug TEXT,
     report_id TEXT,
     message TEXT NOT NULL DEFAULT '',
     contact_email TEXT NOT NULL DEFAULT '',
     status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','read','resolved')),
     created_at TEXT NOT NULL,
     updated_at TEXT NOT NULL
   )`,
  'CREATE INDEX IF NOT EXISTS idx_feedback_status ON feedback(status, created_at)',
  'CREATE INDEX IF NOT EXISTS idx_feedback_user ON feedback(user_id)',
];

// Multi-row insert in chunks: the whole catalogue is 4 statements instead
// of ~250 single-row round-trips, so first boot against Neon is fast.
async function bulkInsert(tq, table, columns, rows) {
  const chunkSize = 50;
  for (let start = 0; start < rows.length; start += chunkSize) {
    const chunk = rows.slice(start, start + chunkSize);
    const params = [];
    const tuples = chunk.map((row) => {
      const placeholders = row.map((value) => {
        params.push(value);
        return `$${params.length}`;
      });
      return `(${placeholders.join(', ')})`;
    });
    await tq(
      `INSERT INTO ${table} (${columns.join(', ')}) VALUES ${tuples.join(', ')}`, params);
  }
}

// Catalogue row values shared by seed and the v3 sync. Legacy columns
// (title_tanglish, fee_text, days_text, source_note, *_tanglish) are
// filled with the English text so older code/rollback never displays
// transliterated Tamil; the current UI reads only *_en / *_ta.
function catalogServiceValues(svc, index, ts) {
  return [
    String(svc.slug), asText(svc.category),
    asText(svc.title_ta), asText(svc.title_en), asText(svc.title_en),
    asText(svc.keywords), asText(svc.who_ta), asText(svc.who_en),
    asText(svc.where_ta), asText(svc.where_en),
    asText(svc.fee_text_en), asText(svc.fee_text_en), asText(svc.fee_text_ta),
    asText(svc.fee_source_url),
    asText(svc.days_text_en), asText(svc.days_text_en), asText(svc.days_text_ta),
    asText(svc.official_url),
    asText(svc.source_note_en), asText(svc.source_note_en), asText(svc.source_note_ta),
    asText(svc.last_verified_at), index, ts,
  ];
}
const SERVICE_CONTENT_COLUMNS = [
  'slug', 'category', 'title_ta', 'title_tanglish', 'title_en', 'keywords',
  'who_ta', 'who_en', 'where_ta', 'where_en',
  'fee_text', 'fee_text_en', 'fee_text_ta', 'fee_source_url',
  'days_text', 'days_text_en', 'days_text_ta', 'official_url',
  'source_note', 'source_note_en', 'source_note_ta',
  'last_verified_at', 'sort_order', 'updated_at',
];

async function insertCatalogChildren(tq, serviceId, svc) {
  const documentRows = (Array.isArray(svc.documents) ? svc.documents : []).map((doc, i) => [
    crypto.randomUUID(), serviceId,
    asText(doc.name_ta), asText(doc.name_en), asText(doc.name_en),
    asText(doc.note_ta), asText(doc.note_en), asText(doc.note_en),
    doc.is_mandatory === false || doc.is_mandatory === 0 ? 0 : 1, i]);
  const stepRows = (Array.isArray(svc.steps) ? svc.steps : []).map((step, i) => [
    crypto.randomUUID(), serviceId,
    asText(step.text_ta), asText(step.text_en), asText(step.text_en), i]);
  const mistakeRows = (Array.isArray(svc.mistakes) ? svc.mistakes : []).map((mistake, i) => [
    crypto.randomUUID(), serviceId,
    asText(mistake.text_ta), asText(mistake.text_en), asText(mistake.text_en), i]);
  await bulkInsert(tq, 'service_documents',
    ['id', 'service_id', 'name_ta', 'name_tanglish', 'name_en',
      'note_ta', 'note_tanglish', 'note_en', 'is_mandatory', 'sort_order'],
    documentRows);
  await bulkInsert(tq, 'service_steps',
    ['id', 'service_id', 'text_ta', 'text_tanglish', 'text_en', 'sort_order'],
    stepRows);
  await bulkInsert(tq, 'service_mistakes',
    ['id', 'service_id', 'text_ta', 'text_tanglish', 'text_en', 'sort_order'],
    mistakeRows);
}

// Seed the catalog into the DB only when the services table is empty.
// Returns how many services were seeded (0 when already populated).
async function seedCatalog(q, tx, services) {
  if (!Array.isArray(services) || services.length === 0) return 0;
  const { rows } = await q('SELECT COUNT(*) AS c FROM services');
  if (Number(rows[0].c) > 0) return 0;
  const ts = now();
  const valid = services.filter((svc) => svc && svc.slug);
  await tx(async (tq) => {
    for (const [index, svc] of valid.entries()) {
      const serviceId = crypto.randomUUID();
      await bulkInsert(tq, 'services',
        ['id', ...SERVICE_CONTENT_COLUMNS, 'is_active', 'created_at'],
        [[serviceId, ...catalogServiceValues(svc, index, ts), 1, ts]]);
      await insertCatalogChildren(tq, serviceId, svc);
    }
  });
  return valid.length;
}

// One-time catalogue sync (schema v3, English/Tamil-only update): update
// every existing catalogue service row in place with the new English/
// Tamil content and replace its documents/steps/mistakes, insert any
// missing service, and leave is_active, created_at and ALL user data
// (users, sessions, checklists, trackers, reports, feedback) untouched.
// Services present in the DB but not in the catalogue are left alone.
async function syncCatalog(tq, services) {
  if (!Array.isArray(services)) return;
  const ts = now();
  for (const [index, svc] of services.entries()) {
    if (!svc || !svc.slug) continue;
    const values = catalogServiceValues(svc, index, ts);
    const existing = (await tq('SELECT id FROM services WHERE slug = $1', [String(svc.slug)])).rows[0];
    let serviceId;
    if (existing) {
      serviceId = existing.id;
      const assignments = SERVICE_CONTENT_COLUMNS
        .map((col, i) => `${col} = $${i + 1}`).join(', ');
      await tq(`UPDATE services SET ${assignments} WHERE id = $${values.length + 1}`,
        [...values, serviceId]);
      await tq('DELETE FROM service_documents WHERE service_id = $1', [serviceId]);
      await tq('DELETE FROM service_steps WHERE service_id = $1', [serviceId]);
      await tq('DELETE FROM service_mistakes WHERE service_id = $1', [serviceId]);
    } else {
      serviceId = crypto.randomUUID();
      await bulkInsert(tq, 'services',
        ['id', ...SERVICE_CONTENT_COLUMNS, 'is_active', 'created_at'],
        [[serviceId, ...values, 1, ts]]);
    }
    await insertCatalogChildren(tq, serviceId, svc);
  }
}

// Additive v3 columns for databases created before the language update.
const V3_COLUMNS = ['fee_text_en', 'fee_text_ta', 'days_text_en',
  'days_text_ta', 'source_note_en', 'source_note_ta'];
async function ensureV3Columns(q, mode) {
  let existing;
  if (mode === 'postgres') {
    existing = new Set((await q(
      "SELECT column_name FROM information_schema.columns WHERE table_name = 'services'"
    )).rows.map((r) => r.column_name));
  } else {
    existing = new Set((await q('PRAGMA table_info(services)')).rows.map((r) => r.name));
  }
  for (const col of V3_COLUMNS) {
    if (!existing.has(col)) {
      await q(`ALTER TABLE services ADD COLUMN ${col} TEXT NOT NULL DEFAULT ''`);
    }
  }
}

// Clearly-labelled [Sample] reports, only when seedSampleData is on and the
// reports table is empty: 2 approved + 1 pending (shows moderation states).
async function seedSamples(q) {
  const { rows } = await q('SELECT COUNT(*) AS c FROM community_reports');
  if (Number(rows[0].c) > 0) return;
  const first = await q(
    'SELECT slug FROM services WHERE is_active = 1 ORDER BY sort_order ASC LIMIT 1');
  const serviceSlug = first.rows[0] ? first.rows[0].slug : null;
  for (const s of SAMPLE_REPORTS) {
    const ts = now();
    await q(`
      INSERT INTO community_reports (id, user_id, service_slug, district, office_label,
        experience_type, days_taken, summary, status, created_at, updated_at)
      VALUES ($1, NULL, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    `, [crypto.randomUUID(), serviceSlug, s.district, s.office_label,
      s.experience_type, s.days_taken, s.summary, s.status, ts, ts]);
  }
}

async function recordMigrationAndSeed(q, tx, { seedSampleData, catalog, mode }) {
  await ensureV3Columns(q, mode);
  const applied = new Set((await q('SELECT version FROM schema_migrations')).rows
    .map((r) => Number(r.version)));
  const seeded = await seedCatalog(q, tx, catalog.SERVICES);
  if (!applied.has(SCHEMA_VERSION)) {
    // First boot of the English/Tamil-only build against an existing
    // database: bring catalogue content up to date in one transaction,
    // migrate any legacy language preference, then record v3 so later
    // restarts never overwrite admin edits. A freshly seeded database
    // already has the new content, so the sync is skipped there.
    await tx(async (tq) => {
      if (seeded === 0) await syncCatalog(tq, catalog.SERVICES);
      await tq("UPDATE users SET lang_pref = 'en' WHERE lang_pref NOT IN ('ta', 'en')");
      await tq(
        'INSERT INTO schema_migrations (version, applied_at) VALUES ($1, $2) ON CONFLICT (version) DO NOTHING',
        [SCHEMA_VERSION, now()]);
    });
  }
  if (seedSampleData) await seedSamples(q);
}

// ---------- SQLite adapter (local dev / tests) ----------
// Returns immediately like before; await db.ready (createDb does) before
// serving so migration + catalogue seed have completed.
function openDb(dbPath, { seedSampleData = false, catalog = null } = {}) {
  const { DatabaseSync } = require('node:sqlite');
  const raw = new DatabaseSync(dbPath);
  if (dbPath !== ':memory:') raw.exec('PRAGMA journal_mode = WAL;');
  raw.exec('PRAGMA busy_timeout = 5000;');
  raw.exec('PRAGMA foreign_keys = ON;');
  for (const stmt of SCHEMA_STATEMENTS) raw.exec(stmt);

  const toSqlite = (sql) => sql.replace(/\$\d+/g, '?');
  const q = async (sql, params = []) => {
    const stmt = raw.prepare(toSqlite(sql));
    if (/^\s*(SELECT|WITH|PRAGMA)/i.test(sql)) {
      const rows = stmt.all(...params);
      return { rows, rowCount: rows.length };
    }
    const info = stmt.run(...params);
    return { rows: [], rowCount: Number(info.changes) };
  };
  const tx = async (fn) => {
    raw.exec('BEGIN');
    try {
      const out = await fn(q);
      raw.exec('COMMIT');
      return out;
    } catch (err) {
      raw.exec('ROLLBACK');
      throw err;
    }
  };

  const cat = catalog || loadCatalog();
  const db = buildDb({ mode: 'sqlite', q, tx, close: async () => raw.close(), catalog: cat });
  db.ready = recordMigrationAndSeed(q, tx, { seedSampleData, catalog: cat, mode: 'sqlite' });
  return db;
}

// ---------- Postgres adapter (Neon cloud route) ----------
function postgresSsl(connectionString) {
  try {
    const url = new URL(connectionString);
    const host = url.hostname;
    if (host === 'localhost' || host === '127.0.0.1') return false;
    // Neon (and any remote Postgres) requires TLS. The connection string
    // copied from Neon already carries sslmode=require.
    return { rejectUnauthorized: true };
  } catch {
    return { rejectUnauthorized: true };
  }
}

async function openPostgresDb({ connectionString, pool: injectedPool, seedSampleData = false, catalog = null } = {}) {
  let pool = injectedPool;
  let ownPool = false;
  if (!pool) {
    if (!connectionString) throw new Error('DATABASE_URL is not set.');
    let parsed;
    try {
      parsed = new URL(connectionString);
    } catch {
      // Never echo the connection string: it contains the password.
      throw new Error('DATABASE_URL format is wrong. Paste the Neon pooled connection string exactly as given.');
    }
    if (!/^postgres(ql)?:$/.test(parsed.protocol)) {
      throw new Error('DATABASE_URL must start with postgresql:// (Neon connection string).');
    }
    // We set SSL explicitly below; drop sslmode from the string so the pg
    // driver does not print its sslmode-alias security warning on every start.
    parsed.searchParams.delete('sslmode');
    const { Pool } = require('pg');
    pool = new Pool({
      connectionString: parsed.toString(),
      ssl: postgresSsl(connectionString),
      max: 5, // free-tier friendly: Neon pooled endpoint + small app pool
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });
    ownPool = true;
    pool.on('error', (err) => {
      console.error('Database pool error:', err.code || 'unknown');
    });
  }

  const q = async (sql, params = []) => {
    const res = await pool.query(sql, params);
    return { rows: res.rows, rowCount: res.rowCount == null ? res.rows.length : res.rowCount };
  };
  const tx = async (fn) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const tq = async (sql, params = []) => {
        const res = await client.query(sql, params);
        return { rows: res.rows, rowCount: res.rowCount == null ? res.rows.length : res.rowCount };
      };
      const out = await fn(tq);
      await client.query('COMMIT');
      return out;
    } catch (err) {
      try { await client.query('ROLLBACK'); } catch { /* already rolled back */ }
      throw err;
    } finally {
      client.release();
    }
  };

  try {
    // Idempotent migration: only create what is missing, so every restart
    // against the same Neon database is safe and admin edits survive.
    const existing = new Set(
      (await pool.query(
        "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'"
      )).rows.map((r) => r.table_name));
    for (const stmt of SCHEMA_STATEMENTS) {
      const tableMatch = stmt.match(/CREATE TABLE IF NOT EXISTS (\w+)/);
      if (tableMatch && existing.has(tableMatch[1])) continue;
      await pool.query(stmt);
    }
    const cat = catalog || loadCatalog();
    await recordMigrationAndSeed(q, tx, { seedSampleData, catalog: cat, mode: 'postgres' });
  } catch (err) {
    if (ownPool) { try { await pool.end(); } catch { /* ignore */ } }
    throw err;
  }

  const db = buildDb({
    mode: 'postgres',
    q,
    tx,
    close: async () => { await pool.end(); },
    catalog: catalog || loadCatalog(),
  });
  db.ready = Promise.resolve();
  return db;
}

// ---------- mode selection ----------
// DATABASE_URL set (or a pool injected by tests) -> Postgres (cloud, data safe).
// Otherwise -> local SQLite file. Sample seed only when explicitly true;
// the catalogue seeds when empty and syncs once at schema v3.
async function createDb(options = {}) {
  const seedSampleData = options.seedSampleData === true;
  const connectionString = options.databaseUrl || process.env.DATABASE_URL || '';
  if (options.dbPool || connectionString) {
    return openPostgresDb({
      connectionString,
      pool: options.dbPool,
      seedSampleData,
      catalog: options.catalog || null,
    });
  }
  const db = openDb(options.dbPath || ':memory:', {
    seedSampleData,
    catalog: options.catalog || null,
  });
  await db.ready;
  return db;
}

module.exports = {
  openDb, openPostgresDb, createDb, redact, containsSecret, loadCatalog, SCHEMA_VERSION,
  TRACKER_STATUSES, TRACKER_KINDS, EXPERIENCE_TYPES, REPORT_STATUSES, LANG_PREFS,
  FEEDBACK_KINDS, FEEDBACK_STATUSES,
};
