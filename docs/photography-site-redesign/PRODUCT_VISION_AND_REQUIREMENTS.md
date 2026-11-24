# Product Vision and Requirements

> Planning document. Nothing here is implemented. Baseline is the audit in `docs/photography-site-audit/` (2026-11-24). Requirement IDs `STR/POR/STO/SES/CMS/CNT/DES-xx` come from `docs/photography-site-audit/CLIENT_REQUIREMENTS_MATRIX.md`. New IDs introduced here: `REL-xx` (reliability), `HOME-xx` (homepage control), `MED-xx` (media), `BKG-xx` (booking). Decision IDs `D-xx` refer to `DECISIONS_AND_OPEN_QUESTIONS.md`.
>
> Labels: **Confirmed** = stated by the client in the brief · **Verified** = observed in code or on the live site · **Recommended** = our proposal, needs review · **Open** = unresolved.

---

## 1. Project objectives

1. **Independence.** Rushdi can run every routine update himself: photos, galleries, homepage, stories, bio, sessions, headings. A developer is never needed for content.
2. **Trust.** Anything saved appears where he expects, stays there, and never disappears as a side effect of another edit.
3. **Presentation.** A premium, editorial, photography-first public site that is fast on mobile.
4. **Conversion.** Visitors can understand his sessions, estimate what a session involves, and send an inquiry or booking with as little friction as possible.
5. **Maintainability.** Evolve the existing Next.js/Mongo/Cloudinary app. Do not rebuild it, and do not introduce platforms (headless CMS, page builders, second databases) that he or Jobayer must learn and maintain.

## 2. The photographer's business needs

| Need | Evidence | Implication |
|---|---|---|
| Win **maternity / newborn / family / portrait** clients in Ottawa | Brief §5.5 ("Maternity photography is especially important"). The v2 hero tagline he set already mentions "portraits, maternity, newborns, and live concert energy" [Verified, live v2] | Sessions and the booking path matter as much as the portfolio |
| Show **personal and documentary work** (Strangers, Chittagong Hill Tracts, concerts) | Real galleries and stories on v2 [Verified] | Editorial stories and a featured Strangers project are part of his identity, not filler |
| **Educate clients** before sessions | "Our Approach" request (STO-06) | Low-cost content that also answers pre-booking questions |
| **Spend time shooting, not administering** | His questions in the brief ("Why must I enter so many details…") | Minimal forms, sensible defaults, few clicks |
| **Be reachable reliably** | Recipient unverified, abuse vector (audit Issue 6) | The contact path is a revenue path and must be verified |
| **Possibly book through Ponxia** | Brief §6. Project notes say Rushdi is the intended pilot customer | Booking must work with or without Ponxia |

## 3. Personas

### Owner personas

**P1 — Rushdi, photographer and owner (primary admin).**
- Nontechnical and visually literate.
- Works with large full-resolution camera exports, often more than 5 MB each.
- Updates in bursts after shoots.
- Wants to see the result immediately and be sure it's right.
- Frustrations today: mandatory fields, things he can't find, photos vanishing, fake images he can't remove, edits that don't show up.

**P2 — Jobayer, developer and maintainer (secondary admin).**
- Wants a small, predictable codebase.
- Wants clear acceptance criteria and few support requests from P1.
- Uses Claude Code for execution.

### Visitor personas

| Persona | Goal | Key pages | What convinces them |
|---|---|---|---|
| **V1 Expectant parent** (maternity / newborn), primary conversion | Find a gentle, trustworthy photographer; understand price, what to wear, and how a session works | Home → Maternity gallery → Sessions → Our Approach → Book | Tender, well-lit imagery; clear process; indicative price; easy booking |
| **V2 Family / portrait client** | Book a family or portrait session | Portfolio → Sessions → Book/Contact | Natural portraits, clear offer |
| **V3 Event organiser / community / band** | Hire for a concert or event | Events & Concert → Contact | Energy and low-light competence; quick inquiry |
| **V4 Editorial reader / peer / press** | Appreciate his personal work | Stories, Strangers | Immersive viewing, good writing layout |
| **V5 Returning client** | Re-book, share a story, find contact details | Home, Contact | Fast path to contact or booking |

## 4. Core user journeys

**Visitor journeys**

- **J1 Discover → trust → book (V1/V2):**
  1. Home (hero + selected work).
  2. Portfolio category (e.g. Maternity & Newborn).
  3. Session page (what's included, indicative price, preparation).
  4. Optional estimate and checklist.
  5. Book: a Ponxia booking page if available, otherwise the inquiry form, prefilled with the chosen session.
- **J2 Event inquiry (V3):** Portfolio → Events & Concert → Contact (general inquiry form).
- **J3 Read a story (V4):** Stories → Story (text + images + gallery) → next story or Strangers.
- **J4 Learn before a session (V1):** Session page → "How to prepare" (Our Approach article) → back to Book.

**Owner journeys** (detail in `CMS_SIMPLIFICATION_PLAN.md`)

- **O1** Upload photos to a gallery.
- **O2** Create a gallery in a category.
- **O3** Change the homepage (hero, strip, selected portfolio, latest story).
- **O4** Write and publish a story or an Our Approach article with photos.
- **O5** Edit the bio, tagline and headings.
- **O6** Create or edit a session (description, price, inclusions, preparation, booking link).
- **O7** Read inquiries.
- **O8** Remove or replace a photo safely.

## 5. Confirmed requirements (from the brief and the client)

| Area | Confirmed requirement | IDs |
|---|---|---|
| Navigation | Home, Portfolio, Stories, About, Contact. Simple dropdowns where appropriate. | STR-01, STR-02 |
| Content cleanup | No placeholder services or Lorem. Photography-first. | STR-03…05 |
| Portfolio | Categories: Portraits & Families, Events & Concert, Nature & Documentary, Maternity & Newborn. Dedicated Strangers / Street Portraits project. Masonry, immersive viewing. | POR-01…08 |
| Uploading | Upload many photos with no mandatory descriptions or CTAs. Organise, reorder, replace, delete. | POR-09, POR-10, CMS-11 |
| Homepage | Real, dashboard-managed photos only | POR-11, HOME-01 |
| Stories | Articles mixing text and images; travel, street and Strangers stories; client-authored | STO-01…05, STO-07 |
| Our Approach | Educational articles (maternity prep, set design, posing, what to bring…) | STO-06 |
| Sessions | Owner-managed session presentation; maternity emphasised; no wedding focus | SES-01…03, SES-06 |
| Calculator | Visitors estimate price, options and preparation; **rules not supplied** | SES-04, SES-05 |
| CMS | Edit tagline, hero imagery, bio, headings, highlights, homepage selections, galleries, stories, sessions. Reliable preview/publish. | CMS-01…10 |
| Business details | Ottawa, ON, Canada · +1 613 220 1165 · inquiries to rushdi.ashique@gmail.com · tagline "Preserving the fleeting: Professional storytelling for life's most resonant moments." | CNT-01…04 |
| Design | Premium, minimal, editorial; consistent fonts; one of three suggested pairings | DES-01…06 |
| Booking | **Evaluate** Ponxia (not an unconditional requirement) | BKG-01, BKG-02 |

Reliability requirements derived from verified defects (the audit's `ISSUES_AND_ROOT_CAUSES.md`):

| ID | Requirement | Audit evidence |
|---|---|---|
| REL-01 | Editing unrelated content must never delete or alter an image | About save deletes the About photo (Issue 1g) |
| REL-02 | Every selected file is uploaded and saved, or reported as failed with a retry | DropZone batch loss, silent >5 MB rejection, orphaned partial uploads (Issue 1b–e) |
| REL-03 | Every published gallery is reachable from the public portfolio | `other` category hidden; 4 real galleries hidden today (Issue 1a) |
| REL-04 | Covers follow the owner's choice; nothing freezes silently | Frozen `coverImage` (Issue 2a) |
| REL-05 | A saved change is visible on the site within a predictable, short time | `/strangers` never invalidated; settings 60 s (Issue 2c, 2e) |
| REL-06 | No mock or seed content in any environment the client sees | picsum seed data on v2 (Issue 3) |
| REL-07 | Contact form delivers to the verified inbox and cannot be abused as a relay | Issue 6 |
| REL-08 | Mobile visitors receive appropriately sized, modern-format images | ≈3 MB on one story at 375 px, ≈14.7 MB for one album (Issue 7) |
| REL-09 | The admin shows exactly what the site shows | Hero preview `photos[0]` vs public last photo (Issue 2d) |
| HOME-01 | One understandable control for each homepage area, with order, replace and remove | Brief §3.3 |
| MED-01 | A photo can be reused across sections without duplicate uploads or accidental deletion | Brief §7.5 |

## 6. Underlying problems behind the requests

| The client asks… | Underlying problem | Simplest adequate response (Recommended) |
|---|---|---|
| "Why must I enter so many details to upload a photo?" | He is using **Highlights** (a marketing-card form). The real uploader is three levels deep behind a gallery that requires a description. | Make the photo uploader the obvious path. Make the gallery description optional. Hide albums for simple galleries (D-23). |
| "Why are my photos disappearing?" | Hidden `other` category, DropZone defects, and the About deletion | Fix the defects. Never default to a hidden category. Adopt a non-destructive deletion policy (D-03). |
| "Why do old images remain visible?" | Frozen covers, implicit "newest" homepage logic, a cache gap | Explicit selections plus correct cache invalidation |
| "Can I control the homepage?" | Four different mechanisms, two of which do nothing | One **Homepage** screen that edits the same fields the site reads (D-04) |
| "Where do I change this heading?" | Headings are hard-coded | Editable site text, grouped by page, inside the existing Settings singleton |
| "Can I write my own articles with photos?" | The story template is rigid: 3 fixed images, 3 text boxes | An ordered block editor: text, photo, photos, quote (D-10) |
| "Our Approach section" | He wants to explain his process and reduce repeated questions | Reuse Stories with a separate collection, not a new module (D-09) |
| "Pricing calculator" | Visitors want to know cost and preparation before contacting | A configurable *indicative* estimator + checklist on session pages that feeds the inquiry or booking (D-12) |
| "Booking" | Fewer emails back and forth to agree a slot | Ponxia booking pages per session, with the inquiry form as fallback (D-13) |

## 7. Recommended product decisions (summary — full register in `DECISIONS_AND_OPEN_QUESTIONS.md`)

- **D-01** Repair and extend the current app (verified feasible). No rebuild.
- **D-02** "Save = live" for everything except Stories and Our Approach, which get Draft/Published plus Preview.
- **D-03** Removing a photo from a page never deletes the Cloudinary file. Permanent deletion is a separate, confirmed action with a "used in…" check.
- **D-04** One Homepage editor:
  - Hero = one chosen photo + tagline;
  - Top strip = galleries marked "On homepage", ordered;
  - Selected Portfolio = categories marked "On homepage", ordered, each with a chosen cover;
  - Latest Story = the story marked "Featured".
- **D-05** Retire Highlights. It duplicates Selected Portfolio and is the form that frustrates him. Alternative: re-mount it. **Needs approval.**
- **D-06** Categories become owner-editable data, seeded with the four requested categories + Strangers. **Needs approval** on merging Nature/Landscape/Documentary and hiding Wedding.
- **D-08** Navigation: Home · Portfolio ▾ · Stories ▾ · About · Contact, plus a distinct **Book a Session** button that leads to Sessions. **Needs approval.**
- **D-13** Booking: per-session Ponxia booking pages, embedded where possible, linked where not, inquiry form as fallback. **Needs approval** + Ponxia readiness.
- **D-16** Typography: Cormorant Garamond + Manrope. **Needs approval.**
- **D-20** Consider moving the production domain to v2 right after the critical repairs, rather than after the full redesign. **Needs approval.**

## 8. Success criteria

**Owner independence** (tested with Rushdi, unaided, on staging):
- **S1** Uploads 20 full-resolution photos (including files >5 MB if the Cloudinary plan permits, otherwise with a clear message) to an existing gallery in ≤5 steps. All appear in the dashboard and on the public gallery.
- **S2** Changes the hero photo and tagline and sees them live, with the admin preview matching the site.
- **S3** Edits the bio, and the About photo is unchanged (URL still returns 200).
- **S4** Writes a story with at least 3 photos placed between paragraphs, previews it as a draft, then publishes it.
- **S5** Chooses which galleries appear in the top strip, and in what order, without help.
- **S6** Changes a section heading without a developer.
- **S7** Creates a session with price, inclusions and preparation notes.

**Reliability:**
- **S8** Zero unintended image deletions across the full test pass (Cloudinary delete calls are logged).
- **S9** Every gallery with photos is reachable from `/galleries`.
- **S10** No `picsum.photos` or `[MOCK]` content in production or staging.
- **S11** A content change is visible on the public page within 60 s, and immediately for pages invalidated by tags.

**Visitor experience** (targets to confirm in Phase 0 baseline):
- **S12** Story page at 375 px: ≤600 KB of images on initial load. A 12-photo gallery: ≤3 MB after full scroll. WebP/AVIF served where supported.
- **S13** Mobile Lighthouse (lab): LCP ≤2.5 s and CLS ≤0.1 on Home, a gallery and a story. Proposed targets; baseline first.
- **S14** Keyboard: navigation, dropdowns, lightbox and forms fully operable. Text contrast meets WCAG 2.1 AA.

**Contact and booking:**
- **S15** With permission, a test inquiry arrives at rushdi.ashique@gmail.com and is stored in the inbox even if email fails. HTML is escaped, there is no CC relay, and spam is throttled.
- **S16** If Ponxia is adopted, a test booking from a session page reaches Rushdi's Ponxia account, and confirmation emails are received.

## 9. Out of scope (initial release)

- Headless CMS, page builder, second database, microservices.
- E-commerce, print sales, client proofing galleries, password-protected client galleries.
- Online payments and deposits. Ponxia's paid bookings are not active yet (see `PONXIA_BOOKING_INTEGRATION.md`).
- Building a scheduling system inside this app.
- Wedding packages, unless Rushdi asks.
- Multi-language, comments, newsletter.
- GA4 analytics dashboard (planned in `CLAUDE.md` Phase 4). Deferred; Ponxia provides booking analytics if adopted.
- Flattening the Gallery → Album → Photo data model (deferred; D-23).

## 10. Unresolved questions (owner)

These are the questions that need approval or data. Repository-answerable questions were resolved in the documents.

1. Navigation and Sessions placement (D-08).
2. Category set: merge "Nature & Documentary"? Hide Wedding? (D-06)
3. Highlights: retire or re-mount? (D-05)
4. Session catalogue, starting prices, inclusions, durations, extras and preparation lists (blocks SES-02/04/05).
5. Calculator outcome: indicative estimate + checklist feeding an inquiry (recommended), or more? (D-12)
6. Booking: does Rushdi want slot-based booking (Ponxia) for all sessions, or consultation-first? Which Ponxia plan, given branding removal is a Pro feature? (D-13, D-14)
7. Font pairing (D-16) and palette confirmation (D-17).
8. Early domain switch after critical repairs (D-20).
9. Production access: Vercel env values, MongoDB backup capability, and the Gmail sending account (D-15, D-19).
10. Real copy: the Latest Story description, bio, and the 3 existing Highlights' content (to migrate if retired).
