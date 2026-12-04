# Adaptive Sports Near Me (ASNM) — As-Is PRD & Audit

---

## 1\. Product Vision & Mission

**Public promise:** *Find your place in adaptive sports.*

Adaptive Sports Near Me (ASNM) is a mission expression of Adapt To Life — a free, national searchable directory helping people with disabilities, caregivers, veterans, clinicians, and families quickly discover adaptive sports organizations, programs, events, and grants in their area. ASNM never asks visitors for donations or money; it connects people directly to verified community resources.

### Target Users

- **Primary users:** Athletes with disabilities, parents and caregivers, veterans, and clinicians/recreation therapists making referrals.  
- **Secondary users:** Adaptive sports program directors and organization administrators, community contributors, and platform moderators.

---

## 2\. Live As-Is Features & Use Case Flows

### UC-00: Beta Tester Sign-In (Production Pre-Launch Gate)

- Unauthenticated visits to `https://adaptivesportsnearme.com` outside Dec 1 Eastern render the beta gate (*"Adaptive Sports Near Me beta — Early access"*); `/api/*` returns `401 {"ok":false,"error":"Beta access is required."}`.  
- Approved testers (`beta_testers.enabled = 1`) submit their email (`POST /api/beta-auth/request-link`) and receive a single-use magic link (**30-minute TTL**) from `hello@mail.adaptivesportsnearme.com` via Resend.  
- Opening the link (`GET /api/beta-auth/verify?token=...`) displays a scanner-safe confirmation page (*"You are almost in"* → **"Open the beta"**) so mail scanners cannot consume the token. Confirming (`POST`) sets a **5-day** `asnm_beta` (`HttpOnly; Secure; SameSite=Lax`) session cookie.  
- Rate limits: 6 requests / 60s per IP (`FORM_LIMITER`) and 3 links / 15 minutes per email. Unapproved emails receive `403` and open an invitation dialog directing them to `VetsGetGoing@gmail.com`.

### UC-01: Find an Adaptive Sports Program or Organization Near a Location

- Visitors search from `/` by city/state, 5-digit ZIP code, or browser geolocation (`locateMe()`), optionally selecting a sport.  
- `/near/:place` groups results as: **in your city → within chosen radius → elsewhere in the state → statewide**, sorted by distance and then verified first.  
- Active filters: distance picker (`?mi=25|50|100|250`), **"Who it's for"** audience chips (`?w=veterans|kids|adults|blind|deaf|autism|intellectual|physical|brain`), sport filter (`?s=`), and interactive **Map view** (`?map=1`).  
- Listing detail pages distinguish **Organizations** (`/organizations/:uuid`) and **Programs** (`/programs/:id`), showing sports, "Who it's for", child programs, last checked/verified date, and consented contact/website links.  
- **Trust-copy rule:** Cards and rows never display the word *"unverified"* — they show \*"Checked "\* and a checkmark when verified; detail pages quietly explain \*"Not verified yet"\* with a link to \`/help\`.

### UC-02: Browse by Sport, State, A–Z Lists, & Interactive Map

- `/sports` & `/sports/:key`: Plain-English sport guides paired with matching programs (filterable by `?st=XX`), open grants, and seasonal/upcoming events.  
- `/states` & `/states/:st`: 50-state \+ DC tile map, community header, rotating sport cards, sport filter (`?s=`), and clustered geographic **Map view** (`/states/:st?map=1`).  
- `/organizations` & `/programs`: A–Z browsable directories. *(Note: No free-text program-name search box exists yet.)*

### UC-03: Discover Adaptive Sports Events & Yearly Series

- `/events` displays upcoming dated events (currently **5** in prod; Events is off the v1 launch gate while Faisal's Events discovery script finishes), recurring annual event series (`/events/:slug`), and seasonal programs.  
- Machine-readable feeds live at `/events.ics` (iCalendar) and `/events.xml` (RSS 2.0).

### UC-04: Find Grants & Funding Opportunities

- `/grants` lists **45** active grants across three tabs: **Athlete** (`/grants`), **Program** (`?a=program`), and **All** (`?a=all`).  
- `/grants/:uuid` shows eligibility, award details, external application link, and **Save** button.

### UC-05: Listing Check-Up & "Something's Wrong?" Fix Flow

- `/update/:uuid` runs a one-question-per-screen check-up where users choose **"I'm with this organization"**, **"I've been"**, or **"Something else"** (`/update/:uuid?fix=1` jumps directly to fix reasons as Step 1 of 2).  
- Organization reps (`rel=run`) complete 2 steps (*"Yes, it's all still right"*), 3 steps (*"We don't run this anymore"*), or up to 8 steps (*"Something changed"*), with required email.  
- Fixes submit via `POST /api/submit-program` with Turnstile and **never** overwrite `organizations` directly; a human reviews every proposal.

### UC-06: Suggest a Missing Organization, Program, or Event

- `/add/organization` (`POST /api/submit-organization`), `/add/program` (`POST /api/submit-program`), and `/add/event` (`POST /api/submit-event`).  
- Org and Program forms require Organization, State, and Your email (Program name is optional); Event form requires Event name, Start date, City, State, and `https://` website (email optional).  
- Protected by honeypot (`company`), Turnstile (strict on prod), and 6 req/60s IP limiter. New orgs/programs create hidden draft rows (`is_public=0`) awaiting human approval and send confirmation receipts via Resend.  
- **Open gap vs. Nov 16 decision:** Account-required organization submission and Cloudflare Radar URL vetting are agreed in team notes but **not yet coded** in `origin/staging`.

### UC-07: Saved Favorites & Personal Account (`/account`)

- Passwordless magic-link account (`POST /api/profile-auth/request-link`, 15-min TTL, 5-day session) allowing users to save sports, organizations, programs, events, and grants (`POST /api/profile/saved`) and sign out everywhere. *(Open GitHub Issue \#96 tracks aligning the privacy policy with profile cookies.)*

### UC-08: Provider Self-Service Dashboard (`/manage`)

- Organization representatives sign in via magic link (`/api/org-auth/*`, 15-min TTL, 5-day session) to edit their organization (`PATCH /api/organizations/:id/manage`, including `is_public`, `publicity_consent`, `equipment_provided`) and manage their programs and events.  
- **Pre-launch caveat:** Outside Dec 1, prod's beta gate runs before `/manage` and `/account`, so org reps must be on the beta list to sign in during beta.

### UC-09: Newsletter, Unsubscribe, & Core Pages

- `POST /api/subscribe` adds contacts to the Resend ASNM Topic (`9310c098-509b-49f6-b019-426e6ab5fd11`) with Turnstile \+ welcome email; signed `/unsubscribe` requires explicit confirmation (`200`), rejecting tampered tokens (`400`).  
- Additional live routes: `/blog`, `/resources`, `/resources/veteran-owned-businesses`, `/letter`, `/help`, `/about`, `/build`, `/privacy`, `/terms`, and `/admin` (`302` → `https://adapttolife.org/admin`).
