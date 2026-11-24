# Decisions and Open Questions

Every decision below carries a status:

| Status | Meaning |
|---|---|
| **Confirmed (client)** | The client stated it in the brief. |
| **Evidence-based** | The repository or live site makes the answer clear. |
| **Recommended** | Our proposal. It needs review. |
| **Needs approval** | Only the owner can decide. |
| **Blocked** | Waiting on missing information. |

Questions that the repository already answers have been resolved and are not repeated here.

---

## 1. Confirmed by the client (brief)

| ID | Decision |
|---|---|
| C-01 | Main navigation: Home, Portfolio, Stories, About, Contact. Dropdowns are allowed. |
| C-02 | Portfolio categories: Portraits & Families, Events & Concert, Nature & Documentary, Maternity & Newborn. Plus a dedicated Strangers / Street Portraits project. |
| C-03 | Uploading photos must not require descriptions or CTAs. |
| C-04 | The homepage must use only real, dashboard-managed photographs. |
| C-05 | Stories mix text and photos and are authored by the client. Our Approach is required. |
| C-06 | Sessions are owner-managed. Maternity is emphasised. Weddings are not the focus. |
| C-07 | A calculator is wanted. **No pricing rules have been supplied.** |
| C-08 | Business details: Ottawa, ON, Canada · +1 613 220 1165 · inquiries to rushdi.ashique@gmail.com. Hero tagline: "Preserving the fleeting: Professional storytelling for life's most resonant moments." |
| C-09 | Typography must be consistent, using one of the three suggested pairings. |
| C-10 | Ponxia is to be **evaluated**. It is not mandatory. |

## 2. Decision register

| ID | Topic | Status | Recommendation | Alternatives considered | Trade-offs |
|---|---|---|---|---|---|
| D-01 | Overall strategy | Evidence-based | Repair and extend the existing Next.js/Mongo/Cloudinary app | Headless CMS; frontend rebuild | A rebuild re-implements working features and migrates data, for no capability gain (`TECHNICAL_ARCHITECTURE_PLAN.md` §1) |
| D-02 | Publishing model | Recommended | **Save = live** everywhere except Stories and Our Approach, which get Draft → Preview → Publish | Drafts for everything | Global drafts double the complexity for little benefit on small edits. Long-form content genuinely needs a preview. |
| D-03 | Deletion policy | Evidence-based (audit Issue 1g) + Recommended | Removing or replacing an item never deletes the Cloudinary file. Permanent delete lives only in the Photo library, with a usage check. | Keep the current auto-delete | Cloudinary storage grows until cleaned up. This prevents the About-type data loss permanently. |
| D-04 | Homepage control | Recommended | One Homepage screen editing the same fields the site reads: Hero `selectedPhoto`/title/subtitle · strip = `Gallery.featured` + `homeOrder` · Selected Portfolio = `Category.showOnHome` + `homeOrder` + cover · Featured story = `Stories.homeFeatured` · Sessions teaser = `Session.showOnHome` | A separate `Homepage` document holding duplicate lists | Duplicate lists would drift from the flags shown on gallery and story editors. Flags plus order keep a single source. |
| D-05 | Highlights | **Needs approval** | **Retire.** Remove it from the admin, keep the data read-only, and migrate any useful content into stories or sessions. | Re-mount `HomeHighlights` as an optional homepage section | Highlights duplicate Selected Portfolio and require marketing copy, which is the friction the client complains about. But the client recently updated three highlights, so he may expect them on the homepage. |
| D-06 | Categories | **Needs approval** (merge, Wedding) + Recommended (as data) | Make categories owner-editable data. Seed: Portraits & Families · Events & Concert · **Nature & Documentary (merge `landscape` + `documentary`)** · Maternity & Newborn · Strangers (project). Hide Wedding. | Keep a hard-coded enum. Keep Nature and Documentary separate. | Data-driven categories let future additions happen without a deploy. Merging needs a small data update of 2 values on existing galleries. |
| D-07 | Strangers | Recommended | A gallery in category `strangers`, presented as a **featured project** at `/strangers`. Listed in the Portfolio dropdown and optionally featured on the homepage. | Top-level nav item (current) | Keeps 5 nav items while staying prominent |
| D-08 | Navigation and Sessions placement | **Needs approval** | 5 items + a distinct **Book a Session** button leading to `/sessions`. Our Approach under Stories. | Sessions as a 6th item; under About; under Contact | See `INFORMATION_ARCHITECTURE.md` §1 |
| D-09 | Our Approach | Recommended | Reuse Stories with an additive `collection: 'approach'` field. Listing at `/stories/approach`. | A separate CMS module | Same editor and renderer, with no new module |
| D-10 | Story editor | Recommended (Jobayer to confirm) | An ordered **block** list (Text, Photo, Photos, Quote) built with MUI. Text blocks support minimal formatting. The legacy template remains for old stories. | **Tiptap**: mature and MIT-licensed, with rich inline images, but it adds dependencies and a JSON→HTML renderer. **Editor.js.** Markdown. | Blocks give layout control (image size, rows) with no new dependency. Tiptap is better for long rich text. Consider it if Rushdi wants heavy inline formatting. |
| D-11 | Sessions | **Needs approval** (catalogue content) | New `Session` collection with `/sessions` and `/sessions/[slug]`. No wedding packages unless requested. | Hard-coded pages | The owner can edit sessions. The pattern clones Highlights/Reviews. |
| D-12 | Calculator scope | **Needs approval** + **Blocked** (pricing data) | Indicative estimate + preparation checklist inside each session page. Configured per session (base price, extras, checklist). Hands the selection to the inquiry form. **No Ponxia price integration.** | Global pricing engine; package recommender quiz; Ponxia-integrated quotes | Simple and owner-configurable. Pass-through to Ponxia isn't possible (no documented custom fields or preselection). |
| D-13 | Booking approach | **Needs approval** + **Blocked** (Ponxia readiness) | Per-session Ponxia booking pages: **embedded** for free pages, **hosted link** otherwise. The inquiry form is the default and fallback. A global on/off switch. | Option C, API (not documented); inquiry only | See `PONXIA_BOOKING_INTEGRATION.md` |
| D-14 | Roles of contact, consultation and booking | **Needs approval** | Contact form = general and event inquiries · Free consultation = Ponxia consultation page when active, else typed inquiry · Session booking = Ponxia page per session, else inquiry carrying the session | One form for everything | Clear intent per entry point. One inbox per system, with no duplicated booking records. |
| D-15 | Inquiry recipient | **Needs approval / verification** | `CONTACT_RECIPIENT` server env = rushdi.ashique@gmail.com. Sending through the configured Gmail account (local `.env` shows a different account; production unverified). The Settings email is display-only. | Recipient editable in Settings | Env is safer against accidental change. Settings shows it read-only. |
| D-16 | Typography | **Needs approval** | **Cormorant Garamond + Manrope** | Instrument Serif + Plus Jakarta Sans (fashion and editorial, but the serif has one weight); Syne + Inter (too loud for maternity work) | Continuity with the current display face plus a clearer UI sans |
| D-17 | Colour base | **Needs approval** (resolves the `CLAUDE.md` conflict) | Keep the light warm-stone palette (Option A, already implemented) plus a dark "gallery mode" for the lightbox and Strangers | A full dark site (as in `CLAUDE.md`) | Warm light suits maternity and family imagery. Dark is used only where immersion helps. |
| D-18 | Media reuse | Recommended | Lightweight `Media` collection + shared picker + usage check. Features keep storing URLs. | Full digital asset manager (DAM); reference-count table | Minimal schema change, with no drift risk |
| D-19 | Environments | Evidence-based (local `.env` points at the live DB) | A staging DB for Vercel Preview and local. Production is never touched from local. Backups and a restore drill are proven first. | Keep using the live DB carefully | Seed data reached the live site because of the current setup |
| D-20 | Early domain switch | **Needs approval** | Move `www.rushdicaptures.com` to v2 right after Phase 1 and the data cleanup, then ship later phases continuously | Wait for the full redesign | The old production site shows placeholder services, Lorem ipsum and a Dhaka phone number today. Even an un-redesigned v2 is better. |
| D-21 | Clean URLs | Recommended | `/portfolio/[category]/[gallery-slug]` with permanent redirects from `/galleries/...` | Keep the ID URLs | SEO and shareability vs a small amount of routing work |
| D-22 | Reordering UI | Recommended | ▲/▼ and "move to top/end" buttons first. No new dependency. | Drag-and-drop (`@dnd-kit`) | Accessible and dependency-free. Drag-and-drop can follow. |
| D-23 | Gallery hierarchy | Recommended | Keep Gallery → Album → Photo. Hide albums in the UI when a gallery has one. | Flatten to Gallery → Photo | Flattening needs a migration and URL changes for little user value once albums are hidden |
| D-24 | Automated tests | **Needs approval** (dev dependencies) | Vitest (unit/API) + Playwright (owner and visitor smoke flows) against staging | Manual checklists only | Prevents regressions of the data-loss defects |
| D-25 | Ponxia evidence source | Confirmed (owner) | Use only Ponxia's public site and docs. The local Ponxia repo is **not** inspected (owner declined; work stays inside the rushdi-captures folder). | Inspect the repo | Remaining unknowns must be answered by the Ponxia team |

## 3. Questions requiring owner approval

Ordered by when they block work.

| # | Question | Blocks | Default if unanswered |
|---|---|---|---|
| Q1 | Approve the staging DB setup and production backup (Phase 0) | everything | — (required) |
| Q2 | Approve running the mock-data cleanup on production after the staging test (1.11) | homepage correctness | Keep the mock data (not acceptable for launch) |
| Q3 | Highlights: retire or re-mount? (D-05) | 1.9 | Retire |
| Q4 | Early domain switch after Phase 1? (D-20) | launch timing | Wait for Phase 6 |
| Q5 | Categories: merge Nature & Documentary? Hide Wedding? (D-06) | 1.5, 2.3 | Merge; hide Wedding |
| Q6 | Navigation and Sessions placement (D-08) | 3.3 | Recommended option A |
| Q7 | Typography (D-16) and palette (D-17) | 3.1 | Cormorant + Manrope; warm light |
| Q8 | Story editor approach (D-10) | 4.2 | MUI blocks |
| Q9 | Test dependencies (D-24) | Phase 1 tests | Manual checklists |
| Q10 | Booking scope: slot booking vs consultation-first; deposits; Ponxia plan (D-13, D-14) | Phase 5 | Inquiry form only |

## 4. Items blocked by missing information

| Item | Missing | Who |
|---|---|---|
| Production env verification (CNT-04, D-15, D-19) | Vercel env values, MongoDB tier and backups, Gmail sending account and app password | Jobayer |
| Sessions content (SES-02) | Session list, descriptions, inclusions, durations, "from" prices, extras, preparation lists, photos | Rushdi |
| Calculator (SES-04/05, D-12) | Pricing rules, extras pricing, checklist items, the disclaimer wording he wants | Rushdi |
| Ponxia integration (Phase 5) | U1–U12 in `PONXIA_BOOKING_INTEGRATION.md` (timezone, reschedule/cancel, custom fields, redirect, privacy), account and pages | Ponxia team / Jobayer |
| Latest Story copy (STO-08) | The "real project description" mentioned by the client | Rushdi |
| Category assignment for the 4 hidden galleries ("Wedding-Couple-Engagements", "Life in Chittagong Hill Tracts-Bangladesh", "Mini Sessions", "landscape") | Which category each belongs to | Rushdi |
| Design reference "editorial session cards" | The supplied example (not available in the repo or conversation) | Jobayer / Rushdi |
| Cloudinary plan limits | Maximum upload size, storage quota | Jobayer |

## 5. Resolved from the repository (not asked)

- **Where business details live:** the `Settings` singleton (phone, email, location, socials), rendered in Footer, HomeContact and ContactForm.
- **Where the tagline lives:** `Hero.subtitle` (the "Subheading" field). v2 currently shows "Spreading joy in a world full of chaos…".
- **Whether the existing story system can host Our Approach:** yes, via an additive field.
- **Whether Ponxia can be embedded:** yes. A script plus div is documented for free booking pages.
- **Whether the site uses CSP:** no (`next.config.js` has no headers), so the Ponxia embed needs no CSP change now.
- **Whether a rich-text library is installed:** no. Drag-and-drop library: no. Lightbox Zoom/Captions/Thumbnails plugins: yes.
- **Whether spacing tokens exist:** no (palette tokens only).
