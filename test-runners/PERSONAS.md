# Adaptive Sports Near Me (ASNM) — Audience Avatar Profiles

> **How to use these avatars:**  
> 

> 1. **Beta Testing:** Give beta testers a concrete persona lens so feedback catches real user friction rather than surface nitpicks.  
> 2. **Regression Bots:** Map every Playwright bot journey to an avatar so automated checks verify the actual jobs our audience hires ASNM to do.  
> 3. **Product & Copy Decisions:** Test every new feature against these six real-world people—clear, respectful, useful, never pity-driven or "inspirational" for its own sake.

---

## Quick Reference Matrix

| \# | Avatar | Segment (`who.js` tags) | Primary Device | Core ASNM Job | Key Routes | Mapped Bot / Test |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| 1 | **Marcus** | Newly injured adult athlete (`physical`, `adults`) | iPhone (390px) | Find local sport \+ gear grant fast | `/`, `/near/:place`, `/organizations/:id`, `/grants` | `TS-01`, `TS-04`, `01-marcus` |
| 2 | **Elena** | Parent / caregiver (`kids`, `autism`, `intellectual`, `physical`) | Mobile \+ laptop | Filter kid-safe programs, save & compare | `/near/:zip`, `?w=kids`, `/account`, `/grants` | `TS-01`, `TS-07`, `02-elena` |
| 3 | **Derek** | Rural veteran (`veterans`, `brain`, `physical`) | Desktop \+ mobile | Wide-radius search, veteran meetups & VOBs | `/near/:place?mi=250`, `/states/:st?map=1`, `/resources/veteran-owned-businesses` | `TS-01`, `TS-02`, `03-derek` |
| 4 | **Priya** | Blind / low-vision or Deaf athlete (`blind`, `deaf`, `adults`) | VoiceOver / keyboard | Screen-reader accessible search & sport guides | `/sports/:key`, `?w=blind`, search sheet, drawer | `TS-10`, `04-priya` |
| 5 | **Jordan** | Rehab clinician / CTRS referral partner | Work desktop | Vet fresh local options for discharge packets | `/states/:st`, `/sports/:key`, `/events`, `/update/:id?fix=1` | `TS-02`, `TS-03`, `TS-05`, `05-jordan` |
| 6 | **Coach Sam** | Adaptive program director / volunteer org lead | Laptop \+ phone | Add/claim org, update consent & programs | `/add/organization`, `/add/event`, `/update/:id`, `/manage` | `TS-05`, `TS-06`, `TS-08`, `06-sam` |

---

## Avatar 1 — Marcus (Newly Injured Adult Athlete)

- **Profile:** 34, T8 paraplegic, 4 months post-rehab, living in Milwaukee, WI. Used to play pickup basketball and pickleball; wants to get moving again without joining five Facebook groups first.  
- **Audience Tags:** `physical`, `adults`.  
- **Device & Context:** iPhone on cellular, often browsing late at night or between PT appointments. Low patience for clutter, logins, or broken links.  
- **Core Job to Be Done:** Type my city, find a real program within 25–50 miles that actually runs wheelchair basketball or pickleball, see if equipment is provided, and find a grant to help cover a sports chair.  
- **ASNM Journey:** `/` → search `Milwaukee, WI` → `/near/Milwaukee%2C%20WI?mi=50` → tap sport chip (`?s=basketball` / `pickleball`) → open `/organizations/:uuid` → check \*"Checked "\* and external website → browse \`/grants\` (Athlete tab) → read \`/letter\`.  
- **What Breaks His Trust:**  
  - Dead provider links or outdated hours with no check date.  
  - Patronizing/pitying tone or warning labels like *"UNVERIFIED"* that make real local clubs look sketchy.  
  - Horizontal scroll or unreadable sticky buttons on a 390px phone screen.  
  - Being forced to create an account just to search (post-launch).

---

## Avatar 2 — Elena (Parent / Caregiver of a Child with a Disability)

- **Profile:** 41, mother of a 10-year-old with cerebral palsy and autism in suburban Chicago (`60601`). Works full time; researching weekend sports and summer camps with her spouse.  
- **Audience Tags:** `kids`, `autism`, `intellectual`, `physical`.  
- **Device & Context:** Searches on phone during lunch, revisits saved options on laptop at night.  
- **Core Job to Be Done:** Filter specifically for **Kids and teens** and **Autism / Physical disabilities**, understand clearly whether a program actually serves kids (or honestly says it hasn't specified yet), save 3–5 finalists to discuss later, and check youth grants.  
- **ASNM Journey:** `/` → enter ZIP `60601` → `/near/60601?w=kids` → toggle `?w=autism` → read honest `whoLine` (*"Showing X that say they serve kids and teens. Y more don't say who they serve yet."*) → click **Save** → sign into `/account` via magic link → review saved orgs & grants together at night.  
- **What Breaks Her Trust:**  
  - Losing her filter state on page reload or back-button press.  
  - Clicking "Save" and getting a broken/confusing login loop or expiring magic link eaten by a work email scanner.  
  - Ambiguous age ranges (e.g., showing adult-only leagues when she filtered for Kids and teens).

---

## Avatar 3 — Derek (Rural Veteran Seeking Community & Adaptive Sport)

- **Profile:** 46, Army veteran with TBI and below-knee amputation living 45 minutes outside Madison, WI. Doesn't want a clinical program; wants camaraderie, adaptive archery, skiing, sled hockey, or veteran meetups—even if it's a 1–2 hour drive.  
- **Audience Tags:** `veterans`, `brain`, `physical`.  
- **Device & Context:** Desktop at home, phone when traveling. Frequently lives outside dense metro ZIP codes.  
- **Core Job to Be Done:** Expand radius to 100–250 miles, see what's across the entire state on a visual map, find veteran-specific groups and veteran-owned adaptive businesses.  
- **ASNM Journey:** `/` → search rural town → expand distance picker `?mi=100` / `?mi=250` → filter `?w=veterans` → jump to `/states/WI?map=1` to see geographic clusters → check `/sports/skiing` and `/resources/veteran-owned-businesses`.  
- **What Breaks His Trust:**  
  - Empty dead-end search pages with no fallback (*"Nothing in your town"* without showing statewide or nearest options).  
  - Map failing to load due to CSP/script errors.  
  - Slow or confusing state-level browsing when he's willing to drive across state lines.

---

## Avatar 4 — Priya (Blind / Low-Vision or Deaf Athlete Using Assistive Tech)

- **Profile:** 28, competitive goalball player and adaptive runner who navigates on iOS VoiceOver and desktop keyboard \+ NVDA. Represents our `blind` and `deaf` communities and our **WCAG 2.2 AA** commitment.  
- **Audience Tags:** `blind`, `deaf`, `adults`.  
- **Device & Context:** Screen reader \+ keyboard-only navigation; relies on semantic landmarks, real headings, focus trapping in dialogs, and clear ARIA announcements.  
- **Core Job to Be Done:** Search and filter programs independently without mouse clicks, read plain-English sport guides (`/sports/goalball`, `/sports/beepbaseball`), and submit a correction or feedback without getting trapped in forms or Turnstile friction.  
- **ASNM Journey:** Tab through header & drawer → open search sheet via keyboard → verify `trapFocus` & Escape restore → browse `/sports/goalball` and `?w=blind` → read `/help` accessibility commitment → navigate `/update/:uuid` step-by-step with focus landing cleanly on each step heading (*"Step N of 8"*).  
- **What Breaks Her Trust:**  
  - Focus escaping behind an open modal/drawer or vanishing to `<body>` on route change.  
  - Unlabeled icon-only buttons, poor color contrast, or silent form validation failures.  
  - Unannounced dynamic updates when switching tabs (`/grants?a=program`) or filters.

---

## Avatar 5 — Jordan (Clinician / Recreation Therapist Making Patient Referrals)

- **Profile:** 32, Certified Therapeutic Recreation Specialist (CTRS) at an inpatient rehab hospital. Builds discharge resource packets for 5–10 patients a week who live across different states.  
- **Audience Tags:** Clinician / Referral Partner (searches across all 9 `who.js` tags).  
- **Device & Context:** Hospital desktop (strict network/security filters, corporate email scanners), often copying direct URLs into patient handouts.  
- **Core Job to Be Done:** Quickly look up a patient's home state or city, verify whether a listing was checked recently so she doesn't hand a patient a closed program, share clean direct links to `/organizations/:uuid` and `/grants/:uuid`, subscribe to `/events.ics`, and flag dead links fast.  
- **ASNM Journey:** `/states/:st` or `/near/:place` → inspect \*"Checked "\* and verified badges → copy permanent \`/organizations/:uuid\` and \`/grants/:uuid\` URLs → check \`/events\` & \`/events.ics\` → when a program website is dead, click \*"Something's wrong?"\* (\`/update/:uuid?fix=1\`, 2-step fix) without needing to create an account.  
- **What Breaks Her Trust:**  
  - Outdated or hijacked external URLs with no way to report them in under 30 seconds.  
  - Share links that break, redirect poorly, or lack clean metadata/titles when pasted into discharge emails.  
  - Sparse events pages that look broken instead of honestly explaining seasonal programs and inviting submissions.

---

## Avatar 6 — Coach Sam (Adaptive Sports Program Director / Org Admin)

- **Profile:** 52, volunteer executive director of a small nonprofit running wheelchair tennis and adaptive cycling clinics in Illinois. Uses a Gmail address (not a custom domain) and a Facebook page alongside a basic website.  
- **Audience Tags:** Secondary User — Program Administrator / Community Contributor.  
- **Device & Context:** Laptop in the evening or phone courtside; non-technical, time-poor.  
- **Core Job to Be Done:** Get their organization and seasonal clinics listed accurately, confirm publicity consent so their contact info shows properly, update details once a year in 60 seconds, and post upcoming game days/clinics.  
- **ASNM Journey:** `/add/organization` or `/add/program` → receive Resend confirmation email → later click *"I'm with this organization"* on `/update/:uuid` (1-minute Check-Up) → sign into `/manage` via magic link → update `publicity_consent`, `equipment_provided`, and programs/events via `PATCH /api/organizations/:id/manage`.  
- **What Breaks His Trust:**  
  - Requiring a custom org domain email when his small nonprofit uses Gmail (noted in Nov 16 team call\!).  
  - Blocking Facebook-only community groups outright.  
  - Getting locked out of `/manage` during beta without a clear explanation of why (current prod beta-gate caveat), or forms losing his entries on validation error.