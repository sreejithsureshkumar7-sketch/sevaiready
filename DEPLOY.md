# SevaiReady — Cloud Database Free Route Deploy Guide

Status: **LIVE** — https://sevaiready-codeqor.onrender.com
(23 Dec 2026, Sreejith neeye deploy pannina, **Render free app +
Neon free Postgres**). **v1.1.0 real-world upgrade** (buttons normal
size, Privacy/Terms/About, feedback/correction, centre finder, PWA
install + offline guide, share/copy-link) local-la ready — redeploy
panna un approval venum, push + Render deploy un **own system**-la
dhaan. Pudhu paid service edhuvum illa; database-la pudhu `feedback`
table mattum add aagum (additive), pazhaya data + 18 services safe.

## Eppadi work aagum

- App (website) **Render free**-la run aagum.
- Database **Neon free Postgres**-la irukum. Render sleep/restart/redeploy
  aanaalum **accounts, saved checklists, trackers, reports delete
  aagadhu** — data Neon-la safe.
- `DATABASE_URL` set panna app automatic-a Postgres use pannum.
  Set pannala-na local SQLite use aagum (computer-la test panna).
- Health check `/api/health` la `dbMode: "postgres"` nu theriyum.
- 18-service catalogue first start-la automatic-a seed aagum.
  Sample reports production-la off (`SEED_SAMPLE_DATA=false`) —
  real launch database-la sample data varadhu.
- **SevaiReady government website illa.** Application submit, payment,
  OTP, Aadhaar collection edhuvum illa. Idhu documents checklist +
  official charge (source-oda) + steps guide mattum dhaan; apply
  pandradhu official site / centre-la dhaan.

## Free limits (honest-a)

- **Neon free:** 1 GB storage/project, 100 CU-hours/month, use
  pannala-na database sleep aagum (data delete aagadhu, first query
  konjam slow). SevaiReady size-ku idhu podhum.
- **Render free:** 15 nimisham use pannala-na app sleep aagum, first
  open ~1 nimisham wait pannanum. Data safe, waiting mattum dhaan
  problem.
- Rendum ₹0. Card details kekka koodadhu; ketta stop panni Muse
  kitta sollu.

## Sreejith neeye panna vendiya steps

### Step 1 — Neon-la SECOND project create pannu (free)

1. Browser-la **neon.tech** open panni, OfferCheck-ku use panna adhe
   account-la login pannu.
2. **Create project** — name `sevaiready`, region Singapore (Asia)
   select pannu (Chennai-ku pakkam, fast-a irukum).
   **OfferCheck database-a reuse pannaadha** — SevaiReady-ku thani
   project dhaan, rendu app data-yum kalakka koodadhu.
3. Database setup ketta **"Just Postgres"** select pannu — ippo adhu
   podhum, extra features venaam.
4. Project create aana apram **Connection string** kaatum.
   **Pooled connection** select pannu — host name-la `-pooler` nu
   irukanum.
5. Andha full string-a copy pannu. **Chat-la anupaadha, GitHub-layum
   podaatha.** Adhu un database password maari.

### Step 2 — GitHub repo ready pannu

1. GitHub-la pudhu repo create pannu, name `sevaiready`.
2. Indha project files Muse push pannum — **nee approve panna
   apram dhaan**.
   `.env`, `data/*.db`, `node_modules` push aagadhu — block
   panniyachu (`.gitignore`).

### Step 3 — Render-la deploy pannu (un own system-la)

1. **Un own system/browser**-la **render.com** open panni GitHub
   account-la login pannu. (Cloud browser-la paste work aagala-nu
   OfferCheck time-la theriyum; own system dhaan safe.)
2. **New → Blueprint** select panni `sevaiready` repo connect pannu.
   `render.yaml` file iruka nala settings automatic-a varum
   (service name `sevaiready-codeqor`, free plan).
3. **Environment Variables**-na app-ku thevaiyaana settings. Render
   4 "Enter value" box kaatum — indha 4 values mattum nee type/
   paste pannanum:
   - `DATABASE_URL` — Step 1-la copy panna Neon pooled string
     paste pannu
   - `ADMIN_NAME` — un name
   - `ADMIN_EMAIL` — un email
   - `ADMIN_PASSWORD` — strong password neeye type pannu
     (chat-la sollaadha)
   - Meedhi values (`NODE_ENV=production`, `HOST=0.0.0.0`,
     `COOKIE_SECURE=true`, `SEED_SAMPLE_DATA=false`,
     `SESSION_DAYS=30`) automatic-a set aagum — nee onnum panna
     venaam.
4. **Deploy Blueprint** click pannu. Build `npm ci` run aagi, app
   start aagum, catalogue automatic-a seed aagum.
5. Deploy mudinja apram Render oru link tharum
   (`sevaiready-codeqor.onrender.com` maari).

### Step 4 — Check pannu

1. Link open panni `/api/health` add panni paaru —
   `{"ok":true,"dbMode":"postgres",...}` nu varanum.
   `dbMode: "sqlite"` vandha DATABASE_URL set aagala-nu artham —
   Step 3 values check pannu.
2. Homepage open aaganum. Search-la `varumaanam` type pannu —
   Income Certificate service varanum.
3. Register + login pannu. Oru service open panni checklist save
   pannu, tick panni paaru.
4. Tracker-la oru application add panni, status update panni paaru.
5. Oru community report submit pannu. Admin email/password-la login
   panni report approve pannu, public list-la theriyudha nu paaru.
6. Konjam neram vittu (sleep aana apram) thirumba open pannu —
   login/checklist/tracker data innum irukanum. Adhu dhaan
   data-safe proof.

## Phone test checklist (deploy apram Sreejith)

- [ ] Link phone-la open aagudha, Tamil + design clear-a theriyudha
- [ ] `varumaanam` search-la Income Certificate varudha
- [ ] Register + login work aagudha
- [ ] Checklist save + tick work aagudha
- [ ] Tracker add + status update work aagudha
- [ ] Report submit panna admin-la theriyudha, approve panna
      public-la varudha
- [ ] Buttons ellaame respond pandradha, freeze aagala
- [ ] "Government website illa" note clear-a theriyudha
- [ ] Sleep apram thirumba open panna data innum iruka

## Problem vandha

- App start aagala-na Render **Logs** paaru. `DATABASE_URL` wrong-na
  app clear-a sollum, secret print pannaadhu. Neon string pooled-a
  (`-pooler` iruka), full-a paste panniyacha nu check pannu.
- Password/connection string yaar kitta-yum, chat-layum share
  pannaadha. Leak aana Neon-la password reset panni pudhu string
  Render-la update pannu.
- Card details ketta, illa free plan illa-nu sonna, stop panni
  Muse kitta sollu — pay pannaadha.


## v1.1.0 redeploy check (approval apram)

1. Push panna apram Render auto-deploy aagum (illa Manual Deploy).
2. `/api/health` — `version: "1.1.0"`, `schemaVersion: 2`,
   `dbMode: "postgres"` varanum.
3. Phone-la: buttons normal size-a theriyudha, search `varumaanam`,
   service open panni WhatsApp share + Copy link, centre finder-la
   unga oor type panni Maps open aagudha, feedback oru test anuppi
   admin `#/admin/feedback`-la theriyudha nu paaru.
4. Install: browser menu → Add to Home screen. Oru guide open
   pannittu, flight mode-la thirumba open aagudha nu paaru
   (account/save-ku internet venum — adhu honest limit).
5. Problem vandha pazhaya version-ku rollback pannalam — pudhu
   feedback table pazhaya code-a affect pannaadhu.
6. Fees maaralam: charge card-la source + checked date irukku;
   90 naal-ku mela pazhasu-na warning varum. Admin service editor-la
   check panni date update pannu.
