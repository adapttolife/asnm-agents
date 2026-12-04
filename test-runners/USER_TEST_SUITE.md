# Adaptive Sports Near Me (ASNM) — Regression Bot Script & User Test Suite

---

## Part 1 — Step-by-Step User Test Scripts (Manual Beta & Automated Parity)

Test on both **desktop (1280×800)** and **mobile (390×844 iPhone viewport)**. On any failure, capture URL, screenshot, browser/device, and expected vs. actual result.

### TS-00: Beta Gate & Magic-Link Sign-In (Production Only, Outside Dec 1 Window)

| Step | Action | Expected Result |
| :---- | :---- | :---- |
| 1 | Open `https://adaptivesportsnearme.com/` in a fresh/incognito browser | Beta gate renders (*"Adaptive Sports Near Me beta"*, email field, *"Email me a sign-in link"*). No directory data appears. |
| 2 | `GET https://adaptivesportsnearme.com/api/config` unauthenticated | HTTP `401` JSON `{"ok":false,"error":"Beta access is required."}`. |
| 3 | Submit an unapproved email (e.g., `not-a-tester@example.com`) in the UI | API returns `403`; UI opens the invitation dialog (*"Beta access is by invitation — To request access to beta testing, email Karen at [VetsGetGoing@gmail.com](mailto:VetsGetGoing@gmail.com)"*). |
| 4 | Type `notanemail` in the UI (then test direct `POST /api/beta-auth/request-link` with `{"email":"notanemail"}`) | Browser native `reportValidity()` blocks UI submit with no network call; direct API call returns `422` (`"Enter a valid email address."`). |
| 5 | Submit an approved beta email (e.g., `dougsalcedo@gmail.com`) | API returns `200`; UI displays *"Check your email for a one-time sign-in link."* Email arrives from `hello@mail.adaptivesportsnearme.com` (subject: *"Your Adaptive Sports Near Me beta sign-in link"*). |
| 6 | Open email link (`GET /api/beta-auth/verify?token=...`) | Confirmation screen renders (*"You are almost in"*, button **"Open the beta"**); token is **not** consumed by GET alone. |
| 7 | Click **"Open the beta"** (`POST /api/beta-auth/verify`) | `303` redirect to `/`; `asnm_beta` cookie set (`HttpOnly; Secure; SameSite=Lax`, 5-day TTL); Home directory loads. |
| 8 | Re-open the same email link in (a) the **same signed-in browser** and (b) a **separate incognito browser with no session** | (a) Already signed in → `303` redirect straight to `/`. (b) No session \+ used token → `401` page *"This link did not work"* with **"Send me a new link"**. |

### TS-01: Location Search, Filters, & Listing Detail (Primary Flow)

| Step | Action | Expected Result |
| :---- | :---- | :---- |
| 1 | On `/`, search `Milwaukee, WI` (no sport filter) | Navigates to `/near/Milwaukee%2C%20WI`; results group as in-city → within radius → elsewhere in state → statewide, verified first. |
| 2 | Change distance picker (`?mi=25` → `50` → `100` → `250`) | Counts and distance labels update cleanly; URL query updates and persists on reload. |
| 3 | Apply a sport filter (`?s=`) and a "Who it's for" chip (`?w=`) | List narrows to matching organizations; reloading preserves filters. No card displays the word *"unverified"*. |
| 4 | Search a 5-digit ZIP (e.g., `60601`) | Resolves to Chicago, IL area and displays nearby programs. |
| 5 | Enter gibberish location (`zzzzzz99999`) | Shows *"We couldn't find "zzzzzz99999". Try a city and state, like Springfield, IL, or a 5-digit ZIP code."* |
| 6 | Click **"Use my location"** and deny browser permission | Shows *"We couldn't get your location. Type your city instead."* |
| 7 | Click an organization card | Navigates to `/organizations/:uuid`; shows name, place, sports, "Who it's for", child programs (if any), check/verification status, and provider links. |

### TS-02: Browse by Sport, State, A–Z Lists, & Interactive Map

| Step | Action | Expected Result |
| :---- | :---- | :---- |
| 1 | Open `/sports` and pick a sport (e.g., `/sports/pickleball`) | Sport guide renders with matching programs, open grants, and seasonal/upcoming events. |
| 2 | Filter `/sports/skiing` by a state with zero listings | Shows \*"No skiing listed in yet."\*, nearby multi-sport suggestions (if any), and \*\*"Tell us about one"\*\* (\`/add/program\`). |
| 3 | Open `/states` → select `WI` (`/states/WI`) → click **Map** (`/states/WI?map=1`) | Interactive map loads with clustered pins and zero CSP console errors; clicking a pin previews and opens the listing. |
| 4 | Open `/organizations` and `/programs` | A–Z browsable lists load cleanly. |
| 5 | Visit `/sports/not-a-real-sport` and `/states/ZZ` | Both return HTTP `404` with clear navigation back. |

### TS-03: Events, Yearly Series, & Feeds

| Step | Action | Expected Result |
| :---- | :---- | :---- |
| 1 | Open `/events` | Loads upcoming events (currently 5 in prod), yearly series, and **"Add an event"** CTA. |
| 2 | Open a yearly series (`/events/:slug`) | Shows host, usual month/season, edition dates, and registration link. |
| 3 | Fetch `/events.ics` and `/events.xml` | Both return HTTP `200` with `text/calendar` and RSS 2.0 XML respectively. |

### TS-04: Grants Directory & Detail

| Step | Action | Expected Result |
| :---- | :---- | :---- |
| 1 | Open `/grants` and switch across all three tabs: **Athlete** (`/grants`), **Program** (`?a=program`), **All** (`?a=all`) | Each tab filters accurately and updates the URL query (45 total grants in prod). |
| 2 | Open a grant (`/grants/:uuid`) | Displays eligibility, award details, external application link, and **Save** button. |
| 3 | Visit `/grants/00000000-0000-0000-0000-000000000000` | Returns HTTP `404` grant-not-found state. |

### TS-05: Listing Check-Up & "Something's Wrong?" Fix Flow

| Step | Action | Expected Result |
| :---- | :---- | :---- |
| 1 | Open `/update/:uuid` for a test organization | Displays relationship choices: **"I'm with this organization"**, **"I've been"**, and **"Something else"**. |
| 2 | Open `/update/:uuid?fix=1` | Skips relationship screen and opens fix reasons directly as **Step 1 of 2**. |
| 3 | Complete visitor fix (*"I've been"* → reason → note → Turnstile → submit) | `POST /api/submit-program` with `lid` returns `200`; original `organizations` row remains unchanged. |
| 4 | Complete organization flow (*"I'm with this organization"* → *"Something changed"*) | Walks up to **Step 8 of 8**, enforces required email, preserves answers across Back/Next, and posts `checkup` JSON (`200`). (*"Yes, it's all still right"* \= 2 steps; *"We don't run this anymore"* \= 3 steps.) |

### TS-06: Submit Missing Organization, Program, & Event

| Step | Action | Expected Result |
| :---- | :---- | :---- |
| 1 | On `/add/organization` and `/add/program`, submit with blank required fields | Inline validation flags **Organization**, **State**, and **Your email** (Program name stays optional); no API request fires. |
| 2 | Submit a valid test org/program with Turnstile (staging only\!) | Returns `200` (*"Thanks. A person on our team will check it before it goes live..."*), creates hidden draft (`is_public=0`), and sends receipt. |
| 3 | On `/add/event`, enter a non-`https://` URL | Blocked with *"Enter the event website. It starts with https\://"*. |
| 4 | Submit a valid test event with Turnstile (staging only\!) | Returns `200` (*"Thanks. A person checks every event before it goes live."*) with link back to `/events`. |
| 5 | (Prod security check) `POST /api/submit-program` with empty/invalid `cf_token` | On **prod**, returns `403` (*"Verification failed. Please reload the page and try again."*). *(Passes on staging if `TURNSTILE_SECRET_KEY` is unset.)* |

### TS-07: Saved Favorites & Account (`/account`)

| Step | Action | Expected Result |
| :---- | :---- | :---- |
| 1 | Signed out of profile, click **"Sign in to save"** on a listing | Routes to `/account` showing *"Save what matters to you"* and magic-link form. |
| 2 | Request link (`POST /api/profile-auth/request-link`, 15-min TTL) and confirm | Sets 5-day profile session; `/account` displays *"Nothing saved yet"* \+ **"Browse sports"**. |
| 3 | Click **Save** on an org, a grant, and a sport | Button toggles to **Saved** (`POST /api/profile/saved`); all three list on `/account`. |
| 4 | Test **Sign out** and **Sign out everywhere** across two tabs | Session clears cleanly; second tab loses saved state on reload. |

### TS-08: Provider Self-Service Dashboard (`/manage`)

| Step | Action | Expected Result |
| :---- | :---- | :---- |
| 1 | Open `/manage` (requires active beta session on prod outside Dec 1\) | Shows organization magic-link sign-in screen. |
| 2 | Sign in via `/api/org-auth/request-link` (15-min TTL) \+ confirm | Lists managed organization(s) at `/manage/organizations`. |
| 3 | Edit org details (`/manage/organizations/:id/edit`) and Save | Sends `PATCH /api/organizations/:id/manage` (`200`); changes persist on reload. Unsupported methods return `405`. |
| 4 | Add, edit, and delete a test program (staging only\!) | Creates, updates, and deletes cleanly via `/api/organizations/:id/manage/programs(/:id)`. |

### TS-09: Newsletter Subscribe & Signed Unsubscribe

| Step | Action | Expected Result |
| :---- | :---- | :---- |
| 1 | Submit newsletter form with valid test email \+ Turnstile (`POST /api/subscribe`) | Returns `200 {"ok":true,"confirm":true}` (or `existing:true`); adds contact to Resend Topic; welcome email delivered. |
| 2 | Open signed `/unsubscribe` link from email | Returns `200` confirmation page (GET does not auto-unsubscribe). |
| 3 | Tamper with 1 character of `/unsubscribe` token | Returns HTTP `400`. |

### TS-10: Mobile, Accessibility (WCAG 2.2 AA), Static Pages, & Resilience

| Step | Action | Expected Result |
| :---- | :---- | :---- |
| 1 | Check Home, `/near/...`, `/organizations/:uuid`, `/grants`, `/add/program` at 390×844 | Zero horizontal overflow; sticky bar readable; drawer opens/closes cleanly. |
| 2 | Keyboard-only pass (Tab, Shift+Tab, Enter, Escape) \+ axe-core WCAG 2.2 AA audit | Focus traps inside open sheets (`trapFocus`), Escape restores focus, zero critical/serious axe violations. |
| 3 | Block `/api/listings` in DevTools (simulate 500/offline) | Shows *"We couldn't load this page"* with retry instead of blank screen. |
| 4 | Spot-check `/help`, `/about`, `/resources`, `/resources/veteran-owned-businesses`, `/blog`, `/letter`, `/privacy`, `/terms`, `/admin` | Public pages return `200`; `/admin` returns `302` to `https://adapttolife.org/admin`. |

---

## Part 2 — Playwright Regression Bot Blueprint & Starter Script

Designed to run on **GitHub Actions (every PR/merge to `staging` and `main`)** and/or on **Faisal's Raspberry Pi** on a nightly schedule.

### Operating Rules (Safe Automation)

1. **Zero writes to Production D1:** Against `https://adaptivesportsnearme.com`, bots run **read-only** persona journeys \+ negative security checks (401/403/422/404) only. Never submit synthetic orgs, programs, events, or newsletter signups to prod.  
2. **Write tests run on Staging (`staging.adaptivesportsnearme.com`)** using Cloudflare Access service-token headers (`CF-Access-Client-Id` / `CF-Access-Client-Secret` from 1Password Engineering vault) and test-only records tagged `[BOT-TEST]` that clean up after themselves.  
3. **Dual viewports:** Every persona runs in both `desktop-chromium` (1280×800) and `mobile-iphone` (390×844).  
4. **Console & CSP tripwire:** Any uncaught `pageerror`, `console.error`, or CSP violation automatically fails the test (catches regressions like Map CSP PR \#152 immediately).  
5. **Failure reporting:** Emit `playwright-report/results.json` \+ failure screenshots; post a concise failure summary to ClickUp / GitHub PR comment when any persona fails.

### Persona-to-Test Matrix (Mapped to Audience Avatar Profiles)

| Bot Spec | Audience Avatar | Primary Routes & Assertions | Target Env |
| :---- | :---- | :---- | :---- |
| `00-gate.spec.js` | Unauthenticated Visitor \+ Beta Tester | `TS-00` (401 on `/api/config`, 403 dialog, 422 API validation, cookie/session check — skipped automatically on Dec 1 Eastern) | Prod (read-only) |
| `01-marcus-athlete.spec.js` | Newly Injured Adult Athlete (`physical`/`adults`) | `TS-01` \+ `TS-04` (mobile 390px, `Milwaukee, WI`, `?mi=50`, `?s=basketball`, org detail, Athlete grants, zero *"unverified"* text) | Prod \+ Staging |
| `02-elena-parent.spec.js` | Parent of Child with Disability (`kids`/`autism`) | `TS-01` \+ `TS-07` (`60601`, `?w=kids`, `?w=autism`, Save CTA → `/account`, saved-items persistence on staging) | Prod \+ Staging |
| `03-derek-veteran.spec.js` | Rural Veteran (`veterans`/`brain`) | `TS-01` \+ `TS-02` (`?mi=250`, `?w=veterans`, `/states/WI?map=1` CSP-clean map, `/resources/veteran-owned-businesses`) | Prod \+ Staging |
| `04-priya-a11y.spec.js` | Blind / Screen-Reader & Keyboard Athlete (`blind`/`deaf`) | `TS-10` (keyboard-only nav, `trapFocus` & Escape on search sheet/drawer, `@axe-core/playwright` WCAG 2.2 AA scan across 6 core pages, `?w=blind`) | Prod \+ Staging |
| `05-jordan-clinician.spec.js` | Rehab Clinician / Referral Partner | `TS-02` \+ `TS-03` \+ `TS-05` (`/sports/skiing` empty-state fallback, `/events.ics` & `/events.xml`, `/update/:uuid?fix=1` validation \+ staging submit) | Prod (read) / Staging (write) |
| `06-sam-director.spec.js` | Program Director (`/add/*` & `/manage`) | `TS-06` \+ `TS-08` (inline validation on `/add/organization` & `/add/event`, `https://` check, staging submit \+ `/manage` PATCH round-trip) | Staging (write) / Prod (403 Turnstile check) |
