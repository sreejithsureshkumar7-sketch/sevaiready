# SevaiReady by CodeQor

**"Before you go to the service centre, go ready."**
**"சேவை மையத்துக்குச் செல்வதற்கு முன், தயாராகச் செல்லுங்கள்."**

**Complete project. Live at https://sevaiready-codeqor.onrender.com
(deployed by Sreejith himself, 23 Dec 2026, Render free + Neon free
Postgres). v1.3.0 plain service-utility redesign below (and the
v1.2.0 English/Tamil-only update) is local only — redeploy needs
Sreejith's approval; nothing here pushes/deploys by itself.**

Built 23 December 2026 by Sreejith's Full Stack Developer Company Team
(Manager: Muse; Project Manager, UI/UX Designer, Frontend, Backend,
Database, Developer and Testing teams). This is the company's second
project, after OfferCheck.
Owner corrections applied: no prototype, complete project only (complete
project only, no prototype) and UI/UX Designer team designs first,
Frontend builds to that design (see DESIGN.md).

Owner instruction for this project: solve a current, real-world problem
faced by common people / everyone — not a student-only problem.

## The problem chosen

**Common people in Tamil Nadu going to an e-Sevai / CSC centre or
government office without knowing exactly which documents to carry or
what the official charge is — so they get sent back for a missing paper,
make repeat trips, lose a day's wage, or quietly pay whatever extra
amount is asked because they do not know the official rate.**

- Who has it: workers, homemakers, elderly people, farmers, parents,
  shopkeepers — anyone who needs an income/community/nativity
  certificate, ration card, voter ID, Aadhaar/PAN service, driving
  licence work, patta/chitta, or who must complain about a consumer or
  electricity problem. That is effectively every household, repeatedly,
  across a lifetime.
- The three concrete harms SevaiReady attacks:
  1. **Document confusion → return trips.** Each service needs a
     different paper set; the list lives in official PDFs/FAQ pages
     that are hard to search on a cheap phone, in English-heavy text.
  2. **Not knowing the official charge → overcharging.** If you do not
     know the official rate, you cannot question an inflated quote or
     ask for a receipt with confidence.
  3. **No follow-up memory.** After applying, people forget the
     follow-up date, the reference number, and what the office asked
     for last time — so applications stall.
- **Safety rule:** SevaiReady is **not a government website**. It does
  not submit applications, take payments, or collect Aadhaar / PAN /
  OTP / bank details — anywhere, ever. It prepares you, shows the
  official charge with its source and checked date, and sends you to
  the official site or centre to actually apply.

### Evidence (researched 23 Dec 2026)

- **e-Sevai is the everyday front door, at state scale.** Tamil Nadu's
  official e-Sevai portal publishes the citizen service list with
  department charge and service charge per service (revenue-department
  certificates carry codes like REV-101/102/103/104) — this is the
  system common people actually queue at, and the list SevaiReady's
  catalog is sourced from:
  https://www.tnesevai.tn.gov.in/Citizen/EsevaiServiceList.html
- **Official charge vs what people report paying.** On that official
  list, revenue certificates (income/community/nativity/first
  graduate) are **department charge ₹0 + e-Sevai service charge ₹60**.
  A community guide to getting income/nativity/community certificates
  in Tamil Nadu reports private operators charging roughly
  **₹250–400** for the same work — treat that figure as an
  **unverified field claim** from that guide, not an official
  statistic; the point it evidences is the gap between the published
  ₹60 and what an uninformed person can be quoted:
  https://spiritofchennai.com/community-income-nativity-certificate-tamil-nadu-esevai/
- **Elderly users face a digital-literacy barrier.** HelpAge India's
  2025 national report on intergenerational dynamics, reported by The
  Hindu, highlights the need for better digital literacy support for
  older people — exactly the users most likely to be sent back from a
  centre or to depend on an intermediary:
  https://www.thehindu.com/news/national/tamil-nadu/helpage-indias-national-report-on-intergenerational-dynamics-highlights-need-for-better-bonds-more-digital-literacy/article69690337.ece

### Other common-people problems compared (and why not chosen)

| Problem | Evidence / source | Why not this project |
|---|---|---|
| Local fair-price / service-rate opacity (no rate card for everyday services) | Compared during research; no single official rate source exists to anchor a trustworthy catalog | Without an official source per price, the app would publish guesses — the opposite of the trust rule. e-Sevai charges *do* have an official list, so SevaiReady can show source + date. |
| MRP / packaged-goods overcharging | MRP is already printed on every pack by law | Thin added value: the information is already in the buyer's hand; a checker adds little. |
| Ration / welfare-scheme eligibility confusion | Parliamentary Q&A material on scheme coverage was reviewed during research: https://sansad.in/getFile/annex/269/AU1799_RR7aM8.pdf?source=pqars | Eligibility rules are household-specific and change with government orders; wrong eligibility advice can deny a family food/benefits. High harm if wrong — SevaiReady instead covers the *documents and process* for ration-card services, not eligibility verdicts. |
| Utility complaints (water/electricity) with no channel | Official channels already exist, e.g. Tamil Nadu's water-resources portal https://punal.tn.gov.in/ and department helplines | Building another complaint box duplicates official channels. SevaiReady instead *guides* people to the official complaint routes (consumer 1915 guidance, electricity complaint) and lets them track the follow-up. |
| Lost documents (what to do when a card/certificate is lost) | Real and common, but it is a subset of service guidance | Merged into SevaiReady as guidance inside the relevant services (duplicate licence, PAN reprint, Aadhaar download/PVC) instead of a separate project. |
| Rent / PG agreement problems | Common for tenants and students | Needs legal advice to solve safely; a wrong template can harm both sides. Deliberately avoided — that is LegalEase territory, not a readiness checklist. |

### Why it does not duplicate Sreejith's existing projects

- **OfferCheck** checks internship/training offer messages for fee-trap
  risk signals (student problem). SevaiReady is government-service
  readiness for everyone; no message scoring, no overlap.
- **Student Notes Hub / Student Attendance Check / Madha Attendance**
  are college tools for Madha students/staff. SevaiReady's audience is
  the general public and its data is the TN service catalog.
- **Arivu AI** is Sreejith's AI assistant/chatbot. SevaiReady is a
  structured catalog + checklist + tracker product, deliberately not a
  chatbot — answers come from sourced catalog rows, not generated text.
- **LegalEase** deals with legal documents. SevaiReady gives no legal
  advice and generates no legal documents; it prepares people for
  office visits and points to official links.

## Complete feature list (per team)

### UI/UX Designer Team (designed first — DESIGN.md)
- Full design specification before any code: principles (guest-first,
  max 3 taps to a checklist, icon + word never icon-only, ≥52px tap
  targets, 20px body text), language system (English | தமிழ் only,
  §2/§15), information architecture for 20 screens, user flows,
  text wireframes per screen, colour system with computed WCAG AA
  contrast ratios, typography/spacing/radius/shadow tokens, component
  specs, responsive breakpoints 360→1280, accessibility + print rules,
  exact CSS variable names (§10), copy tone guide with trilingual
  labels, exact disclaimer wording, and a Testing verification
  checklist (§12).

### Frontend Team (public/ — vanilla JS, no framework, no innerHTML)
- Guest-first SPA: home/search, service list, service detail with
  tickable document checklist (ticks persist on-device for guests),
  official-charge card with source link + checked date, red-flag card
  ("Asked for extra money?"), steps, common rejection reasons, where/how
  with official link, community reports preview, disclaimer.
- Bilingual UI (English | தமிழ் only) switching in place, remembered
  per device and per account; search works in English and Tamil
  script under either UI language (transliterated words exist only
  as hidden search keywords, never displayed).
- Read aloud (speech synthesis in the selected language, honest
  message when that voice is not available), Share (native share
  sheet / copy fallback),
  Print checklist (print stylesheet, one A4 sheet with ticks, charge,
  source, red-flag line, disclaimer).
- Auth screens with return-to (login asked only at save/track/report,
  then the action completes), dashboard (follow-ups due first, saved
  checklists, trackers, report status), saved-checklist screens,
  tracker list/add/edit/detail with status history, reports list /
  submit / my-reports / edit, account (profile, language, export,
  delete), help screen, admin screens (home, moderation queue,
  services list/edit, users), 404 screen, loading/empty/error/success
  states, bottom nav on mobile, skip link, aria-live announcements.
- Rendering is textContent-only (no `innerHTML` anywhere), so stored
  text can never become markup.

### Backend Team (server.js — node:http, zero dependencies)
- JSON API: health, categories, services search/filter, service
  detail, public stats; register/login/logout/me/profile-patch;
  checklists CRUD; trackers CRUD + dashboard + export; community
  reports (guest or logged-in submit, public approved list, my
  reports edit/delete); admin moderation, admin service edit
  (fee change requires source link in the same request), deactivate/
  reactivate, admin users/stats.
- Auth: scrypt password hashing with per-user salt, random session
  tokens in an HttpOnly SameSite=Lax cookie (only the token hash is
  stored), configurable session length, change-password revokes other
  sessions, delete-account with password confirmation.
- Hardening: static-file allowlist (only `/`, `/index.html`, `/app.js`,
  `/styles.css` — traversal and source paths 404), CSP + nosniff +
  frame-deny + referrer headers, cross-site Origin block on writes,
  32 KB body cap (413), JSON content-type enforcement (415), malformed
  JSON 400, per-IP rate limits (auth stricter than writes), input
  validation on every field, SQL parameterisation everywhere.

### Database Team (lib/db.js — node:sqlite)
- Schema v1 with migrations table: `users`, `sessions`, `services`,
  `service_documents`, `service_steps`, `service_mistakes`,
  `saved_checklists`, `trackers`, `tracker_events`,
  `community_reports`, plus indexes.
- Catalog seeded from `lib/catalog.js` only when the services table is
  empty, so admin edits are never overwritten by a restart.
- Secret hygiene in the data layer: report free text is redacted
  before insert (phone / email / Aadhaar-like 12-digit / PAN patterns
  replaced with `[phone removed]` etc.); tracker free text containing
  Aadhaar/PAN patterns is rejected by the API (400), never stored.
- Reports start `pending`; only `approved` are public; editing a
  report returns it to `pending`; deleting an account anonymises its
  reports ("Oru user") instead of deleting published experience.
- Optional clearly-labelled `[Sample]` reports (2 approved, 1 pending)
  seeded only when `SEED_SAMPLE_DATA=true` and the reports table is
  empty.

### Developer Team (lib/catalog.js + integration)
- Catalog of **18 Tamil Nadu services in 5 categories** (Certificates
  4, ID & Ration 8, Driving Licence 3, Land & Home 1, Complaints &
  Help 2), each with English and Tamil titles, hidden keywords for
  search, who/where guidance, ordered documents with
  mandatory flags, ordered steps, common mistakes, fee text,
  fee source URL, official URL, source note and last-verified date
  (2026-12-23). Fees are stated only where an official source states
  them (e.g. e-Sevai ₹60 revenue certificates, UIDAI PVC/update
  charges, Protean PAN charges, Parivahan licence fees); otherwise
  the fee text honestly tells the user to confirm on the official
  site/office and take a receipt — never a guessed charge.
- Search: exact/LIKE matching plus a token-prefix fallback (typing
  வருமானம் finds the வருமான keyword; multi-word queries match
  non-adjacently), with doubled-vowel normalisation for the hidden
  transliterated keywords ("varumaanam" and "varumanam" both find
  Income Certificate; the words themselves are never displayed).

### Testing Team (test/api.test.js)
- 28 automated tests, all passing (details below), plus a manual
  smoke run of the real server.

## v1.1.0 real-world upgrade (23 Dec 2026 evening)

Owner asked for a real-world-ready app and said SevaiReady's buttons
were all too big.
UI/UX Designer first (DESIGN.md §14), then Frontend/Backend/Database,
then Testing. No new paid/API-key service; DB change is one additive
table (schema v2), existing Neon data + 18-service catalogue untouched.

- **Buttons normal size (owner fix):** primary buttons 56px → **46px**
  (17px text, 10px/18px padding), chips/language/back/nav 52px →
  **44px**, inputs 56px → **48px**, bottom nav 68px → **60px**, body
  text 20px → **18px** (still readable), action grids 2-column on
  mobile. Six service actions now take ~154px height on a 390px phone
  instead of ~380px stacked. Accessibility kept: ≥44px targets,
  worded labels, focus ring, contrast unchanged.
- **First open:** static boot splash with a first-open wait message
  (Render free sleep) + not-government line in English and Tamil
  before JS loads;
  trust strip on home (not government / no payment / never ask
  Aadhaar-OTP / no login to browse); loading states carry the wake-up
  hint; offline errors say so plainly with retry.
- **Trust pages:** `#/privacy`, `#/terms`, `#/about` (CodeQor) in English and Tamil
  3 languages, linked from footer/help. No invented contact email —
  contact is the in-app feedback form.
- **Feedback/correction (real, moderated):** `#/feedback` guest or
  logged-in (wrong info / app problem / report problem / other),
  optional service + reply email, secrets redacted before storage,
  never public. Admin queue `#/admin/feedback` (new/read/resolved/
  delete). Service pages and report cards link into it — the old
  toast-only "report this" button is gone. Export includes own
  feedback; account delete anonymises it and clears the reply email.
- **Nearby centre finder:** type area/town → Google Maps search link
  (`google.com/maps/search`, no API key, no fake listings) on home,
  service detail and help; tracker detail links its saved office and
  shows a plain next-step line (overdue/today/need-document/done).
- **Share/print/SEO:** WhatsApp text refreshes with current ticks,
  separate Copy-link button, copy checklist text on saved checklists,
  print margins + hidden finder/nav, per-screen `<title>`, meta
  description, Open Graph/Twitter, canonical, theme-color, favicon.
- **PWA/offline:** installable manifest + 192/512/maskable icons,
  install card (real prompt or browser-menu steps), service worker
  caches the shell + catalogue GETs only (guides open offline after
  one online visit); auth/account/admin/writes are never cached;
  offline banner. `robots.txt` + `sitemap.xml` from the live host.
- **Security:** Permissions-Policy, COOP, HSTS (production/HTTPS),
  CSP worker/manifest/object-src, dedicated rate limits for reports
  (60/min) and feedback (30/min) with `Retry-After`, existing auth/
  write limits, 32 KB body cap and static allowlist kept.
- **Fee freshness:** charge card keeps amount + source + checked
  date, and warns that charges can change when the checked date is
  over 90 days old. No fee was changed or
  invented in this upgrade.

## v1.3.0 Plain service-utility redesign (23 Dec 2026 night)

Owner feedback: the apps look AI-made. UI/UX brief first
(DESIGN.md §16: reference analysis of real service/government
utility apps + design system), then Frontend. Visual language only —
all features, English | தமிழ், 18 services/fees, PWA offline and the
owner button sizes (primary 46px, chips/nav 44px, inputs 48px) are
unchanged. No backend/schema change.

- **One primary colour:** deep institutional green `#14532D`
  ("ready / go"; deliberately not official-portal blue, so nobody
  mistakes SevaiReady for a government site). Neutral greys do the
  rest: page `#F4F5F6`, white panels, `#1B1F23` text. Semantic
  colours (danger/warning/info/success) only where they mean
  something. The cream background, dark-green header band, yellow
  accents and orange money colour are removed.
- **Flat like a real utility:** white header with a thin green top
  rule and underline navigation, rectangular buttons/chips/badges
  (4–6px radius, no pills), 1px borders, no card shadows, no
  gradients/glow, alerts as pale panels with a thick left rule,
  charge shown as plain dark text on white, trust strip as a plain
  bordered text row, grey footer with underlined links, admin table
  with a grey header row. Inline SVG line icons only, no emoji.
- **Every screen** uses the same system: home/search, service
  detail/checklist, tracker, auth/account, reports/feedback, admin,
  Privacy/Terms/About, boot/offline/empty/error, print. App icon,
  PWA theme/background updated to the new palette. No dark mode
  existed and none was added.
- **Tests:** new design-scan test (no gradients/glow/emoji, old
  palette gone, single primary, radius 4–8px, 1px borders, button
  sizes unchanged). Result below.

## v1.2.0 English/Tamil-only language update (23 Dec 2026 night)

Owner instruction: full English and Tamil only, no Tanglish, no other
language. Change ONLY language — normal button sizes (46px primary
etc.), layout, flows and fees are unchanged. UI/UX brief first
(DESIGN.md §2 + §15), then Frontend/Backend/Database, then Testing.

- **Switcher:** `English | தமிழ்` only (header, footer, Register,
  Account), remembered on the device and the account. First visit:
  Tamil when the browser language is Tamil, otherwise English. A
  previously remembered Tanglish choice migrates to English (those
  users were reading Roman script) and is written back.
- **Every user-visible string** is full English in English mode and
  proper Tamil script in Tamil mode: screens, buttons, forms, server
  errors (stable error codes, shown in the selected language),
  loading/offline/boot, trust pages, feedback, tracker, admin
  labels, share/print text, page titles and meta. Proper nouns and
  official terms (SevaiReady, CodeQor, e-Sevai, Aadhaar, PAN, OTP,
  WhatsApp, Google Maps, literal portal labels) stay as names. The
  not-a-government-website line is in both languages.
- **All 18 services** are fully English + Tamil: titles, who,
  documents, steps, mistakes, charges, days and source labels
  (new additive `fee_text_en/ta`, `days_text_en/ta`,
  `source_note_en/ta` columns; schema v3). **No fee was invented or
  changed** — amounts, sources and checked dates are identical.
- **Search** works in English and Tamil script under either UI
  language. Transliterated words remain **only as hidden search
  keywords** in the catalogue data — never displayed, never a
  placeholder, never a language option. Read-aloud follows the
  selected language, with an honest message when that voice is
  missing.
- **Production catalogue sync:** on first boot of this build, a
  one-time version-gated sync (schema v3, single transaction)
  updates existing service rows and their documents/steps/mistakes
  with the new English/Tamil content, inserts any missing service,
  preserves each service's active/hidden state, and never touches
  user data (accounts, checklists, trackers, reports, feedback;
  only a legacy language-preference value migrates to English).
  Later restarts never overwrite admin edits. Schema change is
  additive only, so rolling back to the previous code is safe (it
  would show the English text stored in the legacy columns).
- **Audit:** `test/language.test.js` checks key completeness for
  every UI/trust/status string, English/Tamil script rules, no
  Tanglish toggle or display strings, catalogue completeness with
  identical fee amounts in both languages, and old-database
  migration on SQLite and Postgres (pg-mem) with user data intact.

## Architecture

```
common-people-project/
  DESIGN.md          UI/UX Designer Team — design system + screens + verification checklist
  README.md          This file
  server.js          Backend — node:http API, auth, validation, rate limits, security headers
  lib/catalog.js     Developer — 18 TN services, 5 categories, official-sourced fees
  lib/db.js          Database — node:sqlite, schema v1, seed, redaction, search/stats
  lib/auth.js        Backend — scrypt hashing, session tokens/cookies
  public/index.html  Frontend — app shell (header/main/footer/bottom nav, skip link)
  public/app.js      Frontend — vanilla JS SPA, textContent-only rendering
  public/styles.css  Frontend — DESIGN.md §10 tokens as CSS variables, print stylesheet
  test/api.test.js   Testing — node:test API + static + persistence tests
  package.json       Scripts: start / test. One dependency: pg (Postgres)
  render.yaml        Deploy — Render Blueprint (free, sevaiready-codeqor)
  Dockerfile         Deploy — Node 24 Alpine, non-root, port 4174
  .dockerignore      data/, *.db*, .env, node_modules/, test/
  DEPLOY.md          Deploy — English guide (Neon + Render, owner steps)
  .env.example       Configuration template (no real secrets)
  .gitignore         data/, *.db*, node_modules/, .env
  data/app.db        Runtime SQLite database (gitignored, created on start)
```

Node ≥22 built-ins (`node:http`, `node:sqlite`, `node:crypto`,
`node:test`, global `fetch`) plus one npm dependency, `pg`, for the
cloud Postgres adapter. Dual-adapter database, same as OfferCheck:
**`DATABASE_URL` set = Neon Postgres** (production; data survives
hosting sleep/restart), **unset = local SQLite file** (dev/test).
`GET /api/health` reports which one is live as `dbMode`
(`"postgres"` / `"sqlite"`).

## Database schema summary (v3)

- `users(id, name, email UNIQUE, password_hash, role user|admin, lang_pref, created_at)`
- `sessions(id, user_id FK, token_hash UNIQUE, created_at, expires_at)`
- `services(id, slug UNIQUE, category, title_ta/en, keywords,
  who_ta/en, where_ta/en, fee_text_en/ta, fee_source_url,
  days_text_en/ta, official_url, source_note_en/ta,
  last_verified_at, is_active, sort_order, …)` (legacy `*_tanglish`
  columns remain for compatibility, filled with the English text;
  never displayed)
- `service_documents(id, service_id FK, name_ta/en, note_ta/en,
  is_mandatory, sort_order)`
- `service_steps(id, service_id FK, text_ta/en, sort_order)`
- `service_mistakes(id, service_id FK, text_ta/en, sort_order)`
- `saved_checklists(id, user_id FK, service_slug, title_snapshot, items_json, …)`
- `trackers(id, user_id FK, kind application|complaint, title,
  service_slug, office_name, district, reference_no, applied_on,
  followup_on, status, notes, …)`
- `tracker_events(id, tracker_id FK, status, note, created_at)` — append-only history
- `community_reports(id, user_id FK NULL, service_slug, district,
  office_label, experience_type, days_taken, summary,
  status pending|approved|rejected, …)`
- `schema_migrations(version, applied_at)`

**Backup:** stop the server and copy `data/app.db` (plus `-wal`/`-shm`
if present), or use the in-app my-data JSON export. Restore = put the
file back and start the server; seeding/migrations re-run safely and
never overwrite admin edits.

## How to run (local)

```bash
cd ~/workspace/full-stack-developer-company/common-people-project
npm ci        # once — installs pg (Postgres adapter)
node server.js
```

Open **http://127.0.0.1:4174** (port busy? `PORT=4175 node server.js`).
Local default binds `127.0.0.1` only; set `HOST=0.0.0.0` on a host
(Render/Docker — `render.yaml` and the `Dockerfile` already do).
With no `DATABASE_URL` set, the local SQLite file `data/app.db` is
used and the 18-service catalogue seeds automatically on first start;
`GET /api/health` then reports `dbMode: "sqlite"`.

Optional config: copy `.env.example` to `.env` and set your own values:

- `DATABASE_URL` — Neon **pooled** connection string (host contains
  `-pooler`); set it and the app uses cloud Postgres instead of
  SQLite (`dbMode: "postgres"`). Real value only in the Render
  dashboard or a local `.env` — never in chat or GitHub.
- `SEED_SAMPLE_DATA=true` — seed the clearly-labelled `[Sample]`
  community reports on an empty database (leave `false` for a real
  launch database; production default in `render.yaml` is `false`).
- `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` — set by Sreejith
  in his own `.env` / Render dashboard to create the first admin
  account on start. **No admin password is hardcoded anywhere**;
  without these, no admin account exists.
- `PORT`, `HOST`, `NODE_ENV`, `DB_PATH`, `SESSION_DAYS` (default
  30), `COOKIE_SECURE` — see `.env.example`. Never commit a real
  `.env`.

## Tests

```bash
npm test
```

Result on 23 Dec 2026 (v1.3.0): **53 tests, 53 pass, 0 fail** (SQLite/API + Postgres pg-mem + language audit/migration + plain-utility design scan).
(`node --test test/api.test.js test/postgres.test.js test/language.test.js` — ephemeral port, in-memory DB via
`createServer` options, random test passwords, admin via options, no
real personal data.)

Covered: health + security headers; static allowlist + traversal 404;
catalog seed 18 services / 5 categories with every fee sourced;
search in English + Tamil (+ hidden transliterated keywords);
category+search; service detail documents/steps/mistakes ordered with
fee source for all 18 services; public stats; guest report redaction
(phone/email/Aadhaar-like/PAN stripped) + pending not public; report
validation; register validation + duplicate 409; login wrong 401 /
correct + me + profile + logout; protected routes guest 401 and
non-admin admin 403; checklist save/tick PATCH/cross-user
isolation/50-item max; tracker CRUD + status event history +
secret-pattern rejection 400 + dashboard `followups_due`; report flow
pending → admin approve → public → owner edit → pending hidden →
delete (plus reject and admin-delete paths); admin fee edit without
source rejected, with source ok, restored; deactivate hides from
public, reactivate restores; admin users/stats; change password
revokes other session; my-data export; delete account anonymises
reports; wrong input 400/413/415 + cross-origin Origin block;
SQL-injection-safe search; XSS payload inert + frontend no
`innerHTML` + every-button-wired static check (no
"coming soon"/TODO/placeholder wording in `public/`); design-token
match (CSS `:root` equals DESIGN.md §10, no hard-coded hex outside
`:root` except print `#fff`/`#000`); sample-seed labelling; and
persistence across a real server restart with a file database in a
temp directory.

**Bug found and fixed by Testing + Developer integration:** searching
the transliterated spelling "varumaanam" returned 0 services, because
the catalog keyword
is "varumanam". Fixed in `lib/db.js` search: the token-prefix fallback
now collapses doubled vowels (aa/ee/oo) on both the query and catalog
words, so "varumaanam"/"varumanam" and "saathi"/"sathi" spellings all
find their service. No test was weakened; the suite went 27/28 →
28/28.

Manual smoke test also passed (v1.3.0, both languages): temporary
SQLite database, `GET /` → 200 HTML with the English + Tamil boot
message, `GET /api/health` → version 1.3.0, schemaVersion 3,
`GET /api/services` → 18 services, English search
`q=income certificate` and Tamil search `q=வருமானம்` both find
income-certificate (hidden keyword `q=varumaanam` also still works);
clean shutdown, smoke database deleted afterwards.

## Deploy (live; v1.3.0 redeploy = owner approval next)

SevaiReady went live 23 Dec 2026 on the Render free + Neon free
Postgres route, deployed by Sreejith himself:
https://sevaiready-codeqor.onrender.com. The v1.2.0 language update
in this repo/ZIP is **not deployed yet** — Sreejith approves and redeploys
(push + Render deploy on his own system), then phone-checks. The
schema v3 change is additive columns plus the one-time catalogue
sync described above, so the existing Neon database and user data
keep working; rolling back to the old code is safe.
Full walkthrough: **DEPLOY.md**.

- **Route:** Render free web service (`render.yaml` Blueprint,
  service `sevaiready-codeqor`, `npm ci --omit=dev`, `npm start`,
  health check `/api/health`) + **Neon free Postgres** as the
  database — data lives in Neon, not on Render's filesystem, so
  accounts/checklists/trackers/reports survive free-tier sleep,
  restart and redeploy. A `Dockerfile` (Node 24 Alpine, non-root)
  is included as an alternative host path.
- **Second Neon project required:** Sreejith creates a new Neon
  project named `sevaiready` (Singapore, "Just Postgres" for now)
  and copies its **pooled** (`-pooler`) connection string. The
  OfferCheck database must **not** be reused.
- **Env:** `render.yaml` sets `NODE_ENV=production`, `HOST=0.0.0.0`,
  `COOKIE_SECURE=true`, `SEED_SAMPLE_DATA=false`, `SESSION_DAYS=30`
  automatically. Sreejith enters only the four `sync: false` values
  in the Render dashboard — `DATABASE_URL`, `ADMIN_NAME`,
  `ADMIN_EMAIL`, `ADMIN_PASSWORD` — never in chat or GitHub.
  Catalogue seeds automatically on first start; sample reports stay
  off in production.
- **GitHub:** repo `sevaiready`; Muse pushes only after his
  approval (`.env`, `data/*.db`, `node_modules` are gitignored).
- **Honest free limits:** Neon free 1 GB/project, 100 CU-hours/month,
  database sleeps when idle (data kept, first query slow); Render
  free sleeps after ~15 min idle, first open ~1 min. ₹0 — if a card
  is asked for, stop.
- **After deploy, verify before claiming live:** `/api/health`
  shows `dbMode: "postgres"`, homepage loads, search `income certificate` and `வருமானம்`
  find Income Certificate, register/login, save a checklist,
  tracker add/update, report + admin approve, data still there
  after a sleep — then Sreejith's phone checklist in DEPLOY.md.
- Still open at launch: re-verify every catalog fee/document list
  against its official source and update `last_verified_at` via the
  admin service editor; add a mail provider if forgot-password
  email is wanted (see honest limits).

## Honest limits

- **Not a government site.** No application submission, no payments,
  no Aadhaar/PAN/OTP collection. Applying always happens on the
  official site or at the centre, via the official link shown.
- **Fees and document lists can change.** Every charge shows its
  source and last-verified date (catalog verified 2026-12-23), and an
  admin can edit fee/source/date or deactivate a service — but users
  are told on-screen to verify once on the official site before going.
  Where no official fee was found, the app says so and asks the user
  to confirm and take a receipt, instead of guessing.
- **Community reports are user-reported, unverified** — moderated
  before publishing, labelled on every card, and never shown with the
  reporter's identity; they are experience, not proof about any centre.
- **No forgot-password email.** There is no mail provider configured,
  so there is deliberately **no dead "forgot password" button**:
  logged-in users can change password (other sessions are revoked);
  a locked-out user currently needs admin help. Adding email reset is
  a deploy-time decision.
- **Helpline numbers are not invented.** The help screen honestly says
  numbers are being checked before adding (per DESIGN.md §11.4);
  verified numbers with source + date are an admin/content task.
- **Read-aloud Tamil voice varies by device.** If the phone has no
  Tamil TTS voice, the app says so plainly instead of mangling Tamil
  in an English voice.
- **Phone visual check by Sreejith is pending.** Automated tests and
  the smoke run pass locally; how it feels on his phone (360px layout,
  Tamil rendering, tap targets, read-aloud) is not yet verified by
  him, and nothing here claims otherwise.

## Next decision for Sreejith

Approve the v1.2.0 redeploy (push + Render deploy, his own system),
then phone-check: English | தமிழ் switcher and remembered choice,
search in English and Tamil, button size feel, install/offline,
feedback submit + admin queue, centre finder Maps link. Optional
later: a public contact email for the About page, verified helpline
numbers, forgot-password email (needs a mail provider decision).
Nothing deploys without his word.
