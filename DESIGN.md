# SevaiReady by CodeQor — UI/UX Design Specification

**Product:** SevaiReady by CodeQor  
**Tagline:** “Before you go to the service centre, go ready.” / “சேவை மையத்துக்குச் செல்வதற்கு முன், தயாராகச் செல்லுங்கள்.”  
**Owner:** Sreejith  
**Prepared by:** UI/UX Designer Team, Full Stack Developer Company Team  
**Status:** Design-first specification. Frontend must build to this document. Complete project — no prototype, no placeholder screens, no dead buttons.  
**Audience:** Common people in Tamil Nadu — workers, homemakers, elderly people, farmers, parents, shopkeepers — including low-literacy users and users whose family member reads the screen aloud for them.

> **What SevaiReady is:** Before going to an e-Sevai / CSC / government office, a person searches a service in English or Tamil, sees exactly which documents to carry (tickable checklist), the official charge with its source and verified date, where and how to apply, the steps, common rejection reasons, and red flags if extra money is asked. They can print/share the checklist, save it (login), track their application with follow-up dates, and read/write community experience reports (admin-moderated, clearly “user-reported, unverified”).
>
> **What SevaiReady is NOT:** Not a government website. No application submission. No payments. No collection of Aadhaar, PAN, OTP, bank, or card details — anywhere, ever. Official application always happens only on the official government site or at the centre, via the official link shown.

---

## 1. Design Principles (non-negotiable)

1. **Guest-first, no login gate.** Search, service detail, checklist, print, share, and read-aloud work with **no account**. Login is asked only at the moment of saving/tracking/reporting, and the user returns to exactly where they were after login (see §4.2).
2. **One job per screen, few steps.** Home → tap/search service → checklist. Maximum **3 taps** from home to a tickable checklist. No multi-step wizards for guests.
3. **Readable, comfortably tappable (owner correction 23 Dec 2026 evening).** Base font **18px** for body copy. Tap targets **44–48px** tall (primary buttons **46px**), ≥ 8px gap. Owner said the old 52–56px buttons were too big ("buttons ellam perusa iruku") — normal, clean proportions; readable text does not mean giant buttons. See §14.0, which supersedes older 52/56px figures in §3–§12.
4. **Icon + word, never icon-only.** Every button, nav item, chip, and status pairs a simple line icon with a text label. Meaning is never carried by icon or colour alone.
5. **Very simple language.** Short sentences (≤ 12 words where possible). Everyday words first (“panam / charge”, “paper / document”), official term second in brackets. No bureaucratic English, no abbreviations without expansion (write “e-Sevai centre”, not “CSC” alone; first use: “e-Sevai / CSC centre”).
6. **Low-literacy friendly.** Numbers are big and isolated (charge, document count, date). Each document row = one document, one big checkbox, one short “why / example” line. Progress is shown as “3 / 7 ready” **and** a bar, never % alone.
7. **Made to be read aloud and shared.** Every service/checklist screen has **Read aloud** (speech), **Share** (WhatsApp-first share sheet / copy link), and **Print** buttons with words. A son/daughter/neighbour can open the shared link and read it to the person — shared links open the same checklist without login.
8. **Trust by showing the source.** Every official charge shows: amount, **source name**, **source link**, and **“Checked on: <date>”**. If a charge is not verified, it must say so plainly — never present a guessed charge as official. Community content always carries the badge **“User-reported · Unverified”**.
9. **Safety is visible, not buried.** Red-flag card (“Extra panam ketta?”) sits on every service detail, above the fold on desktop and immediately after the charge card on mobile. Disclaimer is in the footer of every page **and** on the service detail and help screens (full wording §11.3).
10. **Never ask for secrets.** Any free-text field (tracker notes, reports) shows the warning: *“Aadhaar / PAN / OTP number inga type pannadhinga.”* Forms must not contain fields for Aadhaar/PAN/OTP/bank/card at all.
11. **Works on a cheap phone, slow network, bright sunlight.** High contrast (§7.1), no text over photos, no essential information inside images, content readable at 200% zoom, no horizontal scrolling at 360px.
12. **No dead ends.** Every empty/error state offers one clear next action with a worded button (e.g. “Try again”, “Search another service”, “Go home”). Every button on every screen does something real — Testing verifies this (§12).

### 1.1 Visual character
Warm paper background, deep green primary (trust, “ready / go”), dark saffron accent reserved for money/charge, red reserved only for danger/red-flags. Flat cards, generous white space, rounded corners, **no gradients on text areas, no stock-photo heroes, no decorative illustration that delays the search box**. The search box is the hero.

---

## 2. Language Toggle — English | தமிழ் only (owner instruction, 23 Dec 2026 night)

> **Supersedes every Tanglish reference in §1 and §3–§14.** Owner
> instruction: full English and Tamil only — no Tanglish, no other
> language. Tanglish examples in the older wireframes/copy tables below
> are historical and must not be built. Button sizes are unchanged
> (§14.0: primary 46px, chips/language/back/nav 44px, inputs 48px).

### 2.1 Control
- A segmented control with exactly two worded options, always visible in
  the header and repeated in the footer:
  `English | தமிழ்`
- Each option is a real `<button>`, min height **44px** (§14.0), selected
  option filled primary green with white text **and** a ✓ mark +
  `aria-pressed="true"` (not colour alone).
- Label beside it in both languages so a lost user can find it:
  “Language / மொழி”.
- The same two options appear as radio choices on Register and Account.
  There is no Tanglish option anywhere.

### 2.2 Behaviour
- **Default for a first visit:** Tamil (தமிழ்) when the browser language
  is `ta`, otherwise English. Never default by guessing location.
- **Remembered choice:** the choice is saved in `localStorage`
  (`sevaiready_lang`) for guests and to the account profile for
  logged-in users, and is applied on the next visit/login on any
  device. Account choice wins over device choice at login.
- **Legacy migration:** a previously remembered Tanglish choice
  (device or account) is migrated to English, because those users were
  reading Roman script; they can switch to தமிழ் in one tap. The
  migrated value is written back so Tanglish never reappears.
- Switching language **re-renders all UI text immediately, in place** —
  same screen, same scroll position, same ticked checkboxes, same typed
  search text. It must never navigate home or clear a form.
- `<html lang>` updates: `en` for English, `ta` for தமிழ் (screen
  readers + read-aloud voice selection depend on this).
- **Every user-visible string is full English in English mode and
  proper Tamil script in Tamil mode** — screens, buttons, forms,
  errors, loading/offline/boot text, trust pages, feedback, tracker,
  admin labels, share/print text, page titles and meta. Proper nouns
  and official terms (SevaiReady, CodeQor, e-Sevai, Aadhaar, PAN, OTP,
  WhatsApp, Google Maps) stay as names. Colloquial spoken-Tamil
  spellings and English loanwords with a clear Tamil word (centre,
  paper, charge, login, save, link, install) are not used in Tamil
  mode. The not-a-government-website line appears in both languages.
- **Search works in English and Tamil script under either UI
  language:** typing “income certificate” or “வருமானம்” finds the same
  service. Transliterated words may exist **only** as hidden search
  keywords in the catalogue data — they are never displayed, never in
  a placeholder, and never a language option.
- Service/document names show the **selected language as the main name
  and the other language small below** (English mode: “Income
  Certificate” / small “வருமானச் சான்றிதழ்”; Tamil mode the reverse).
- Dates: `23 Dec 2026` in English, `23 டிசம்பர் 2026` in Tamil —
  never `12/23/2026`. Money: `₹60` with the word beside it, Indian
  digit grouping for ≥ ₹1,000 (`₹1,000`).
- Read-aloud follows the selected language: English voice (`en-IN`)
  for English, Tamil voice (`ta-IN`) for தமிழ். If the device has no
  Tamil voice, show the honest message in the selected language; never
  read Tamil text in an English voice.

### 2.3 Translation rule for Frontend/Backend
Every user-visible string exists in both languages before release — no
English-only or Tamil-only fallback strings in production UI, and no
Tanglish string anywhere user-visible. Server errors carry a stable
error code; the frontend shows the message in the selected language.
Missing translation = bug, caught by the automated language audit
test (key completeness + no Tanglish toggle/display strings).

## 3. Information Architecture & Navigation

### 3.1 Screens (routes Frontend must provide)
| # | Screen | Route (suggested) | Login? |
|---|---|---|---|
| 1 | Home / Search | `/` | No |
| 2 | Service list (search results / category) | `/services?q=&cat=` | No |
| 3 | Service detail + checklist | `/service/:slug` | No |
| 4 | Print checklist view | `/service/:slug/print` (or print CSS on #3) | No |
| 5 | Help / Helplines + Disclaimer | `/help` | No |
| 6 | Login | `/login` | — |
| 7 | Register | `/register` | — |
| 8 | Dashboard (My page) | `/my` | Yes |
| 9 | Saved checklists | `/my/saved` | Yes |
| 10 | Tracker list | `/my/tracker` | Yes |
| 11 | Tracker add / edit | `/my/tracker/new`, `/my/tracker/:id/edit` | Yes |
| 12 | Tracker detail + history | `/my/tracker/:id` | Yes |
| 13 | Community reports (public, per service + all) | `/reports`, `/service/:slug#reports` | No to read |
| 14 | Submit report | `/reports/new?service=` | Yes |
| 15 | My reports | `/my/reports` | Yes |
| 16 | Account (export / delete) | `/my/account` | Yes |
| 17 | Admin home / stats | `/admin` | Admin |
| 18 | Admin moderation queue | `/admin/queue` | Admin |
| 19 | Admin services (list/add/edit) | `/admin/services`, `/admin/services/:id` | Admin |
| 20 | Admin users | `/admin/users` | Admin |

### 3.2 Navigation
- **Mobile (< 768px): bottom navigation bar**, fixed, 4 worded items with icon + label, each ≥ 56px tall: **Home (Veedu) · Search (Thedu) · My Page (En Page) · Help (Udhavi)**. “My Page” when logged out goes to Login with the return-to preserved. Active item: filled pill + bold label + `aria-current="page"`. Bottom nav must not cover content: page bottom padding ≥ nav height + 16px; print view hides it.
- **Desktop (≥ 768px): top navigation** in header: Home · All Services · Reports · Help · (Login / My Page button). No bottom bar.
- Header (all sizes): logo “SevaiReady” + “by CodeQor” small, tagline on home only, language toggle (§2.1), Login/My Page button. Header is **not** sticky on mobile (saves screen for checklist) except the bottom nav; sticky on desktop is allowed.
- Breadcrumb/back: every inner screen has a worded **“← Back / Pinnaadi”** button top-left (≥ 52px), plus browser back must work. Never trap the user.
- Footer (every page): disclaimer short line (§11.3), “Help / Helplines”, “Idhu government website illa” line, CodeQor credit, language toggle repeated (a user who scrolled down can still switch).

---

## 4. User Flows

### 4.1 Guest: search → service → checklist → print/share/read-aloud (core flow)
1. Home: user taps a **category chip** or types in search (any of 3 languages; suggestions appear after 2 characters, each suggestion ≥ 52px, icon + name in 2 scripts).
2. Service list: cards show service name (2 scripts), category, document count (“7 papers venum”), official charge or “Charge check pannunga”, and where (“Online / e-Sevai centre / Office”).
3. Tap card → Service detail. Order on mobile is fixed (§5.3): title → charge card → red-flag card → documents checklist → steps → rejection reasons → where/how + official link → reports preview → disclaimer.
4. User ticks documents as they collect them. Ticks persist on the device (`localStorage`, per service) even without login, so closing and reopening keeps progress. Progress updates live: “3 / 7 ready” + bar + encouraging line at 7/7: “Ellame ready! Centre ku pogalam.” 
5. **Print:** opens print view / triggers print CSS (§9.4): one A4 sheet, big text, tick boxes, charge + source + date, red-flag line, disclaimer footer. **Share:** native share sheet with pre-written simple text (service name, charge, document list, link) — WhatsApp is the expected target; “Copy link” fallback with success message. **Read aloud:** reads title, charge, each document (ticked ones announced “ready”), red-flag line; Play/Pause/Stop worded buttons; stops on leaving the screen.
6. At any point, **“Save pannunga”** invites login (§4.2) — guest ticks are carried into the saved checklist, never lost.

### 4.2 Register / Login → save checklist → dashboard
1. Trigger points: Save checklist, Add tracker, Write report, My Page. Tapping shows Login screen with a plain reason line: “Save panna, first login pannunga. Free dhaan.”
2. Register: name, mobile number **or** email, password (show/hide worded toggle), language choice. No Aadhaar/PAN/OTP fields. Inline errors in simple words (§11.2). Password rule stated before typing: “8 letters-ku mela, oru number um venum.”
3. After login/register, user returns to the **exact previous screen and action completes** (checklist saved → success message “Saved! My Page la irukku.” with button “My Page paarunga”). Never dump the user on home after login.
4. Dashboard (§5.7) shows, in this order: follow-ups due today/overdue (red/amber, top), saved checklists with progress, my trackers by next follow-up date, my reports status summary.

### 4.3 Tracker: add / edit / status / follow-up due
1. Add from service detail (“Apply panniten — track pannunga”) or Dashboard. Form pre-fills service name. Fields: service, applied date, where applied (Online / e-Sevai centre / Office — radio cards), centre/office name (optional), receipt/reference note (optional, with secret-warning), status, next follow-up date, note. See §5.9.
2. Statuses (fixed list, icon + word + colour, §7.4 badges): **Applied · In process · Document kettaanga (more paper asked) · Ready / Approved · Rejected · Mudinjidhu (completed/collected)**.
3. Every status change appends to **history** (date + old → new + note) on tracker detail; history is never edited/deleted by the user.
4. Follow-up due: dashboard banner + tracker card highlight when `follow_up_date <= today`; overdue shows “2 days late — inniki follow-up pannunga”. No push/SMS promised in UI unless actually implemented — do not design a notification toggle that does nothing.

### 4.4 Community report: submit → pending → admin approve → public
1. Logged-in user submits (§5.11): service, centre/area (town only, no home address), date of visit, what happened (extra money asked? amount; sent back? reason; how long?), free text with secret-warning. Clear pre-submit line: “Ungal report first check pannuvom. Apram dhaan ellarukkum theriyum.”
2. On submit: success screen “Report anupiyachu. Check panna apram publish aagum.” Report appears in **My reports** as **Pending (Check pandrom)**.
3. Admin approves/rejects (§4.5). Approved → public on service detail + reports list with **“User-reported · Unverified”** badge, date, town; reporter name shown only as first name or “Oru user” per their choice at submit (default: “Oru user”). Rejected → My reports shows **Rejected** with a simple reason chosen by admin (e.g. “Phone number irundhudhu, adhaan publish panna mudiyala”).
4. Public report cards never show phone/email/full name. A “Report this” (wrong/abuse) worded button on each public report sends it back to the admin queue.

### 4.5 Admin: moderation + service edit
1. Admin login → Admin home: counts (pending reports, services, users, reports published this week) as big-number cards.
2. Queue: oldest first; each item shows full report, reporter (admin-only), service, and **Approve / Reject** big buttons; reject requires picking a simple reason (radio list) that the user will see. Bulk actions are **not** in design v1 — one-by-one keeps moderation honest.
3. Services: table (desktop) / cards (mobile) with search; edit form mirrors the public detail structure (names ×3 languages, category, documents list reorderable, charge + source name + source URL + verified date, steps, rejection reasons, red flags, official link, where/how, active/inactive toggle). Saving a charge **requires** source + verified date — form blocks save without them, with a plain error.
4. Users: list with search, role, joined date, report count; actions: make/remove admin, deactivate. No user passwords/secrets ever displayed.

### 4.6 Account: export / delete
1. Account screen (§5.13): profile (name, mobile/email, language), **Download my data** (JSON/CSV of saved checklists, trackers, reports — one tap, success message), **Delete my account** (danger zone, separated).
2. Delete = two-step: explanation in simple words (what is deleted, reports already published become anonymous or are removed — state which, honestly) → type password or tap-and-hold confirm → final confirm button “Aama, delete pannunga”. After deletion: logged out, home, message “Account delete aayidhu.” No dark-pattern “Are you sure??” loops beyond these two steps.

### 4.7 Error / offline flow (all screens)
- Network failure: full-width message card, icon + “Internet illa / slow-a irukku. Konjam wait panni try pannunga.” + **Try again** button. Already-loaded checklist ticks keep working offline (local state).
- Session expired while saving: message + Login button, return-to preserved, typed form data kept on device until login completes.
- 404: “Indha page illa.” + Search box + Home button. Never a bare server error page.

---

## 5. Screen Wireframes (text layout — build exactly this order)

Notation: `[ Button ]` = worded button ≥52px · `▢` = big checkbox (32px box in a ≥56px row) · all screens include header (§3.2), language toggle, footer disclaimer, skip link, and the states in §5.15.

### 5.1 Home / Search `/`
```
┌────────────────────────────────────────────┐
│ SevaiReady            [ Login / My Page ]  │
│ by CodeQor                                 │
│ மொழி / Mozhi / Language                    │
│ [ தமிழ் ][ ✓ Tanglish ][ English ]         │
├────────────────────────────────────────────┤
│ Sevai centre ku poradhukku munnaadi,       │  ← H1, 28–32px
│ ready-a po.                                │
│ Enna service venum? Papers enna,           │  ← 20px, muted
│ charge evlo — ellame inga paarunga.        │
│                                            │
│ ┌────────────────────────────────────────┐ │
│ │ 🔍  income certificate / varumaanam /  │ │  ← search, 60px tall, 20px text
│ │     வருமானம் — type pannunga           │ │
│ └────────────────────────────────────────┘ │
│ [ Search pannunga ]   (full width, 56px)   │
│                                            │
│ Category paarunga:                         │  ← H2 22px
│ [📄 Certificate] [👪 Family / Kudumbam]    │  ← chips wrap, ≥52px,
│ [🌾 Farmer / Vivasayi] [🎓 Student]        │    icon + word, 2 per row mobile
│ [🏠 Veedu / Land] [💼 Velai / Job]         │
│ [🏥 Health] [🪪 ID / Card] [Ellame →]      │
│                                            │
│ Romba per theduradhu:                      │
│ ┌ Service card (see 5.2) ───────────────┐  │
│ ┌ Service card ─────────────────────────┐  │
│                                            │
│ ⚠ Extra panam ketta enna pannanum?         │  ← red-flag teaser card
│   Official charge vida adhigam ketta,      │    → /help#red-flags
│   receipt kelunga. [Udhavi paarunga]       │
│                                            │
│ Idhu government website illa. … (footer)   │
└────────────────────────────────────────────┘
  Bottom nav (mobile): [🏠 Home][🔍 Search][👤 My Page][❓ Help]
```
Rules: search is above the fold at 360×640 without scrolling. No carousel, no pop-up, no app-install banner covering search. Popular services = max 6 cards, then `[Ellaa service-um paarunga]`.

### 5.2 Service list `/services`
```
[← Pinnaadi]   Services (12)                  ← count in words+number
Search box (prefilled with query) [Search]
Chips row: [Ellame][Certificate][Farmer]…  (horizontal scroll, ≥52px,
                                            selected = filled + ✓)
Sort (worded select, ≥52px): [Periya list first ▾]  (A–Z / Popular)
┌────────────────────────────────────────────┐
│ 📄 Varumaanam Certificate                  │  ← 22px bold
│    வருமானச் சான்றிதழ் · Income Certificate │  ← 16px muted (min size)
│    📋 7 papers venum    ₹ Official ₹60     │
│    📍 e-Sevai centre / Online              │
│    Checked: 20 Dec 2026        [Paarunga →]│
└────────────────────────────────────────────┘
… repeat cards, 16px gap …
```
Whole card is tappable (≥ 88px tall) **and** contains the worded `[Paarunga →]` affordance. Charge unknown → “₹ Charge — centre la kelunga” (never blank, never ₹0 unless truly free: then “Free (₹0) — official-a free”).

### 5.3 Service detail + checklist `/service/:slug`  ★ core screen
```
[← Pinnaadi]              [🔊 Read aloud]
📄 Varumaanam Certificate                    ← H1 28px
   வருமானச் சான்றிதழ் · Income Certificate
   Category chip · 📍 e-Sevai centre / Online

┌─ 💰 OFFICIAL CHARGE ──────────────────────┐  ← accent-soft bg
│        ₹60                                 │  ← 40px bold, alone on line
│  Idhu dhaan official charge.               │
│  Source: TN e-Sevai official site [Link↗]  │
│  Checked on: 20 Dec 2026                   │
│  Receipt kandippa vaangunga.               │
└────────────────────────────────────────────┘
┌─ ⚠ EXTRA PANAM KETTA? ────────────────────┐  ← danger-soft bg
│  ₹60 vida adhigam ketta, “Official charge  │
│  ₹60 dhaan, receipt kudunga” nu kelunga.   │
│  [Enna pannanum? Udhavi paarunga]          │
└────────────────────────────────────────────┘

📋 Papers checklist — 3 / 7 ready            ← H2 + progress
[████████░░░░░░]  (bar, aria progressbar)
Tick pannunga, ready aana papers:
┌────────────────────────────────────────────┐
│ ▢  Aadhaar card (copy)                     │  ← row ≥64px, box 32px
│    Original-um eduthuttu ponga.            │  ← 17px muted help line
├────────────────────────────────────────────┤
│ ☑  Ration card (copy)            ✓ Ready   │  ← ticked: green tint,
│    …                                       │    strikethrough NO (keep
└────────────────────────────────────────────┘    readable), “Ready” word
… one row per document …
[ ✓ Ellame ready! Centre ku pogalam. ]       ← appears only at 7/7,
                                                success card, not a button
[💾 Save pannunga]  [🖨 Print]               ← 2-col ≥52px; mobile stack
[📤 Share pannunga] [🔊 Read aloud]             if labels overflow
   (Share text includes papers + charge + link)

📝 Eppadi apply pannanum? (Steps)
 1. Papers ellame ready pannunga.
 2. e-Sevai centre / official site la apply pannunga.
 3. Receipt vaangunga. Application number note pannunga.
 4. Status check panna, receipt number vechukkonga.
 (numbered, 20px, one step per line-block)

❌ Yen reject aagum? (Common rejection reasons)
 • Paper la name spelling vera vera irundha
 • Pazhaya / expired paper kudutha
 • Photo clear-a illana

📍 Enga, eppadi?
 Online: [Official site ku ponga ↗]  ← external-link icon + word
         (opens official gov site; note under it:)
         “Idhu official government site. Anga dhaan apply pannanum.
          SevaiReady la apply panna mudiyadhu.”
 Centre: Pakkathula irukka e-Sevai / CSC centre.
 [✓ Apply panniten — track pannunga]   (→ tracker add, prefilled)

💬 Makkal experience (Community reports)
 [User-reported · Unverified] badge on every card
 ┌ “Centre la ₹100 kettaanga…” — Oru user,   ┐
 │  Madurai, 10 Dec 2026        [Report this]│
 └───────────────────────────────────────────┘
 [Ellaa report-um paarunga] [✍ En experience sollunga]

ℹ Disclaimer card (full wording §11.3, chosen language)
```
Read-aloud controls when playing: fixed bar above bottom nav: `[⏸ Pause] [⏹ Stop]` + “Padikkiren…” text; `aria-live="polite"` announces start/stop.

### 5.4 Print checklist view
Single A4 portrait sheet (see print CSS §9.4): SevaiReady header + tagline, service name (2 scripts), big charge + source + checked date, red-flag line in a bordered box, checklist with empty tick squares (print ignores screen ticks? **No — prints current tick state** as ☑/▢ so family sees what remains), steps (short), official link as readable URL text, footer disclaimer + “Printed: <date>”. Black on white, ≥14pt body. No nav, no buttons on paper.

### 5.5 Login `/login`
```
[← Pinnaadi]
Login pannunga                               ← H1
Save panna / track panna login venum. Free.
Mobile number illa Email                     ← label above input, 18px
[                              ]             ← input 56px, 20px text
Password
[                              ] [👁 Kaattu]  ← show/hide worded
[ Login pannunga ]  (primary, full width)
Password marandhuteengala? [Reset pannunga]
Account illa? [Pudhu account create pannunga]
🔒 Aadhaar / PAN / OTP inga ketka maattom.
```
Errors: summary box at top (danger-soft) + inline under field, focus moves to summary, fields keep typed values (password cleared). Wrong password message must not reveal whether mobile/email exists.

### 5.6 Register `/register`
```
Pudhu account create pannunga
Ungal peru (name)            [            ]
Mobile number illa Email     [            ]
Password                     [        ][Kaattu]
  8 letters-ku mela, oru number-um venum.   ← rule before typing
Mozhi / Language: [தமிழ்][Tanglish][English]
[ Account create pannunga ]
Account already irukka? [Login pannunga]
🔒 Aadhaar / PAN / OTP inga ketka maattom.
```
Success → return-to action completes (§4.2) or Dashboard, with success banner.

### 5.7 Dashboard / My Page `/my`
```
Vanakkam, <Name> 👋                          ← H1 (name = user's own)
┌─ ⏰ INNIKI FOLLOW-UP ─────────────────────┐  ← only if due/overdue;
│ Varumaanam Certificate — inniki kelunga   │    amber, overdue = red tint
│ [Tracker paarunga]                         │
└────────────────────────────────────────────┘
💾 En saved checklist (2)
┌ Varumaanam Certificate   3 / 7 ready [›] ┐  ← progress mini-bar
┌ Jaathi Certificate       5 / 5 ready ✓   ┐
[+ Pudhu service thedunga]
📌 En application tracker (1)
┌ Varumaanam — Applied · Follow-up: 27 Dec ┐
[+ Tracker add pannunga]
💬 En reports: 1 publish aayidhu · 1 check pandrom
[En reports paarunga]
[⚙ Account / Data]   [Logout]
```
Empty dashboard (new user): welcome card + 3 worded starter actions (Search service / Add tracker / Help). Never a blank page.

### 5.8 Saved checklists `/my/saved`
List of saved cards (service, progress “3 / 7 ready”, saved date, `[Checklist paarunga]`, `[Remove]` with confirm). Remove confirm: “Indha saved checklist remove pannava?” `[Aama, remove pannunga] [Vendam]`. Empty state: “Innum edhuvum save pannala.” + `[Service thedunga]`.

### 5.9 Tracker list / form / detail
**List:** filter chips `[Ellame][Follow-up due][Mudinjidhu]`; cards: service, status badge (§7.4), applied date, next follow-up (red if overdue, with “2 days late”), `[Paarunga]`. Empty: “Tracker illa. Apply pannina, inga add pannunga.” + `[+ Tracker add pannunga]`.

**Add/Edit form** (labels above inputs, one field per block, 24px gaps):
```
Service peru        [ Varumaanam Certificate ▾ ] (searchable select)
Apply panna date    [ 23 Dec 2026 ]  (date input, min tap 56px)
Enga apply panninga? (radio cards, ≥56px each)
  ( ) Online   ( ) e-Sevai centre   ( ) Office
Centre / office peru (optional)  [            ]
Receipt / application number (optional) [     ]
  ⚠ Aadhaar / PAN / OTP number inga type pannadhinga.
Status              [ Applied ▾ ] (worded select with icons in list)
Adutha follow-up date [          ]
Note (optional)     [ multiline, 4 rows ]
[ Save pannunga ]   [ Cancel ]
```

**Detail + history:**
```
Varumaanam Certificate        [Status badge]
Apply pannadhu: 23 Dec 2026 · e-Sevai centre, Madurai
Adutha follow-up: 27 Dec 2026 (4 days irukku)
[Status maathunga] [Edit pannunga] [Delete]
📜 History
 ● 23 Dec 2026 — Applied (note…)
 ● 25 Dec 2026 — Document kettaanga: “Ration card copy kettaanga”
```
Status change = bottom sheet / inline panel: status radio cards + optional note + optional new follow-up date + `[Save pannunga]`. Delete requires confirm (§5.8 pattern).

### 5.10 Community reports list `/reports`
Header + explainer card: “Idhu makkal sonna experience. Check panna mudiyadhu — **user-reported, unverified**. Official charge dhaan nambunga.” Filter by service (select) + town search. Cards: badge, service, town, visit date, “Extra panam kettaangala? Aama — ₹100 kettaanga / Illa”, short text, `[Report this]`. Empty: “Innum report illa. Neenga first sollunga.” + `[✍ En experience sollunga]`.

### 5.11 Submit report `/reports/new`
```
Ungal experience sollunga
Service              [ select ▾ ]
Centre irukka oor (town mattum) [        ]
Pona date            [ date ]
Extra panam kettaangala?
  ( ) Aama  → Evlo kettaanga? ₹ [     ]
  ( ) Illa
Thirumba anupinaangala? (sent back?)
  ( ) Aama → Yen? [ select: paper illa / name spelling / vera ]
  ( ) Illa
Enna nadandhuchu? (konjam sollunga)
  [ multiline ]
  ⚠ Peru, phone, Aadhaar, PAN, OTP type pannadhinga.
Ungal peru kaattava?
  (•) Vendam — “Oru user” nu kaattunga  (default)
  ( ) En first name kaattunga
[ Report anuppunga ]
ℹ First check pannuvom. Apram dhaan publish aagum.
```
Success screen §4.4 step 2, with `[En reports paarunga]` + `[Home]`.

### 5.12 My reports `/my/reports`
Cards with status badge: **Check pandrom (Pending)** amber · **Publish aayidhu** green · **Publish panna mudiyala (Rejected)** red + admin reason in simple words. `[Paarunga]` expands full submitted text. Empty state as §5.10.

### 5.13 Account `/my/account`
```
En account
Peru [        ]  Mobile/Email (shown, change = re-login flow if built)
Mozhi [தமிழ்][Tanglish][English]
[Save pannunga]
📥 En data download pannunga
  Saved checklist, tracker, reports ellame oru file-a varum.
  [ Download pannunga ]
─────────────────────────────
⚠ Danger zone
Account delete panna, saved checklist + tracker ellame poayidum.
Publish aana reports “Oru user” nu peru illama irukkum.
[ Account delete pannunga ]  (danger outline → §4.6 two-step)
```

### 5.14 Admin screens
**Admin home `/admin`:** 4 big-number stat cards (Pending reports / Services / Users / Published this week), each tappable to its section. Nav tabs (worded): `[Queue (3)] [Services] [Users] [Stats]`.
**Queue `/admin/queue`:** cards oldest-first: report full text, service, town, extra-amount, reporter (admin-only line, muted), submitted date, `[✓ Approve pannunga]` primary + `[✕ Reject]` danger-outline. Reject opens reason radios (user-visible simple reasons) + `[Reject confirm]`. Empty: “Queue empty. Ellame check panniyachu ✓”.
**Services `/admin/services`:** search + `[+ Pudhu service]`; table desktop / cards mobile (name, category, charge, verified date — **stale > 90 days highlighted amber “Check pannunga”**, active toggle). **Edit form:** sections mirroring §5.3 (names ×3, category, where/how, official URL, charge + source name + source URL + verified date [required together], documents dynamic rows [name ×3, help line, required/optional, reorder ↑↓ worded buttons, remove], steps, rejection reasons, red-flag text, active toggle), sticky save bar `[Save pannunga] [Cancel]`, validation summary at top.
**Users `/admin/users`:** search; rows: name, mobile/email (masked middle for privacy in list, full only on tap — admin-only), role badge, joined, reports count, actions `[Admin aakkunga / Admin remove] [Deactivate]`. Confirm dialogs for both. No passwords/secrets shown ever.

### 5.15 States — required on EVERY screen
| State | Design |
|---|---|
| **Loading** | Skeleton cards (grey blocks, same layout) + worded “Loading… konjam wait pannunga” with spinner icon; `aria-busy="true"`. Never blank white. Buttons disabled with label change (“Save pandrom…”) to prevent double-tap. |
| **Empty** | Icon + one simple sentence why empty + one primary worded action (§5.x examples). |
| **Error (load)** | Danger-soft card: what happened in simple words + `[Try again]` + `[Home]`. Technical error codes never shown to users. |
| **Error (form)** | Summary box at top listing problems in simple words, each linking to its field; inline message under field; `aria-describedby`; focus to summary. |
| **Success** | Green-soft banner/card, ✓ + what happened + next action button. Auto-dismiss **never** for important success (saved/submitted/deleted) — user dismisses or navigates. `aria-live="polite"`. |
| **Offline** | §4.7 card; cached checklist remains usable. |

---

## 6. (Reserved — flows/screens above are the contract; tokens below)

---
## 7. Design System

### 7.1 Colour tokens + WCAG AA contrast (computed, honest)
Ratios computed with the WCAG 2.x relative-luminance formula. AA requires ≥ 4.5:1 for normal text, ≥ 3:1 for large text (≥ 24px, or ≥ 19px bold) and for UI component boundaries/focus. **Every text pairing below passes AA for normal text** unless marked large/UI only.

| Token | Hex | Used for | Pairing | Contrast |
|---|---|---|---|---|
| `--color-bg` | `#FFFBF2` | Page background (warm paper) | text on bg | **16.85:1** ✓ |
| `--color-surface` | `#FFFFFF` | Cards, inputs | text on surface | **17.40:1** ✓ |
| `--color-surface-muted` | `#FFF3DC` | Highlight strips | text on it | **15.83:1** ✓ |
| `--color-text` | `#1A1A1A` | Body/headings | on bg / white | 16.85 / 17.40:1 ✓ |
| `--color-text-muted` | `#4A4438` | Help lines, secondary | on bg / white / muted | 9.35 / 9.65 / 8.78:1 ✓ |
| `--color-header-bg` | `#073D27` | Header band (desktop) | white on it | **12.31:1** ✓ |
| `--color-header-accent` | `#FFE9A8` | Tagline on header | on header-bg | **10.24:1** ✓ |
| `--color-primary` | `#0B5D3B` | Primary buttons, links, selected | white on primary | **7.95:1** ✓ |
| `--color-primary-hover` | `#084A2F` | Hover/active primary | white on it | **10.34:1** ✓ |
| `--color-primary-soft` | `#E3F2E8` | Selected chip, ticked row, success tint base | primary text on it | **6.86:1** ✓ |
| `--color-accent` | `#9A3B00` | Charge/money emphasis, secondary CTA | white on accent | **7.00:1** ✓ |
| `--color-accent-soft` | `#FEF3C7` | Charge card background | accent text on it | **6.29:1** ✓ |
| `--color-danger` | `#B42318` | Red flags, delete, errors | on white / white on it | **6.57:1** ✓ |
| `--color-danger-soft` | `#FEECEB` | Red-flag/error card bg | danger text on it | **5.76:1** ✓ |
| `--color-success` | `#067647` | Ready/approved/published | on white | **5.69:1** ✓ |
| `--color-success-soft` | `#E6F4EA` | Success banner bg | success text on it | **5.01:1** ✓ |
| `--color-warning-text` | `#7A2E0E` | Pending/due-soon text | on `--color-warning-soft` | **8.69:1** ✓ |
| `--color-warning-soft` | `#FFF4E5` | Pending/follow-up card bg | (above) | ✓ |
| `--color-info` | `#175CD3` | Info, focus ring, external links alt | on white | **5.99:1** ✓ |
| `--color-info-soft` | `#EFF4FF` | Info card bg | info text on it | **5.43:1** ✓ |
| `--color-border` | `#D6CDBB` | Decorative card borders only | — decorative, no text | n/a |
| `--color-border-strong` | `#7A7261` | Input borders, checkbox border | on white / bg (UI ≥3:1) | **4.77 / 4.61:1** ✓ |
| `--color-focus` | `#175CD3` | Focus ring (3px + 2px offset) | on bg (UI ≥3:1) | **5.80:1** ✓ |
| `--color-on-primary` | `#FFFFFF` | Text on primary/danger/accent | see rows above | ✓ |

Rules: colour never alone (status = icon + word + colour). `--color-border` must never be the only boundary of an input/checkbox — use `--color-border-strong` there. No text smaller than 16px anywhere; muted text is never smaller than 16px either. Dark mode is **not** in v1 scope — do not half-implement it; the warm light theme is the design.

### 7.2 Typography
- **Font stack (Tamil-first):** `"Noto Sans Tamil", "Tamil Sangam MN", "Latha", "Nirmala UI", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`. Self-host or system-load Noto Sans Tamil (400/600/700) if licensing/bundle allows; fallback stack must render Tamil correctly without webfont (test on a low-end Android).
- **Base size:** body copy **20px** (`--font-size-body: 20px`); the contract is **computed body ≥ 18px, target 20px** on every screen. Express component sizes in `rem` relative to a 16px root (20px = 1.25rem) or use the px tokens in §10 with fluid layout — either way 200% browser zoom must scale/reflow per §9.1, and Testing verifies computed sizes.
- **Scale (computed px at default):** H1 28–32px bold · H2 22–24px bold · H3 20px bold · Body 20px · Secondary/help 17–18px · Minimum anywhere **16px** (badges, footer, other-script name) · Charge amount 40px bold · Big stat numbers 36px bold.
- **Line-height ≥ 1.6** for body/Tamil text (`--line-height-body: 1.65`); headings 1.3. Paragraph spacing ≥ 0.75em.
- **No letter-spacing on Tamil** (breaks conjunct rendering perception); `letter-spacing: normal` globally. No uppercase transform on Tamil/Tanglish labels (Tanglish headings sentence-case). No italics for Tamil body text.
- Numbers use tabular figures where available for charge/date alignment; ₹ sign same size as digits in charge card.

### 7.3 Spacing, radius, shadow, layout tokens
- Spacing scale (4px base): `--space-1:4px; --space-2:8px; --space-3:12px; --space-4:16px; --space-5:24px; --space-6:32px; --space-7:48px; --space-8:64px`. Card padding 20–24px mobile, 24–32px desktop. Section gap 32px. Tap-target gap ≥ 8px.
- Radius: `--radius-sm:10px` (chips/inputs) · `--radius-md:16px` (cards/buttons) · `--radius-lg:20px` (hero/charge card) · `--radius-pill:999px` (badges/chips).
- Shadow: `--shadow-card: 0 1px 3px rgba(26,26,26,.10), 0 4px 14px rgba(26,26,26,.06)`; `--shadow-raised: 0 6px 24px rgba(26,26,26,.14)` (sheets/dialogs only). Borders preferred over heavy shadows.
- Content max-width: `--content-max: 1120px`; reading column (service detail text) max `760px`. Page side padding 16px mobile → 24px ≥768px → 32px ≥1024px.
- Tap targets: `--tap-min: 52px`; primary button height `--button-height: 56px`; input height `--input-height: 56px`; bottom-nav height `--bottom-nav-height: 68px` (incl. label).

### 7.4 Components (exact specs)
- **Primary button:** bg `--color-primary`, white 20px semibold text, icon 24px + word, height 56px, radius-md, padding 0 24px, full-width mobile. Hover `--color-primary-hover`; active scale none (reduced-motion safe); disabled: 55% opacity **+** label explains why if blocked by validation (never silently disabled without a hint). Focus: §9.2 ring.
- **Secondary button:** white bg, 2px `--color-primary` border, primary text. **Danger button:** `--color-danger` bg/white text (destructive confirm only); **danger-outline** for delete entry points. **Text/link button:** primary text, underline, min-height 52px hit area (padding), never bare 20px-tall links in body flows.
- **Card:** surface bg, 1px `--color-border`, radius-md, shadow-card, padding 20px. Tappable card: entire card is one link/button, contains worded affordance (“Paarunga →”), focus ring around whole card.
- **Category/filter chips:** pill, min-height 52px, padding 0 20px, icon + word 18px; unselected white + border-strong; selected primary bg + white + ✓. Chip rows wrap (home) or horizontal-scroll with visible cut-off hint (list filters) — never hide chips behind “more” without a worded button.
- **Inputs:** label above (18px semibold, always visible — placeholder is never the label), input 56px, 20px text, 2px `--color-border-strong`, radius-sm, white bg; help text below 17px muted; error: border `--color-danger` + ⚠ icon + message 17px danger below + `aria-invalid`. Selects same height with worded options (no cryptic codes). Date input same spec. Textarea min-height 120px.
- **Radio cards / checkbox cards:** full-width row ≥56px, 2px border, radius-md, 24px radio/checkbox visual, worded label 20px; selected = primary-soft bg + primary border + ✓. Used for where-applied, extra-money yes/no, name-display choice, reject reasons.
- **Big checklist checkbox row:** row min-height **64px**, padding 16px, checkbox visual **32×32px**, radius 8px, 2.5px border-strong; checked = primary bg + white ✓ (drawn, ≥20px) + row bg primary-soft + “✓ Ready” word right-aligned; document name 20px semibold, help line 17px muted below. Entire row toggles; real `<input type="checkbox">` (visually styled, keyboard/SR accessible), label wraps name.
- **Progress:** track 12px tall pill, `--color-surface-muted` track, `--color-primary` fill; text “3 / 7 ready” 20px semibold beside/above; `role="progressbar"` with `aria-valuenow/min/max` + `aria-valuetext="3 of 7 documents ready"` (localised).
- **Badges (status):** pill, min-height 32px, padding 4px 14px, 16px semibold, icon + word. Mapping — Applied: info-soft/info “📨 Applied” · In process: warning-soft/warning-text “⏳ In process” · Document kettaanga: danger-soft/danger “📋 Document kettaanga” · Ready/Approved: success-soft/success “✅ Ready” · Rejected: danger-soft/danger “✕ Rejected” · Mudinjidhu: primary-soft/primary “✓ Mudinjidhu” · Pending report: warning “⏳ Check pandrom” · Published: success “✓ Publish aayidhu” · Unverified: warning-soft/warning-text “⚠ User-reported · Unverified” (always, no exceptions).
- **Charge card:** accent-soft bg, 2px accent border-left (or full border), radius-lg, padding 24px; label “💰 OFFICIAL CHARGE” 16px bold accent (Tanglish/Tamil equivalents §11), amount 40px, source + link + checked date 17px, receipt line 18px semibold.
- **Red-flag card:** danger-soft bg, danger heading with ⚠, body 19px, worded help button (secondary). Never dismissible on service detail.
- **Bottom nav (mobile):** fixed, surface bg, top border, 4 items icon 26px + label 15–16px (nav label is the single allowed 15px? **No — 16px minimum stands**; shorten words instead: Home/Search/My Page/Help), item min-height 68px, active = primary-soft pill behind icon+label, bold, `aria-current`. Safe-area inset padding.
- **Top nav (desktop):** header band `--color-header-bg` or surface with border (Frontend picks one, consistently; if dark band, language toggle + login button must keep AA — white/green-on-dark checked in §7.1), worded links ≥52px hit height.
- **Tables → cards:** admin tables ≥768px: header row 17px semibold, row min-height 56px, zebra none (borders only), actions worded buttons. <768px: each row becomes a card with label:value lines — **no horizontal-scroll tables on mobile**.
- **Dialogs/sheets:** confirm dialogs centred card max-width 480px, title 22px, body 19px, two worded buttons stacked mobile (safe option first? — destructive confirm: `[Vendam, back]` secondary first, `[Aama, delete pannunga]` danger second), focus trapped, Esc closes, returns focus to opener. Status-change sheet same rules.
- **Toast/banner:** success/error banners inline at top of content (not floating toasts that vanish) for important outcomes; small transient confirmation (e.g. “Link copy aayidhu ✓”) may be a bottom bar above nav, `aria-live="polite"`, min-height 52px, dismiss worded button.
- **Icons:** one consistent line-icon set (e.g. Lucide-style), stroke ≥2px, sizes 20/24/26px, `aria-hidden="true"` (word carries meaning), never emoji as the *only* icon in final build — wireframe emoji in this doc are placeholders for line icons + words. Category icons must be recognisable (certificate=scroll/file, farmer=wheat/leaf, family=people, student=book, land=home/plot, job=briefcase, health=cross/heart, ID=card).

---

## 8. Responsive Breakpoints (360 → 1280)
| Width | Layout |
|---|---|
| **360–479px** (base, design first) | Single column, 16px padding, bottom nav, chips 2/row wrap, buttons full-width/stacked, service cards stacked. Must work at **360px with no horizontal scroll**. |
| **480–767px** | Single column, wider padding 20px, action buttons may go 2-col, chips 3/row. Bottom nav remains. |
| **768–1023px** (tablet) | Top nav replaces bottom nav; service list 2-col grid; detail: content 760px centred, charge+red-flag side-by-side if ≥900px else stacked; admin tables appear. |
| **1024–1280px+** (desktop) | Content max 1120px; home categories 4/row; service list 3-col; detail two-column: main (checklist/steps) + right rail 360px (charge, red-flag, where/how, share/print) — **rail order still charge → red-flag first**; dashboard 2-col cards. Beyond 1280px content stays centred, background fills. |
Breakpoints as CSS variables/media queries: `--bp-sm:480px; --bp-md:768px; --bp-lg:1024px; --bp-xl:1280px`. Fluid type: H1 `clamp(28px, 6vw, 36px)`, body fixed 20px (do not shrink body on small screens).

## 9. Accessibility, Motion, Print

### 9.1 Text zoom & reflow
Usable at **200% browser zoom** and 200% text-only zoom: no clipped labels, buttons wrap text (min-height, not fixed height, where labels can wrap in Tamil), no horizontal scroll at 360px-equivalent. Test with Tamil strings (longest) at 200%.

### 9.2 Keyboard & focus
- **Skip link** first focusable element: “Main content ku ponga / Skip to main content”, visible on focus, jumps to `<main id="main">`.
- **Focus-visible:** `outline: 3px solid var(--color-focus); outline-offset: 2px;` on every interactive element; never `outline:none` without replacement. Focus order = visual order. Dialogs trap + restore focus (§7.4).
- All actions reachable/operable by keyboard; checklist rows toggle with Space; chips/radios are native inputs/buttons.

### 9.3 Screen reader & live regions
- Landmarks: `header/nav/main/footer`; one `<h1>` per screen; heading order never skips.
- `aria-live="polite"` region for: checklist progress changes (“4 of 7 ready”), save/submit success, copy-link, read-aloud start/stop, language change confirmation. Form error summary `role="alert"` + focus.
- External official link announces “(official government site, pudhu tab la open aagum / opens in new tab)” via visually-hidden text; `rel="noopener"`.
- Images: decorative `alt=""`; meaningful icons `aria-hidden` with adjacent word (icon+word rule makes this safe).

### 9.4 Motion & print
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` — no slide/scale animations, skeleton shimmer off, smooth-scroll off. Default motion, if any: ≤200ms opacity only. No auto-playing anything.
- **Print stylesheet** (`@media print`): hide header nav/bottom nav/buttons/footer links; white bg, black text; checklist sheet per §5.4; tick squares bordered 18px; charge/source/date/red-flag/disclaimer included; `page-break-inside: avoid` on document rows; link URLs printed after official link text; body ≥14pt, headings ≥18pt.

---

## 10. Exact CSS Variable Names (Frontend must use these — no renames)

> Values updated 23 Dec 2026 night by the plain utility redesign, §16 (supersedes §7 colour/shape values; variable names unchanged).

Frontend defines all of these on `:root` and uses **only** these names for the corresponding values (Testing greps for them, §12):

```css
:root{
  --color-bg:#F4F5F6; --color-surface:#FFFFFF; --color-surface-muted:#ECEEF0;
  --color-text:#1B1F23; --color-text-muted:#4B5563;
  --color-header-bg:#FFFFFF; --color-header-accent:#4B5563;
  --color-primary:#14532D; --color-primary-hover:#0F4023; --color-primary-soft:#E7EFE9;
  --color-on-primary:#FFFFFF;
  --color-accent:#14532D; --color-accent-soft:#FFFFFF;
  --color-danger:#B42318; --color-danger-soft:#FDF0EF;
  --color-success:#137333; --color-success-soft:#E8F3EC;
  --color-warning-text:#7A4D00; --color-warning-soft:#FBF3E2;
  --color-info:#1D4E89; --color-info-soft:#EBF1F8;
  --color-border:#D4D9DE; --color-border-strong:#6E7781; --color-focus:#1D4E89;
  --font-family:"Noto Sans Tamil","Tamil Sangam MN","Latha","Nirmala UI",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  --font-size-body:18px; --font-size-secondary:16px; --font-size-min:15px;
  --font-size-h1:28px; --font-size-h2:22px; --font-size-h3:19px;
  --font-size-charge:34px; --font-size-stat:30px;
  --line-height-body:1.55; --line-height-heading:1.3;
  --space-1:4px; --space-2:8px; --space-3:12px; --space-4:16px;
  --space-5:24px; --space-6:32px; --space-7:48px; --space-8:64px;
  --radius-sm:4px; --radius-md:6px; --radius-lg:8px; --radius-pill:999px;
  --shadow-card:none;
  --shadow-raised:0 2px 8px rgba(27,31,35,.18);
  --tap-min:44px; --button-height:46px; --input-height:48px;
  --bottom-nav-height:60px; --content-max:1120px; --reading-max:760px;
  --bp-sm:480px; --bp-md:768px; --bp-lg:1024px; --bp-xl:1280px;
}
```
Note: CSS variables cannot be used inside `@media` conditions — breakpoints are documented tokens; Frontend writes the literal px in media queries matching `--bp-*` values. No hard-coded hex colours outside `:root` (except print black/white).

---
## 11. Copy Tone Guide

### 11.1 Tone rules
- Speak like a helpful neighbour, respectful “neenga” form in Tamil/Tanglish. Short lines. Action word first on buttons (“Save pannunga”, not “Pannunga save”).
- Say what will happen before it happens (“First check pannuvom, apram publish aagum”). Say what did **not** happen when relevant (“SevaiReady la apply panna mudiyadhu — official site la dhaan”).
- Money, dates, counts always as digits + word. Never blame the user in errors (“Password thappu” → “Password sari illa. Thirumba try pannunga.”).
- No fear copy, no “scam/fraud” accusations against named centres in UI copy; red-flag copy teaches the user what to ask (“Receipt kelunga”), reports stay “user-reported, unverified”.

### 11.2 Key labels — Tanglish (primary) / தமிழ் / English
| Key | Tanglish | தமிழ் | English |
|---|---|---|---|
| Search | Thedunga | தேடுங்கள் | Search |
| Search placeholder | income certificate / varumaanam / வருமானம் — type pannunga | வருமானம் / varumaanam / income certificate — எழுதுங்கள் | Type: income certificate / varumaanam / வருமானம் |
| Home | Home | முகப்பு | Home |
| My page | En Page | என் பக்கம் | My Page |
| Help | Udhavi | உதவி | Help |
| Back | Pinnaadi | பின்னாடி | Back |
| Official charge | Official charge | அதிகாரப்பூர்வ கட்டணம் | Official charge |
| Checked on | Checked on | சரிபார்த்த நாள் | Checked on |
| Papers checklist | Papers checklist | ஆவணங்கள் பட்டியல் | Documents checklist |
| Ready | Ready | தயார் | Ready |
| All ready | Ellame ready! Centre ku pogalam. | எல்லாமே தயார்! மையத்துக்குப் போகலாம். | All ready! You can go to the centre. |
| Extra money asked? | Extra panam ketta? | கூடுதல் பணம் கேட்டால்? | If extra money is asked? |
| Ask for receipt | Receipt kandippa vaangunga. | ரசீது கண்டிப்பாக வாங்குங்கள். | Always take the receipt. |
| Save | Save pannunga | சேமியுங்கள் | Save |
| Saved | Saved! My Page la irukku. | சேமிச்சாச்சு! என் பக்கத்தில் இருக்கு. | Saved! It is in My Page. |
| Print | Print pannunga | அச்சிடுங்கள் | Print |
| Share | Share pannunga | பகிருங்கள் | Share |
| Read aloud | Padichu kaattu | படித்துக் காட்டு | Read aloud |
| Pause / Stop | Pause / Stop | நிறுத்து / முடி | Pause / Stop |
| Login | Login pannunga | உள்நுழையுங்கள் | Log in |
| Register | Pudhu account create pannunga | புது கணக்கு உருவாக்குங்கள் | Create a new account |
| Show / Hide password | Kaattu / Maraichidu | காட்டு / மறை | Show / Hide |
| Track application | Apply panniten — track pannunga | விண்ணப்பிச்சாச்சு — கண்காணியுங்கள் | I applied — track it |
| Follow-up due | Inniki follow-up pannunga | இன்னிக்கு கேளுங்கள் | Follow up today |
| My experience | En experience sollunga | என் அனுபவத்தைச் சொல்லுங்கள் | Share my experience |
| Pending | Check pandrom | சரிபார்க்கிறோம் | We are checking |
| Unverified badge | User-reported · Unverified | மக்கள் சொன்னது · சரிபார்க்கப்படவில்லை | User-reported · Unverified |
| Try again | Thirumba try pannunga | மீண்டும் முயற்சி செய்யுங்கள் | Try again |
| Loading | Loading… konjam wait pannunga | ஏற்றுகிறது… கொஞ்சம் காத்திருங்கள் | Loading… please wait |
| No results | Indha peru la service illa. Vera peru try pannunga. | இந்தப் பெயரில் சேவை இல்லை. வேறு பெயர் முயற்சி செய்யுங்கள். | No service with this name. Try another name. |
| Secret warning | Aadhaar / PAN / OTP number inga type pannadhinga. | ஆதார் / PAN / OTP எண்ணை இங்கே எழுதாதீங்க. | Do not type Aadhaar / PAN / OTP numbers here. |
| We never ask | Aadhaar / PAN / OTP inga ketka maattom. | ஆதார் / PAN / OTP இங்கே கேட்க மாட்டோம். | We never ask for Aadhaar / PAN / OTP here. |
| Wrong password | Password sari illa. Thirumba try pannunga. | கடவுச்சொல் சரியில்லை. மீண்டும் முயற்சி செய்யுங்கள். | Password is not correct. Please try again. |
| Required field | Idhu kandippa venum. | இது கண்டிப்பாக வேணும். | This is required. |
| Official site note | Idhu official government site. Anga dhaan apply pannanum. | இது அதிகாரப்பூர்வ அரசு தளம். அங்கேதான் விண்ணப்பிக்கணும். | This is the official government site. Apply there. |
| Delete account | Account delete pannunga | கணக்கை நீக்குங்கள் | Delete my account |
| Download my data | En data download pannunga | என் தகவலைப் பதிவிறக்குங்கள் | Download my data |

### 11.3 Disclaimer wording (exact — footer short + full card)
**Tanglish (full):** “Idhu government website illa. SevaiReady oru udhavi website dhaan — papers enna venum, official charge evlo nu munnaadiye theriyapadutha. Apply panna, official government site illa e-Sevai centre ku dhaan poganum. Inga panam katta mudiyadhu, Aadhaar/PAN/OTP ketka maattom. Charge details source-oda kuduthirukkom, checked date-um irukku — pogum munnaadi oru time check pannikonga.”

**தமிழ் (full):** “இது அரசு இணையதளம் அல்ல. SevaiReady ஒரு உதவி இணையதளம் மட்டுமே — என்ன ஆவணங்கள் வேணும், அதிகாரப்பூர்வ கட்டணம் எவ்வளவு என்பதை முன்னாடியே தெரியப்படுத்த. விண்ணப்பிக்க, அதிகாரப்பூர்வ அரசு தளம் அல்லது e-Sevai மையத்துக்குத்தான் போகணும். இங்கே பணம் கட்ட முடியாது, ஆதார்/PAN/OTP கேட்க மாட்டோம். கட்டண விவரம் ஆதாரத்தோடு கொடுத்திருக்கோம், சரிபார்த்த நாளும் இருக்கு — போகும் முன்னாடி ஒரு முறை சரிபார்த்துக்கோங்க.”

**English (full):** “This is not a government website. SevaiReady is only a help website — to know in advance which documents you need and what the official charge is. To apply, go to the official government site or an e-Sevai centre. You cannot pay here, and we never ask for Aadhaar/PAN/OTP. Charges are shown with their source and checked date — please verify once before you go.”

**Footer short (all pages, chosen language):** Tanglish: “Idhu government website illa · SevaiReady by CodeQor · [Udhavi / Helplines]” (Tamil/English equivalents per table tone).

### 11.4 Help / Helplines screen content structure
Sections in order: (1) Extra panam ketta enna pannanum? — 4 steps (receipt kelunga → official charge kaattunga → vera centre paarunga → complaint number ku call pannunga); (2) Paper reject aana enna pannanum?; (3) Helpline numbers list — **only numbers verified by Backend/Admin with source + checked date shown beside each** (design provides the card layout; no number is hard-coded from this spec); each number is a `tel:` link, ≥52px, number in 24px; (4) Full disclaimer (§11.3); (5) “SevaiReady pathi” — what it is/is not, CodeQor credit. Empty helpline state (no verified numbers yet): honest card “Helpline numbers check panni add pandrom. Adhu varaikkum centre la complaint register la ezhudhunga.” — never invent numbers.

---

## 12. Testing Verification Checklist (design acceptance)

Testing signs off each line with evidence (screenshot/measurement), not opinion:

**Tokens & type**
- [ ] All §10 CSS variables exist on `:root` with exact names/values; no hard-coded hex outside `:root` (grep).
- [ ] Computed body font-size ≥18px (target 20px); no text anywhere <16px (computed-style audit, incl. badges/footer/nav).
- [ ] Tamil font stack applied; Tamil renders correctly with webfont blocked; line-height ≥1.6 body; no letter-spacing on Tamil.
- [ ] Colour pairings match §7.1 table (spot-check primary button, charge card, danger card, muted text).

**Targets & layout**
- [ ] Every button/chip/nav item/link-in-flow 44–48px tall (measured at ~390px); primary buttons 46px, chips/lang/back 44px, inputs 48px; checklist rows ≥56px with 28px box; gaps ≥8px; buttons must not dominate the screen (owner correction, §14.0).
- [ ] No horizontal scroll at 360px on every screen (§3.1 list); usable at 200% zoom; bottom nav never covers last content/button.
- [ ] Breakpoints 480/768/1024/1280 behave per §8; admin tables become cards <768px; detail rail order charge→red-flag at desktop.

**No dead buttons / flows**
- [ ] Click every button/link/chip on every screen in all 3 languages: each does its §4/§5 action (incl. Read aloud play/pause/stop, Share fallback copy, Print, Report this, export download, delete two-step).
- [ ] Guest flow: home→checklist ≤3 taps; ticks persist after reload (guest) and carry into saved checklist after login; return-to after login/register works from Save/Tracker/Report/My Page.
- [ ] Language toggle: switches in place (scroll/ticks/form preserved), persists across reload + login, `<html lang>` updates, search finds service in all 3 scripts under each UI language, zero untranslated strings.
- [ ] Tracker: add/edit/status-change appends history, follow-up due/overdue shows on dashboard + list; report: submit→pending→approve→public with unverified badge / reject→reason in My reports; admin: queue approve/reject, service save blocked without charge source+date, stale-charge highlight.
- [ ] Every screen shows correct loading/empty/error/success states (§5.15); offline checklist still tickable; 404 and session-expired flows per §4.7.

**Accessibility & safety copy**
- [ ] Keyboard-only walkthrough of guest + login + tracker flows; focus-visible ring on everything; skip link works; dialog focus trap/restore; `aria-live` announcements fire (progress/save/language).
- [ ] Status/badge meaning survives greyscale screenshot (icon+word present); reduced-motion respected.
- [ ] Print preview = §5.4 single sheet with ticks, charge+source+date, red-flag, disclaimer; no nav/buttons on paper.
- [ ] Disclaimer (§11.3) present: footer every page, service detail, help; unverified badge on 100% of public reports; secret-warning on every free-text field; **no Aadhaar/PAN/OTP/payment field exists anywhere** (form audit).
- [ ] Charge card on every service shows amount + source + checked date, or honest “centre la kelunga” — never blank/guessed.

---

## 13. Handoff Notes for Frontend / Backend / Testing

1. Build order suggestion: tokens (§10) → components (§7.4) → guest screens (§5.1–5.3, 5.10, help) → auth + dashboard/tracker/reports → admin → print/offline polish. Design sign-off gate: UI/UX reviews screenshots at 360px + 1280px in Tanglish **and** தமிழ் before Testing sign-off.
2. Any deviation from this spec (order of cards on service detail, target sizes, copy in §11.2/§11.3, variable names) needs UI/UX + Manager approval — do not silently “improve” it.
3. Content dependency (Backend/Admin): real service data with charge source + verified date per service; helpline numbers only when verified (§11.4). Design must never be filled with invented charges/numbers to look complete.
4. No publish/deploy/spend/login-setting change without Owner (Sreejith) approval, per Full Stack Developer Company Team charter.

*— UI/UX Designer Team. Sevai centre ku poradhukku munnaadi, ready-a po.*

---

## 14. Real-World Upgrade Design (23 Dec 2026, evening — Owner: "real world use pannura maari maathu")

UI/UX Designer Team designed this section first; Frontend/Backend/Database
build to it. Everything in §1–§13 still stands (guest-first, trilingual,
no dead buttons) except target sizes, corrected in §14.0 below. This section only adds what a real
person opening the live link needs. No new colours/fonts/tokens.

### 14.0 Button size correction (owner must-fix, supersedes §3–§12 sizes)
Owner, after using the live app: "Ithuvla SevaiReady mattum buttons ellam
perusa iruku" (in SevaiReady only, all buttons are too big). Redesign:
- Primary/secondary/danger buttons: **46px** min-height (was 56px),
  17px semibold text (was 20px), padding 10px 18px (was 12px 24px),
  icon 20px. Full-width only where the action is the screen's main job;
  action grids go 2-column from 480px so six actions don't fill a screen.
- Chips, language toggle, back button, top/bottom nav items: **44px**
  (was 52–68px), 15–16px text. Inputs **48px** (was 56px), 18px text.
  Radio/checkbox rows 48px; checklist rows 56px with 28px box (was
  64px/32px). Card padding 16px, body text 18px/1.55 — more content
  per screen on a ~390px phone.
- Accessibility kept: ≥44px targets (WCAG 2.5.8 AA minimum is 24px;
  44px matches platform guidance), worded labels, focus ring, contrast
  unchanged, browser text zoom still reflows. Testing verifies the
  computed size rules in CSS + renders at ~390px width.

### 14.1 First open (5-second value)
- Static boot splash inside `#main` (visible before JS runs / while the
  free host wakes): brand, tagline, "First open konjam time aagum —
  wait pannunga" in Tanglish + Tamil + English, and the not-a-government
  line. Replaced by the real screen as soon as the app renders.
- Home hero keeps search above the fold, then a **trust strip** (icon+word
  chips, not colour-only): "Government website illa", "Panam katta
  mudiyadhu", "Aadhaar/OTP ketka maattom", "Login illama paakalam".
- Every loading state carries the wake-up hint ("first open / sleep apram
  konjam time aagum"); every error state keeps **Try again** + **Home**,
  and says "Internet illa" plainly when the device is offline.

### 14.2 Trust pages (footer on every screen)
- `#/privacy` — what is stored (account name/email, saved checklists,
  trackers, reports, feedback), what is never asked (Aadhaar/PAN/OTP/
  payment), redaction of reports/feedback, export + delete routes,
  cookies (login session only), no ads/tracking sale.
- `#/terms` — disclaimer/terms: guide only, not government, fees can
  change, verify on official site, community reports unverified,
  centre-finder results come from Google Maps, no application/payment.
- `#/about` — SevaiReady by CodeQor, who it helps, how to give
  feedback/correction. No invented contact email/phone: contact is the
  in-app feedback form (owner can add a public email later).
- Footer links: Help, All services, Reports, Privacy, Terms, About,
  Feedback — all worded buttons (44–46px, §14.0).

### 14.3 Correction / feedback (real, moderated)
- `#/feedback` form (guest or logged-in): kind (wrong info/correction,
  app problem, report problem, other), optional service, message,
  optional reply email. Secret warning shown; phone/Aadhaar/PAN/email
  inside the message are redacted before storage, same as reports.
- Entry points: service detail ("Indha info thappu-na sollunga"), report
  cards ("Indha report-la problem"), footer, About, Help. The old
  toast-only "report this" button is removed — every tap must save.
- Admin `#/admin/feedback`: queue with new/read/resolved, mark + delete.
  Feedback is never public.

### 14.4 Nearby centre finder (no fake listings)
- Card on Home + service detail: user types area/town/district, taps
  "Maps-la paarunga" → Google Maps search URL
  (`https://www.google.com/maps/search/?api=1&query=e-Sevai+CSC+centre+<area>`)
  in a new tab. No API key, no invented centre list, honest note:
  "List Google Maps-la irundhu varum; pogum munnaadi centre open-a nu
  check pannunga." Empty area = inline error + focus, never a dead tap.
- Tracker detail: if office/district saved, same Maps search for that
  office; plus a plain "next step" line per status/due date
  (overdue → office-ku poonga/call pannunga with reference number;
  need-document → paper eduthuttu poonga; completed → mudinjidhu).

### 14.5 Shareability + print
- Service/saved checklist: WhatsApp share (text refreshes with ticks),
  native Share, **Copy checklist text**, **Copy link** (separate, worded),
  Print. Shared text ends with link + not-government line.
- `<title>` updates per screen; meta description, Open Graph/Twitter,
  canonical, theme-color, favicon + app icons in `index.html`.
- Print: `@page` margins, hide finder/feedback/install/nav/buttons,
  keep charge + source + checked date + ticks + disclaimer on paper.

### 14.6 PWA / offline (honest)
- Installable manifest (name, icons 192/512 + maskable, theme/background
  from §10 tokens, standalone). Install card on Home: real install
  prompt when the browser offers it, otherwise worded browser-menu
  steps — never a button that does nothing.
- Service worker: app shell cache-first; catalogue GETs
  (`/api/services`, `/api/categories`, service detail, `/api/stats`)
  network-first with cache fallback so guides open offline after one
  online visit. **Never** cache auth/account/admin/report writes or
  personal data. Offline banner when connectivity drops; cached ticks
  keep working; saving/tracking honestly needs internet.

### 14.7 Fee freshness + accessibility
- Charge card always: amount + source link + checked date. If checked
  date is >90 days old, a warning line appears: "Charge maaralam —
  official site-la oru time check pannunga." Never a guessed fee.
- Labels on every new input, focus-visible ring (§9.2), icon+word
  everywhere, 200% zoom reflow, forced-colours borders, reduced motion.

### 14.8 Acceptance (Testing)
- Privacy/Terms/About/Feedback reachable from footer in all 3 languages;
  feedback saves (guest + user), redacts secrets, admin can
  read/resolve/delete; export includes own feedback; account delete
  anonymises feedback + clears reply email.
- Centre finder builds a Maps search URL from typed area only; empty
  area errors; no centre names hard-coded anywhere.
- Manifest/icons/sw/robots/sitemap served; sw never caches `/api/auth`,
  `/api/me`, `/api/admin`; WhatsApp text reflects current ticks.

---

## 15. Language-Only Change (23 Dec 2026 night — Owner: English and Tamil only)

UI/UX Designer Team brief, before Frontend/Backend/Database/Testing:
- Switcher is `English | தமிழ்` only (§2.1), remembered on device and
  account (§2.2); legacy Tanglish preference migrates to English.
- **Change ONLY language.** Layout, colours, icons, flows and the
  normal button sizes from §14.0 (primary 46px etc.) do not change.
- All 18 services are fully English + Tamil: titles, who, documents,
  steps, mistakes, charges and source labels. No fee is invented or
  changed; amounts, sources and checked dates stay exactly as verified.
- Catalogue content must reach the production database on deploy:
  a one-time, version-gated catalogue sync updates existing service
  rows (and their documents/steps/mistakes) with the new English/Tamil
  content, inserts any missing service, and never touches user data
  (accounts, checklists, trackers, reports, feedback). Schema change
  is additive only (new `*_en` / `*_ta` charge/days/source columns);
  rolling back to the previous code remains safe.
- Acceptance: automated language audit (both languages complete, no
  Tanglish toggle or display strings), full test suite green on
  SQLite + Postgres (pg-mem), and a local production smoke check in
  both languages (health, 18 services, English search, Tamil search).

---

## 16. Plain Service-Utility Redesign (23 Dec 2026 night — Owner: apps look AI-made)

UI/UX Designer Team brief, before Frontend. Layout, flows, features,
English | தமிழ், all 18 services/fees and the owner button sizes
(primary 46px, chips/nav 44px, inputs 48px, §14.0) do not change.
Only the visual language changes: from a warm, decorated product look
to the plain look of a real service utility.

### 16.1 Reference analysis — real service / government utility apps

Patterns observed across the utilities common people already use
(Tamil Nadu e-Sevai citizen portal, UMANG, DigiLocker, IRCTC-style
booking/service pages, and GOV.UK as the plain-language utility
reference). These are pattern observations, not copied branding —
SevaiReady must never look like an official government site:

- **White or light-grey page, white content panels.** No cream/paper
  tint, no coloured page background. Content is separated by thin
  grey borders and spacing, not by floating shadowed cards.
- **One institutional colour** used sparingly: header rule, links,
  primary buttons, selected states. Everything else is black/grey
  text on white. Colour is information, never decoration.
- **Plain header:** white bar, service name in text, simple worded
  navigation with an underline for the current section. No dark
  banner, no accent-coloured tagline, no pill navigation.
- **Lists, not tiles:** services are rows with a title, one line of
  grey detail, and a chevron/action word — like a service list on a
  portal, scannable by elderly users.
- **Rectangular controls:** buttons, inputs, filters and status
  labels have small (4–6px) corners. Pills everywhere read as a
  consumer/AI product, not a utility.
- **Alerts are panels with a thick left rule** in the semantic
  colour (red/amber/blue/green) on a pale tint or white — the
  standard government-alert pattern — not fully coloured cards.
- **Tables and forms look like forms:** grey header row, hairline
  row borders, 1px input borders, labels above fields, one primary
  action per screen section, secondary actions plain/white.
- **No decoration:** no gradients, glow, glass, emoji icons,
  illustration heroes or marketing stat tiles. Line icons only,
  always beside a word. Trust comes from source + date + plain
  wording, not from colour.

### 16.2 Design system (supersedes §7 values; tokens in §10)

- **One primary:** deep green `#14532D` (hover `#0F4023`, soft tint
  `#E7EFE9`). Why green, and why this green: "ready / go" is the
  product's one idea (go ready, tick done, charge confirmed); green
  is also deliberately **not** the blue of TN e-Sevai/UMANG-style
  official portals, so nobody mistakes SevaiReady for the government
  site itself. It is dark and desaturated — an institutional green,
  not a bright app green. White text on it is 9.11:1.
- **Neutrals do the rest:** page `#F4F5F6`, panels `#FFFFFF`, muted
  panel `#ECEEF0`, text `#1B1F23` (15.19:1 on page), muted text
  `#4B5563` (6.92:1 on page), borders `#D4D9DE`, strong border
  `#6E7781` (4.55:1, for inputs/filters). The old cream background,
  dark-green header band and yellow header accent are removed.
- **Semantic colours only, only where they mean something:**
  danger `#B42318`, warning `#7A4D00`, info `#1D4E89`, success
  `#137333`, each with a pale tint for alert panels. The old orange
  "accent" for money is gone — the official charge is plain dark
  text on white with a green left rule; the amount itself is the
  emphasis. `--color-accent` now equals the primary so no second
  brand colour exists. Focus ring is info blue, 3px, offset 2px.
- **Flat:** no gradients, no glow, `--shadow-card:none`; one small
  shadow remains only under modal/toast/speech bar (things that
  genuinely float). 1px borders everywhere; 3–4px coloured rules
  only for header, alerts, charge/red-flag/centre panels, current
  nav and stat tops.
- **Shape:** one radius scale — 4px controls/labels, 6px panels,
  8px modal. Pills survive only on the progress track. Chips,
  badges, language toggle and back link are rectangular/plain.
- **Type:** unchanged family and scale (body 18px, secondary 16px,
  min 15px, h1 28 / h2 22 / h3 19, charge 34px) for elderly
  readability; weights calmed from 800 to 700 headings / 600 labels.
- **Spacing:** unchanged 4/8px scale (§10). Button sizes unchanged:
  primary 46px, chips/nav/language 44px, inputs 48px, bottom nav
  60px (§14.0 owner fix stays).
- **Icons:** existing inline SVG line icons only, `currentColor`,
  always with a word. No emoji icons anywhere.
- **Dark mode:** none exists in the app and none is added — a plain
  light utility theme matches the reference services and keeps
  print/forced-colours behaviour simple. (Honest limit, §16.4.)

### 16.3 What changes on every screen (Frontend checklist)

- Header/footer/bottom nav: white header with 4px primary top rule,
  primary wordmark + grey "by CodeQor", underline current nav;
  segmented rectangular English | தமிழ் toggle; grey footer with
  plain underlined links; bottom nav current item = primary text +
  top rule, no tinted pill.
- Home/search/services: plain heading + search box, rectangular
  filter chips, service rows (white, 1px border, title underlines
  on hover), trust strip as a bordered text row with check icons —
  no tinted trust pills.
- Service detail/checklist: charge panel white + green rule, dark
  amount; red-flag panel white + red rule; checklist rows 1px,
  ticked = soft green tint; thin progress bar.
- Tracker/reports/feedback/auth/account/admin: same panels, forms,
  badges and banners; admin table gets a grey header row; due /
  overdue cards use a left rule instead of a full tint.
- Privacy/Terms/About, boot splash, offline bar, empty/error/
  loading states: same plain panels and left-rule alerts; boot
  note is a warning-rule panel, not a coloured box.
- Print: unchanged behaviour (black on white, chrome hidden).
  PWA theme/background and app icon updated to the new palette
  (flat primary square, white document, green tick, grey lines —
  no cream/yellow/orange).

### 16.4 Acceptance (Testing)

- Design scan test: no `gradient`, no glow/shadow on cards, no
  emoji in `public/`, old cream/yellow/orange hexes gone, radius
  tokens ≤8px, primary token is the single brand colour, button
  size tokens unchanged (46/44/48).
- §10 token-match test stays green; full suite green; local
  production smoke (health, 18 services, English + Tamil search).
- Honest limits: no dark mode (not present before, not added);
  reference analysis is pattern-level from known utility design,
  not a pixel audit of live portals; final look still needs the
  owner's phone check after redeploy approval.
