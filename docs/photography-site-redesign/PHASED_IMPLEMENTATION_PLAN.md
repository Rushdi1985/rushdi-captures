# Phased Implementation Plan

> **This plan does not authorise implementation.** Each phase starts only after its approval gate. There are no time estimates.
>
> Legend:
> - **Complexity:** S / M / L.
> - **Priority:** M = Must, S = Should, C = Could, D = Deferred.
> - **⚠** marks a step that touches production data or config and needs explicit approval plus a fresh backup.
>
> Requirement IDs come from the audit matrix plus `PRODUCT_VISION_AND_REQUIREMENTS.md` (REL/HOME/MED/BKG). Decision IDs are in `DECISIONS_AND_OPEN_QUESTIONS.md`.

```mermaid
flowchart LR
  P0[Phase 0<br/>Safety & baseline] --> P1[Phase 1<br/>Critical repairs]
  P1 --> L1{{"Optional early launch<br/>(D-20)"}}
  P1 --> P2[Phase 2<br/>CMS simplification]
  P2 --> P3[Phase 3<br/>Public redesign]
  P1 --> P3a[Phase 3.1–3.2<br/>tokens + image delivery<br/>can start after P1]
  P2 --> P4[Phase 4<br/>Editorial & Sessions]
  P4 --> P5[Phase 5<br/>Booking / Ponxia]
  P3 --> P6[Phase 6<br/>Verification & launch]
  P5 --> P6
```

**Why this order:**
- Data safety comes first, then the defects that lose data or show wrong content.
- Next come the CMS changes Rushdi needs to fix content himself. Redesign styling only after the data paths are trustworthy.
- Sessions must exist before booking can attach to them.
- Image-delivery work (3.2) has no dependency on the CMS, so it can run early.

---

## Phase 0 — Safety and baseline

**Objective:** make every later change reversible, and stop working against live data.

**Scope:** environments, backups, baseline measurements. **No application code changes and no data changes.**

| # | Task | Refs | Priority | Complexity | Notes |
|---|---|---|---|---|---|
| 0.1 | Inventory environments. Record the Vercel projects and the deployed commit for v2 and for the old production site. List env variable **names** and whether each is set per environment. Confirm the production `MONGODB_URI` host and DB name and `NODEMAILER_EMAIL` (values checked by Jobayer; not written into docs). | D-19, CNT-04 | M | S | Answers audit unknowns |
| 0.2 | ⚠ Back up the production DB with `mongodump` and store it off-repo. Confirm whether Atlas automated backups exist for the tier. | REL-06 | M | S | Read-only on prod |
| 0.3 | Create a **staging DB**, restored from 0.2, and point Vercel Preview + local `.env.local` at it. Prove a restore works (restore drill). | D-19 | M | S | After this, local work never touches prod |
| 0.4 | Dry-run the cleanup scope. Using read-only queries on staging, count what `scripts/seed-cleanup.js` would delete: `[MOCK]` galleries, their albums and images, and `[MOCK]`-location stories. Confirm no real document matches. | REL-06 | M | S | The audit inspected the script: tag-based, DB-only, no Cloudinary calls |
| 0.5 | Capture a baseline: screenshots of public pages (desktop and 375 px), image weight on a story and an album, Lighthouse mobile (Home, gallery, story), and a content inventory (galleries per category, photo counts, the 4 hidden `other` galleries, stories, hero, about). | S12–S13 | M | S | Re-measure in Phase 3 and 6 |
| 0.6 | Decide on the test harness (Vitest + Playwright as dev dependencies) | D-24 | S | S | Approval for dependencies |

**Files affected:** none in `src/`. New `.env.local` only, which is gitignored.

**Verification:** a staging site renders the same content as production. The restore drill succeeds. Baseline numbers are recorded in `docs/photography-site-redesign/BASELINE.md` (to be created in Phase 0).

**Acceptance:** local and preview environments provably use staging. A backup and a restore are proven.

**Rollback:** not applicable (nothing changed).

**Approval gate G0:** Jobayer confirms the environment inventory and backup. Approves the staging setup and test dependencies.

---

## Phase 1 — Critical repairs

**Objective:** stop data loss, make uploads trustworthy, show only real content, and make the contact path reliable.

**Scope:** small, local fixes to existing files plus one approved data cleanup. No redesign. Every fix gets a test that reproduces the defect first, where the harness was approved.

| # | Task | Refs | Priority | Complexity | Files likely affected | Acceptance criteria |
|---|---|---|---|---|---|---|
| 1.1 | **About photo is never deleted on text save.** Client sends `photos` only when changed. Server never deletes. | REL-01, CMS-03, CNT-05 | **M (first)** | S | `components/Dashboard/About/About.jsx`, `app/api/about/route.js` | Edit the bio 3× and the photo URL is unchanged and returns 200. Change the photo and the old file still exists in Cloudinary. |
| 1.2 | **Non-destructive policy.** Remove Cloudinary deletion side effects from hero PATCH, highlight PUT/DELETE, image/album/gallery DELETE, story DELETE and deleteOtherImages. Add a host and cloud-name guard plus correct public_id parsing in `deleteFromCloudinary` (kept for later explicit use). | REL-01, D-03 | M | S | `src/libs/deleteFromCloudinary.js`, `app/api/home/hero/img/route.js`, `app/api/home/highlights/route.js`, `app/api/gallery/route.js`, `app/api/gallery/album/route.js`, `app/api/gallery/album/[imageTable]/route.js`, `app/api/story/[id]/route.js`, `app/api/story/deleteOtherImages/route.js` | No route calls the Cloudinary delete API (grep + test). Removing items still removes DB references. |
| 1.3 | **Script guards.** `seed`, `seed:clean` and `create-users` refuse production DBs without an explicit flag and allowlist. `create-users` uses the app's `dbName`. | REL-06 | M | S | `scripts/*.js` | Running against a non-allowlisted DB exits with a message |
| 1.4 | **Upload reliability.** Queue accumulates drops. 3 concurrent uploads. Save each file on success. Per-file states. Oversize rejected visibly. Retry. Navigation warning. Auto-cover when none. Album POST revalidates `gallery`. | REL-02, POR-09, CMS-11 | M | M | `components/Shared/DropZone/DropZone.jsx`, `components/Shared/ImageUpload/ImageUpload.jsx`, `app/(admin)/dashboard/galleries/[album]/[imageTable]/ImageTable.jsx`, `app/api/gallery/album/[imageTable]/route.js`, `app/api/gallery/album/route.js` | Two drops of 10 files each give 20 saved. A forced failure on file 5 still saves the other 19 and offers retry. A 6 MB file (or over the plan limit) shows a message. A new album shows a cover immediately. |
| 1.5 | **No hidden galleries.** Category required at creation (no "Other" option). Add `maternity` (and the merged slug if D-06 is approved) to the enums and labels. The admin flags uncategorised galleries. Public listing never drops a gallery silently. | REL-03, POR-04, POR-05 | M | S | `models/Gallery/GalleryModel.js`, `models/Story/StoryModel.js`, `app/(admin)/dashboard/galleries/add/page.jsx`, `GalleryAdminCard.jsx`, `components/Portfolio/GalleriesListing/GalleriesListing.jsx`, `Footer.jsx`, `HomePortfolio.jsx` | Creating a gallery without a category is impossible. All galleries with photos are reachable from `/galleries`. |
| 1.6 | **Covers follow the owner.** Stop echoing the computed cover. Return explicit vs resolved cover separately. | REL-04 | M | S | `app/api/gallery/route.js`, `GalleryAdminCard.jsx` | Edit a gallery's category, set a new cover photo, and the public card updates. |
| 1.7 | **Cache correctness.** Tag the strangers fetch and revalidate it on gallery, album and image changes. Settings PUT revalidates. Add `revalidate: 60` safety TTL on public fetches. | REL-05 | M | S | `service/albumService.js`, `service/*.js`, `app/api/settings/route.js`, gallery routes | Change a strangers gallery and `/strangers` reflects it on the next load. Settings changes appear at once. |
| 1.8 | **Explicit homepage selection** (interim, before the Phase 2 editor). Strip = galleries with `featured` ordered by `homeOrder`, falling back to `createdAt`. Selected Portfolio = configured category list, each tile using the cover of its first featured gallery, and hidden if none. Hero uses `selectedPhoto` (backfilled from the last photo) and the admin preview matches. The gallery switch is relabelled "Show on homepage". | POR-11, CMS-06, HOME-01, REL-09, CMS-02 | M | S | `components/Home/ImageStrip/ImageStrip.jsx`, `HomePortfolio.jsx`, `Banner.jsx`, `app/api/gallery/route.js` (`featured` filter), `models/Home/HeroModel.js`, `app/(admin)/dashboard/hero/page.jsx`, `HeroCloudinary.jsx`, `galleries/add/page.jsx` | Toggling "Show on homepage" changes the strip after save. The admin hero preview equals the public hero. |
| 1.9 | **Highlights** per D-05: retire (remove from the admin nav; keep data read-only), or re-mount `HomeHighlights` as one optional section. In both cases, fix the misleading dashboard copy. | CMS-05 | M | S | `src/constants/index.js`, `components/Dashboard/Highlights/HighlightsManager.jsx`, `(root)/page.jsx` | No dashboard control promises an effect it doesn't have. |
| 1.10 | **Contact form hardening.** Save first. `CONTACT_RECIPIENT` server env. Escape HTML. Remove the CC relay. Validation, honeypot and throttle. Standard status codes. Client success and error states, plus form reset. | REL-07, CNT-04 | M | S | `app/api/send-mail/route.js`, `models/Contact/ContactModel.js`, `components/Shared/ContactForm/ContactForm.jsx`, `libs/sendEmail.js` | Failed SMTP still stores the inquiry with a status badge. HTML in the message renders as text. A burst of 10 submissions is throttled. **⚠ With permission:** one test email arrives at rushdi.ashique@gmail.com. |
| 1.11 | ⚠ **Data cleanup and content fixes.** On staging first: run `seed:clean`, assign categories to the 4 real galleries, set covers, set the CNT-01 tagline, mark homepage galleries, and verify. Then repeat on production after a new backup. Purge or redeploy so cached `/strangers` data clears. | REL-06, CNT-01, CNT-06, POR-06, STR-04 | M | S | data only (dashboard + script) | No `picsum.photos` / `[MOCK]` anywhere on the site (automated crawl). The homepage shows only owner-chosen photos. |
| 1.12 | Verification pass and the early-launch decision (D-20) | — | M | S | — | Phase 1 checklist green |

**Sequencing inside Phase 1:**
1. First 1.1, then 1.2 and 1.3. These are pure risk reduction.
2. Then 1.4–1.8, which are independent and can be merged separately.
3. Then 1.10.
4. Then 1.11 (data). It depends on 1.3, 1.5 and 1.8, so the cleaned data displays correctly.

**Verification strategy:**
- Unit and API tests per fix.
- A Playwright run of the owner flows on staging, if approved.
- A crawl for `picsum.photos`.
- A grep confirming no Cloudinary delete calls remain.
- The audit's Issue 1–6 reproduction steps re-run.

**Rollback:**
- Code: Vercel instant rollback. Each task is a separate commit or PR.
- Data: restore from the 1.11 pre-cleanup dump. Cleanup is tag-scoped.

**Approval gate G1:** review the test evidence. Approve 1.11 on production. Decide D-05 and D-20.

---

## Phase 2 — CMS simplification

**Objective:** Rushdi completes routine tasks unaided, in the fewest steps (S1–S7).

| # | Task | Refs | Priority | Complexity | Files likely affected | Acceptance criteria |
|---|---|---|---|---|---|---|
| 2.1 | Regroup the admin navigation into 8 sections | CMS IA | S | S | `src/constants/index.js`, `PersistentDrawerLeft.jsx` | Every routine task is reachable within 2 clicks of the sidebar |
| 2.2 | **Gallery page.** Hide the album layer for single-album galleries. Drop onto the gallery page. Per-photo side panel (caption, alt). ▲/▼ order. Replace. "Remove from gallery" vs permanent delete (permanent delete depends on 2.7). | POR-09, POR-10, CMS-07, D-22, D-23 | M | M | `app/(admin)/dashboard/galleries/**`, `components/Dashboard/Galleries/*`, `models/Gallery/*` (`order`, metadata), gallery APIs + `PATCH …/order` | S1 passes. Order is reflected publicly. Replace keeps the position. |
| 2.3 | **Categories as data.** Model, API, admin (cover, intro, order, menu and homepage flags). Public portfolio and nav read it. Gallery category validated against it. | D-06, POR-02…05, CMS-07 | S | M | new `models/Portfolio/CategoryModel.js`, `app/api/categories/*`, admin page, `GalleriesListing.jsx`, `Navbar.jsx`, `Footer.jsx`, `HomePortfolio.jsx` | Adding a category in the dashboard creates a tile, a nav entry and a footer link with no deploy |
| 2.4 | **Homepage screen** + `PUT /api/homepage`. Hero, strip, selected portfolio, featured story, section headings. | HOME-01, CMS-01, CMS-02, CMS-06 | M | M | new admin page, new API, reads existing fields | S2 and S5 pass. "Live now" message + View homepage. |
| 2.5 | **Website text**: `Settings.text` with defaults = current copy. Inline fields on Homepage. Settings → Website text page. Components read the values. | CMS-04 | S | M | `models/Settings/SettingsModel.js`, `app/(admin)/dashboard/settings/*`, public components with hard-coded strings | S6 passes |
| 2.6 | **About screen.** Separate bio and photo cards. Testimonials moved here. | CMS-03, CNT-05 | S | S | `app/(admin)/dashboard/about`, `reviews` | S3 passes |
| 2.7 | **Media library (lightweight).** `Media` model + backfill script (⚠ run on staging, then prod) + shared PhotoPicker + library page + usage check + permanent delete with confirmation. | MED-01, D-03, D-18 | S | M | new model, API, admin components; Hero, Category, About and Story editors use the picker | The same photo can be the hero and a gallery photo. Removing it from one keeps the other. Permanent delete warns "used in…". |
| 2.8 | Signed Cloudinary uploads | security | S | S | new `app/api/cloudinary/sign`, uploader | Unsigned preset disabled after rollout ⚠ (Cloudinary setting) |
| 2.9 | Feedback polish: "Live on your website" + View on site, inline field errors, scoped loaders (replace `FullScreenLoading` in grids) | CMS-10 | S | S | admin components | Consistent messages on every save |
| 2.10 | Overview warnings: uncategorised galleries, drafts, missing hero or bio, unused photos count | CMS | C | S | `DashboardHomePage.jsx`, `/api/admin/stats` | — |

**Verification:**
- **Usability test with Rushdi** on staging: S1–S3, S5 and S6, unaided, observed.
- Record the steps taken and any confusion.

**Rollback:** additive fields mean the old code ignores them. Feature-flag the Homepage screen until it is accepted.

**Approval gate G2:** Rushdi's usability sign-off and Jobayer's code review.

---

## Phase 3 — Public website redesign

**Objective:** a premium editorial presentation that is fast on mobile and accessible.

| # | Task | Refs | Priority | Complexity | Files likely affected | Acceptance criteria |
|---|---|---|---|---|---|---|
| 3.1 | Design tokens and typography (D-16, D-17). `next/font` variables. Spacing scale. Colour roles. Remove unused fonts and stray `#111010`. | DES-01, DES-02, DES-03 | M | S | `constants/fonts.js`, `app/globals.css`, component CSS | Computed fonts are consistent site-wide. No text under 11 px. |
| 3.2 | **Image delivery.** `cldImage()` helper / `next/image` everywhere. Responsive `srcset`/`sizes`. Stored dimensions. Lightbox `srcSet`. Admin thumbnails. *Can start right after Phase 1.* | REL-08, DES-05, POR-07, POR-08 | M | M | `SingleGallery.jsx`, `StrangersGallery.jsx`, `StoriesListing.jsx`, `SinglePortfolioHero.jsx`, `GalleriesListing.jsx`, `PublicAlbumList.jsx`, `PhotoLoader.jsx`, new `libs/cldImage.js` | S12 met. No layout shift visible on gallery load. |
| 3.3 | Navigation: 5 items + Book a Session, dropdowns from data, mobile accordion sheet, keyboard support | STR-01, STR-02, DES-06, D-08 | M | S | `components/NavigationBar/*` | Keyboard-only navigation works. Correct aria. |
| 3.4 | Homepage redesign per spec §6 | DES-01, POR-11 | S | M | `components/Home/*`, `(root)/page.jsx` | Design review approval |
| 3.5 | Portfolio landing, category and gallery layouts (masonry, portrait column, wide). Clean URLs `/portfolio/...` with 301s from `/galleries/...` (D-21). | POR-01…08 | S | M | `app/(root)/portfolio/**` (new), `app/(root)/galleries/**` (redirects), `next.config.js` redirects, `sitemap.js`, Gallery `slug` | Old URLs redirect. Sitemap uses the new URLs. |
| 3.6 | Strangers project page refinement (gallery mode, portrait framing, optional captions, alt text fix) | POR-06 | S | S | `components/Portfolio/StrangersGallery/*` | — |
| 3.7 | Lightbox: swipe, keyboard, zoom, focus return, counter, optional caption, preload adjacent | POR-08, a11y | S | S | lightbox usages | Keyboard and screen-reader checks pass |
| 3.8 | About and Contact pages (labels, accessible form, typed inquiry select) | CNT-05, CNT-04 | S | S | `components/Home/About/*`, `ContactForm.jsx` | — |
| 3.9 | Accessibility and contrast pass (`--rc-muted`, focus rings, headings, skip link, `lang="en-CA"`) | S14 | M | S | global CSS, layout | axe: no serious or critical issues on key pages |
| 3.10 | Server components read Mongo directly (removes `baseURL` HTTP self-calls), page by page | reliability | C | M | `src/service/*`, pages | Same output. Fewer moving parts. |

**Verification:**
- Design review against `UI_UX_REDESIGN_SPEC.md`.
- Lighthouse mobile and image weight against the baseline.
- Visual QA at 375, 768, 1024 and 1440 px.

**Rollback:** Vercel rollback. URL changes are protected by permanent redirects (keep them indefinitely).

**Approval gate G3:** design sign-off (Rushdi + Jobayer) and performance targets met.

---

## Phase 4 — Editorial and Sessions

**Objective:** Rushdi writes rich stories and Our Approach articles and presents his sessions.

| # | Task | Refs | Priority | Complexity | Files likely affected | Acceptance criteria |
|---|---|---|---|---|---|---|
| 4.1 | Story model additive fields (`collection`, `status`, `blocks`, `dek`, `publishedAt`, `coverImage`) + conditional validation + draft filtering in public APIs | STO-02, STO-07, CMS-10 | S | M | `models/Story/StoryModel.js`, `app/api/story/**` | Existing 3 stories render unchanged. Drafts are invisible publicly. |
| 4.2 | **Block editor** (MUI, D-10) + block renderers + dashboard preview + autosave | STO-02, STO-03, STO-07, CMS-08 | S | L | `app/(admin)/dashboard/stories/**`, `components/Portfolio/SinglePortfolio/*` (renderers) | S4 passes |
| 4.3 | Our Approach: collection listing, nav entry, "related session" link | STO-06, D-09 | S | S | `app/(root)/stories/approach/page.jsx`, StoriesListing filter | Rushdi publishes an article unaided |
| 4.4 | Session model, API and admin (fields per CMS plan O8) | SES-01, SES-02, SES-06, CMS-09 | S | M | new model, API, admin page (cloned from HighlightsManager) | S7 passes |
| 4.5 | `/sessions` + `/sessions/[slug]` pages, homepage teaser, booking-mode rendering (inquiry by default) | SES-01…03 | S | M | new public pages/components | Sessions are visible in the owner's order. Maternity emphasis is via order and content, not code. |
| 4.6 | **Calculator.** Write a spec with Rushdi (inputs, prices, extras, checklist), then build the estimator panel from Session data | SES-04, SES-05, D-12 | C | M | new component + pure `estimate()` | **Blocked** until pricing data is supplied. The estimate matches the spec examples. A disclaimer is shown. |
| 4.7 | Typed inquiries carry session and estimate from session pages (`/contact?session=`) | BKG-01, CNT-04 | S | S | `ContactForm.jsx`, `send-mail`, inbox | The inbox shows the session and estimate summary |

**Verification:** owner tests S4 and S7. Unit tests for `estimate()`. Regression on legacy stories.

**Rollback:** additive. The legacy renderer is kept.

**Approval gate G4:** content review with Rushdi. Calculator spec approved (if pursued).

---

## Phase 5 — Booking integration (Ponxia)

**Objective:** session pages offer real booking without a second scheduling system.

**Preconditions:** the operational dependencies in `PONXIA_BOOKING_INTEGRATION.md` §8, the unknowns U1–U3 and U9 answered, and D-13/D-14 approved.

| # | Task | Refs | Priority | Complexity | Files likely affected | Acceptance criteria |
|---|---|---|---|---|---|---|
| 5.1 | Ops: Rushdi's Ponxia account, booking page per session + Free Consultation, timezone, calendar sync, plan | BKG-02 | S | S | none (Ponxia config) | Pages published. Timezone verified. |
| 5.2 | `PonxiaEmbed` component: lazy mount, `init()` on route change, accessible title, timeout fallback to hosted link + inquiry | BKG-01 | S | S | new component | Works after client navigation. Fallback appears when the script is blocked. |
| 5.3 | Session booking modes (inquiry / ponxia [embed] / external) + global `bookingActive` switch | BKG-01, D-13 | S | S | Session editor, session page | Switching modes needs no deploy |
| 5.4 | Consultation CTAs route to the Ponxia consultation page when active, otherwise the inquiry form | D-14 | S | S | CTAs in Home, SingleGallery, SinglePortfolioHero | — |
| 5.5 | Privacy notice for third-party booking | BKG, privacy | M (if Ponxia used) | S | session page, privacy text | — |
| 5.6 | ⚠ Test bookings: staging page, then one production test with Rushdi | S16 | M | S | — | Confirmation and reminder emails received. Booking visible in Ponxia. Time correct in a non-Ottawa browser timezone. |

**Rollback:** set `bookingActive = false` and every session reverts to the inquiry form.

**Approval gate G5:** Rushdi accepts the booking flow on his phone.

---

## Phase 6 — Verification and controlled launch

| # | Task | Priority | Acceptance |
|---|---|---|---|
| 6.1 | Full regression: automated suite + manual checklists from Phases 1–5 | M | All green |
| 6.2 | Content integrity: no mock or picsum content. Every gallery reachable. Every image URL returns 200. No drafts public. | M | Crawl report clean |
| 6.3 | Mobile usability: Rushdi plus at least one non-technical visitor, on real phones | M | Issues triaged |
| 6.4 | Performance and accessibility vs baseline (S12–S14) | M | Targets met or explicitly accepted |
| 6.5 | ⚠ Production configuration: env vars, recipient test email (with permission), signed uploads, robots and sitemap base URL | M | Checklist signed |
| 6.6 | ⚠ Domain migration: point `www.rushdicaptures.com` at v2, keep the old deployment for rollback, set up redirects for old URLs, canonical host | M | Old content (services 01–05, Dhaka phone) no longer served |
| 6.7 | Post-deploy validation: smoke test, Search Console sitemap submit (if available), monitoring of inquiry delivery for the first week | M | — |

**Rollback:** DNS or Vercel domain re-point to the old deployment, plus a data restore from the pre-launch dump.

**Approval gate G6:** go/no-go by Jobayer and Rushdi.

> **Early launch option (D-20):** steps 6.5–6.7 can run right after Phase 1. Even before the redesign, v2 with cleaned data beats the old production site, which shows placeholder services, Lorem ipsum and outdated contact details. The later phases then ship continuously.

---

## Scope control (MoSCoW summary)

| Must Have | Should Have | Could Have | Deferred / Not recommended |
|---|---|---|---|
| Phase 0 all · 1.1–1.12 · 2.2, 2.4 · 3.1–3.3, 3.9 · 5.5 (if Ponxia) · 6.x | 2.1, 2.3, 2.5–2.9 · 3.4–3.8 · 4.1–4.5, 4.7 · 5.1–5.4, 5.6 · test harness | 2.10 · 3.10 · 4.6 calculator · "Edit this page" links · drag-and-drop ordering · browser-side downscale · Turnstile · shareable lightbox URLs | Headless CMS / page builder · Ponxia API integration (Option C) · flattening Gallery→Album · payments/deposits in-site · wedding packages · GA4 dashboard · multi-language |
