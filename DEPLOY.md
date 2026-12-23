# SevaiReady — Cloud Database Free Route Deploy Guide

Status: **LIVE** — https://sevaiready-codeqor.onrender.com
(23 Dec 2026, deployed by Sreejith himself, **Render free app +
Neon free Postgres**). **v1.2.0 English/Tamil-only language update**
(English | தமிழ் switcher, every screen and all 18 services in full
English and proper Tamil, no Tanglish anywhere in the app) is ready
locally — redeploying needs Sreejith's approval, and the push +
Render deploy happen on his **own system**. No new paid service;
the database change is additive only (new English/Tamil charge,
days and source columns, schema v3) plus a one-time catalogue sync
on first boot, so existing data and user accounts stay safe.

## How it works

- The app (website) runs on **Render free**.
- The database is **Neon free Postgres**. Even if Render sleeps,
  restarts or redeploys, **accounts, saved checklists, trackers and
  reports are not deleted** — data stays safe in Neon.
- When `DATABASE_URL` is set, the app uses Postgres automatically.
  Without it, a local SQLite file is used (for computer testing).
- The health check `/api/health` shows `dbMode: "postgres"`.
- The 18-service catalogue seeds automatically on first start.
  Sample reports are off in production (`SEED_SAMPLE_DATA=false`) —
  no sample data in the real launch database.
- **SevaiReady is not a government website.** There is no
  application submission, payment, OTP or Aadhaar collection. It is
  only a documents checklist + official charge (with source) +
  steps guide; applying happens on the official site or at the
  centre.

## Free limits (honest)

- **Neon free:** 1 GB storage per project, 100 CU-hours/month; the
  database sleeps when unused (data is not deleted, the first query
  is a little slow). Enough for SevaiReady's size.
- **Render free:** the app sleeps after 15 minutes without use; the
  first open needs about a minute of waiting. Data is safe; only
  the waiting is the problem.
- Both are ₹0. Card details should never be asked; if they are,
  stop and tell Muse.

## Steps only Sreejith does

### Step 1 — Create a SECOND Neon project (free)

1. Open **neon.tech** in the browser and log in with the same
   account used for OfferCheck.
2. **Create project** — name `sevaiready`, region Singapore (Asia),
   close to Chennai so it is fast.
   **Do not reuse the OfferCheck database** — SevaiReady gets its
   own project so the two apps' data never mixes.
3. If asked about database setup, choose **"Just Postgres"** — that
   is enough; no extra features needed.
4. After the project is created, a **Connection string** is shown.
   Choose **Pooled connection** — the host name must contain
   `-pooler`.
5. Copy the full string. **Do not send it in chat and do not put it
   on GitHub.** It is like your database password.

### Step 2 — GitHub repo

1. Create a new GitHub repo named `sevaiready`.
2. Muse pushes these project files — **only after you approve**.
   `.env`, `data/*.db` and `node_modules` are never pushed
   (blocked by `.gitignore`).

### Step 3 — Deploy on Render (on your own system)

1. On **your own system/browser**, open **render.com** and log in
   with your GitHub account. (Paste did not work in the cloud
   browser during OfferCheck; your own system is the safe route.)
2. Choose **New → Blueprint** and connect the `sevaiready` repo.
   Because `render.yaml` exists, the settings come automatically
   (service name `sevaiready-codeqor`, free plan).
3. **Environment Variables** are the settings the app needs. Render
   shows 4 "Enter value" boxes — type/paste only these 4 values:
   - `DATABASE_URL` — paste the Neon pooled string copied in Step 1
   - `ADMIN_NAME` — your name
   - `ADMIN_EMAIL` — your email
   - `ADMIN_PASSWORD` — type a strong password yourself
     (do not say it in chat)
   - The remaining values (`NODE_ENV=production`, `HOST=0.0.0.0`,
     `COOKIE_SECURE=true`, `SEED_SAMPLE_DATA=false`,
     `SESSION_DAYS=30`) are set automatically — nothing to do.
4. Click **Deploy Blueprint**. The build runs `npm ci`, the app
   starts, and the catalogue seeds automatically.
5. After the deploy finishes, Render gives a link
   (like `sevaiready-codeqor.onrender.com`).

### Step 4 — Check

1. Open the link with `/api/health` added —
   `{"ok":true,"dbMode":"postgres",...}` should appear.
   If `dbMode: "sqlite"` appears, `DATABASE_URL` was not set —
   check the Step 3 values.
2. The homepage should open. Search `income certificate` in English
   and `வருமானம்` in Tamil — the Income Certificate service should
   appear both times.
3. Register and log in. Open a service, save a checklist, and tick
   items.
4. Add an application in the tracker and update its status.
5. Submit a community report. Log in with the admin email/password,
   approve the report, and check it appears in the public list.
6. Leave it a while (after it sleeps) and open it again — login,
   checklist and tracker data should still be there. That is the
   data-safe proof.

## Phone test checklist (Sreejith, after deploy)

- [ ] The link opens on the phone; English and Tamil text and the
      design are clear
- [ ] The language switcher shows only `English | தமிழ்`, switching
      works, and the choice is remembered after closing and
      reopening
- [ ] Search `income certificate` and `வருமானம்` both find Income
      Certificate
- [ ] Register + login work
- [ ] Checklist save + tick work
- [ ] Tracker add + status update work
- [ ] A submitted report appears in admin, and after approval it
      appears in public
- [ ] All buttons respond; nothing freezes
- [ ] The "This is not a government website" note is clear in both
      languages
- [ ] After sleep, reopening still shows the saved data

## If there is a problem

- If the app does not start, check the Render **Logs**. If
  `DATABASE_URL` is wrong, the app says so clearly and never prints
  the secret. Check that the Neon string is pooled (`-pooler`
  present) and pasted in full.
- Never share the password or connection string with anyone, not
  even in chat. If it leaks, reset the password in Neon and update
  the new string in Render.
- If card details are asked, or the free plan is not offered, stop
  and tell Muse — do not pay.

## v1.2.0 redeploy check (after approval)

1. After the push, Render auto-deploys (or use Manual Deploy).
2. `/api/health` — `version: "1.2.0"`, `schemaVersion: 3`,
   `dbMode: "postgres"` should appear.
3. On the first boot, the one-time catalogue sync updates the 18
   existing service rows (and their documents, steps and mistakes)
   with the new English/Tamil content in a single transaction.
   Accounts, checklists, trackers, reports and feedback are not
   touched; only a previously remembered Tanglish language choice
   becomes English. A service you had hidden stays hidden.
4. On the phone: switch `English | தமிழ்` and check every screen is
   fully in the selected language, search `income certificate` and
   `வருமானம்`, open a service and check WhatsApp share + Copy link,
   type your town in the centre finder and check Maps opens, send
   one test feedback and check it appears in admin
   `#/admin/feedback`.
5. Install: browser menu → Add to Home screen. Open one guide,
   then reopen in flight mode and check it still opens (account and
   saving need internet — that is the honest limit).
6. If there is a problem, rolling back to the previous version is
   safe — the new columns are additive, and the old code would show
   the English text stored in the legacy columns.
7. Charges can change: the charge card shows the source and checked
   date; if it is over 90 days old, a warning appears. Check in the
   admin service editor (English and Tamil charge/days fields) and
   update the date.
