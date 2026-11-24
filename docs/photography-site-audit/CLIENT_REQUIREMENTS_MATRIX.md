# Client Requirements Matrix

Statuses: **WORKING** = Implemented & Working · **BROKEN** = Implemented but Broken · **PARTIAL** = Partially Implemented · **NOT EXPOSED** = Implemented but Not Exposed · **MISSING** · **UNVERIFIED**.

"WORKING" is used only where runtime evidence exists. That means observed on `rushdi-captures-v2.vercel.app` on 2026-11-24 with read-only GETs, or verified in the browser. Code-only findings are labelled as such.

Fix type: **D** = dashboard/data change only · **C** = code change · **D+C** = both · **Ops** = deploy/config.

> Production domain `www.rushdicaptures.com` still serves the **old** build (services 01–05, Lorem ipsum, a Dhaka phone number). Statuses below describe **v2** unless stated.

## Summary

| Status | Count |
|---|---|
| Implemented & Working | 11 |
| Implemented but Broken | 6 |
| Partially Implemented | 24 |
| Implemented but Not Exposed | 0 |
| Missing | 11 |
| Unverified | 2 |
| **Total** | **54** |

---

## A. Website Structure

| ID | Requirement | Status | Existing implementation | Evidence | Gap / Issue | Recommended action |
|---|---|---|---|---|---|---|
| STR-01 | Nav: Home, Portfolio, Stories, About, Contact | PARTIAL | `src/components/NavigationBar/Navbar.jsx:10-17` | [CODE] 6 links incl. **Strangers**, plus "Book a Session" (`:83-85`). Portfolio → `/galleries`. | Extra Strangers item | C (small): drop Strangers from top level, or move it under a Portfolio dropdown (STR-02). Keep `/galleries` or add a `/portfolio` alias. |
| STR-02 | Simple dropdown menus | MISSING | — | [CODE] flat `navigationLinks` array | No submenu support | C (small): add an optional `children` to nav items with mobile accordion behaviour. Portfolio → categories + Strangers. |
| STR-03 | Remove placeholder services 01–05 (Architecture, Interior Design, 3D Modeling) | WORKING (v2) | Not present in current source | [RUNTIME] v2 homepage has no services section. `git log -S Interior` → only `6560a54`/`e961875` (old). **Production domain still shows them** [RUNTIME]. | Production not on v2 | Ops: deploy v2 to the production domain (after P0 data cleanup). |
| STR-04 | Remove Lorem Ipsum / placeholder content | PARTIAL | Lorem only in the unused `src/constants/customerReview/index.js` | [RUNTIME] v2 shows **mock seed galleries with picsum.photos images** (Issue 3). Hard-coded stats "10+/200+/12" (`HomeAbout.jsx:8-12`). Generic social fallbacks (`Footer.jsx:27-43`). Production shows Lorem. | Placeholder *data* and hard-coded copy remain | D: remove `[MOCK]` data. C (small): delete dead constants and make stats editable or remove them. Ops: deploy. |
| STR-05 | Minimal, photography-first structure | PARTIAL | Option A redesign (light editorial palette, masonry) | [CODE] `globals.css:13-23`. Homepage has 6 sections incl. stats and repeated CTAs. | Subjective. Mock imagery currently undermines it. Reference site (side-by-side projects) not replicated. | C (medium): design pass after P0/P1, reusing existing sections. |

## B. Portfolio and Galleries

| ID | Requirement | Status | Existing implementation | Evidence | Gap / Issue | Recommended action |
|---|---|---|---|---|---|---|
| POR-01 | Dedicated Portfolio landing page | WORKING | `/galleries` → `GalleriesListing.jsx` | [RUNTIME] renders 5 category tiles and tabs | Hides `other` galleries (see POR-12). URL is `/galleries`, not `/portfolio`. | C (small): show uncategorised galleries; optional `/portfolio` route alias. |
| POR-02 | Portraits & Families category | WORKING | enum `portraits`, label "Portraits & Families" (`GalleriesListing.jsx` LABELS) | [RUNTIME] tile with 2 galleries (both mock) | Content is mock | D: replace with real galleries. |
| POR-03 | Events & Concert category | WORKING | enum `events` | [RUNTIME] 2 galleries (mock) | Content is mock | D |
| POR-04 | Nature & Documentary category | PARTIAL | Two separate categories: `landscape` ("Nature & Landscape") and `documentary` ("Documentary & Stories") | [CODE] `GalleryModel.js:20-33` | The client asked for one combined category | **Decision needed.** C (small): relabel/merge in LABELS + enum, or keep both. |
| POR-05 | Maternity & Newborn category | MISSING | — | [CODE] no enum value | Not in Gallery/Story enum, labels or forms | C (small): add `maternity` to both enums, LABELS, dashboard selects and the footer. No migration needed (additive). |
| POR-06 | Dedicated Strangers gallery (faces, emotion) | BROKEN | `/strangers` → `StrangersGallery.jsx`, `GET /api/strangers` | [RUNTIME] shows "12 PORTRAITS", all `picsum.photos/seed/s1…s12`, alt "[MOCK]", while `/galleries` shows no Strangers category. [CODE] fetch has no tag or TTL (`albumService.js:41-47`), so it is never invalidated. | Stale or mock content. New uploads won't appear. Alt text = image title. | C (small): tag + revalidate. D: remove mock data, create a real strangers gallery. Portrait-first layout already exists (2-col masonry). |
| POR-07 | Masonry gallery presentation | WORKING | CSS columns (`SingleGallery.css:165`, `StrangersGallery.css:84`, `SinglePortfolioHero.css:272`) | [RUNTIME] computed `column-count: 3` on a real album | No reserved image dimensions (likely layout shift) | C (small) with DES-05 |
| POR-08 | Vertical-scroll or immersive lightbox | WORKING | yet-another-react-lightbox in SingleGallery, SinglePortfolioHero, StrangersGallery | [RUNTIME] lightbox opened on click | Loads full originals. No vertical-scroll mode (requirement says "or"). | C (small): resized slide URLs + srcset |
| POR-09 | Upload many photos without mandatory descriptions/CTAs | PARTIAL | Album → "Add New Photos" (`ImageTable.jsx:131-253`), multi-file, Title/Description optional | [CODE] | Requires a gallery (description **required**) + album first. DropZone drops earlier batches. Files over 5 MB silently rejected. Optional title is copied to every photo. | C (small): Issue 1 (b–e) + Issue 4 fixes |
| POR-10 | Organise, reorder, replace, delete photos | PARTIAL | Delete ✔ (by URL), set cover ✔ (`NextJsImage.jsx`) | [CODE] | **No reorder** (no `order` field). No replace. No move between albums. Gallery/album order fixed to `createdAt desc`. | C (medium): add `order` to ImageTable/Album/Gallery (additive), drag-sort in admin, sort by `order` in APIs |
| POR-11 | Homepage Selected Portfolio uses real dashboard-managed photos | BROKEN | `HomePortfolio.jsx:7-45`, `ImageStrip.jsx` | [RUNTIME] all 9 homepage portfolio/strip images are picsum.photos | Implicit "newest gallery" selection + mock data. The "Highlight this gallery on the homepage" toggle has no effect. | D: remove mock data. C (small): drive strip/tiles from `Gallery.featured` (already in schema + form). |
| POR-12 | Uploaded/published photos display consistently | BROKEN | — | [RUNTIME] 4 real galleries hidden under `other`. [CODE] frozen covers, DropZone loss, stale `/strangers`, hero preview mismatch. | See Issues 1 & 2 | C (small, several) |

## C. Stories and Editorial Content

| ID | Requirement | Status | Existing implementation | Evidence | Gap / Issue | Recommended action |
|---|---|---|---|---|---|---|
| STO-01 | Dedicated Stories section | WORKING | `/stories`, `/stories/[slug]` | [RUNTIME] 3 stories listed, story pages render | — | — |
| STO-02 | Articles with title and body text | PARTIAL | `StoryModel.js`: title (**max 50**), description1 (50–500), description2/3 (form caps 800) | [CODE] | Fixed 3-block template, no free-length body, no headings or formatting | C (medium): add an ordered `blocks[]` field (`{type:'text'\|'image'\|'images', …}`), additive, keeping old fields as fallback |
| STO-03 | Multiple images between paragraphs | PARTIAL | featured2 is placed between desc1 and desc2; gallery of featured3 + otherPhotos after desc2 | [CODE] `SinglePortfolioHero.jsx:92-170` | Image positions are fixed by the template | C (medium): same `blocks[]` change |
| STO-04 | Travel documentary stories | PARTIAL | Template + `documentary` category | [CODE] | Possible today within template limits (3 required images, 500-char opening) | Covered by STO-02/03 |
| STO-05 | Strangers / street portrait stories | PARTIAL | `strangers` category exists for stories | [CODE] `StoryModel.js:55-67` | Same template limits. Not linked to `/strangers`. | Covered by STO-02/03 |
| STO-06 | "Our Approach" section | MISSING | — (About has hard-coded 3-step "How it works": `AboutHero.jsx:63-73`) | [CODE] | No page, model or admin | C (medium): implement as a Story category `approach` with a `/approach` listing (reuses stories CRUD), or as editable page sections. **Decision needed.** |
| STO-07 | Client creates and edits articles independently | PARTIAL | Dashboard → Stories (board, add, edit via `?edit=slug`, delete, homeFeatured) | [CODE] (admin not exercised: no credentials used) | Rigid template. 3 images required. Title ≤50. | C (medium) with STO-02 |
| STO-08 | Replace Latest Story placeholder copy with the real description | PARTIAL | Latest Story = the `homeFeatured` story's `description1` (`LatestSeries.jsx`) | [RUNTIME] v2 shows "Moments That Speak" ("Tender anticipation and radiant beginnings…"). Production shows Lorem. The client's real text is not in the repo. | The real copy has not been applied. `description1` max 500 chars may be too short. | D: edit the story or feature the right one. C (small) only if the text exceeds 500 chars. |

## D. Photography Sessions and Calculator

| ID | Requirement | Status | Existing implementation | Evidence | Gap / Issue | Recommended action |
|---|---|---|---|---|---|---|
| SES-01 | Dedicated Sessions page | MISSING | — | [CODE] no route. Dead `src/components/Services/**` and `Dashboard/Services/**` call a nonexistent `/api/services` (`src/service/serviceData.js`). | — | C (medium): new `Session` model + `/sessions` + admin CRUD, cloning the Highlights manager pattern (title, description, image, price, order) |
| SES-02 | Session types with photos, descriptions, prices | MISSING | Dead `ServiceModal.jsx` has a "Pricing" field (reference only) | [CODE] | — | Same as SES-01 |
| SES-03 | Emphasise maternity, not weddings | MISSING | — | [CODE] seed and JSON-LD mention weddings. Wedding category exists. | Content and IA decision | D/C with SES-01. Consider hiding the `wedding` category (POR-05). |
| SES-04 | Interactive pricing estimator | MISSING | — | [CODE] | **Spec missing:** no prices or formulas provided (none invented) | **Blocked on client spec** |
| SES-05 | Calculator explains required items / preparation | MISSING | — | [CODE] | Spec missing | Blocked on spec |
| SES-06 | Manage sessions without code | MISSING | — | [CODE] | — | With SES-01 |

Related existing pieces: `Settings.bookingUrl` and `bookingActive` are stored but unused. CLAUDE.md Phase 5 plans a Ponxia booking integration.

## E. Content Management

| ID | Requirement | Status | Existing implementation | Evidence | Gap / Issue | Recommended action |
|---|---|---|---|---|---|---|
| CMS-01 | Edit hero tagline | WORKING | Hero Banner → "Subheading" (`HeroCloudinary.jsx:129-135`) → `Hero.subtitle` → `BannerContent` | [RUNTIME] v2 renders a DB value ("Spreading joy…") that differs from the code fallback (`Banner.jsx:16-18`) | Label isn't "Tagline". Admin save not exercised. | C (trivial): relabel |
| CMS-02 | Edit hero imagery | WORKING | Hero Banner upload (`HeroCloudinary.jsx`) → `PATCH /api/home/hero/img` | [RUNTIME] v2 hero is a real Cloudinary upload | Admin preview shows `photos[0]`, site shows the last photo (Issue 2d) | C (small) |
| CMS-03 | Edit biography | BROKEN | About → Text (≤1000) | [CODE] saving text deletes the About photo from Cloudinary (`About.jsx:45-56` → `api/about/route.js:26-34`) | **Data-loss defect** | C (small, urgent): delete only when the URL changes |
| CMS-04 | Edit headings and section titles | MISSING | — | [CODE] hard-coded throughout `src/components/**` | — | C (medium): keyed text in the Settings singleton (or a new `SiteText` singleton) + admin form |
| CMS-05 | Manage highlights | PARTIAL | Full CRUD at `/dashboard/highlights` | [CODE] `HomeHighlights.jsx` is imported nowhere | **Admin control with no public output**. Dashboard copy claims "shown on the homepage". | **Decision:** re-mount `HomeHighlights` on the homepage, or retire the section |
| CMS-06 | Manage homepage portfolio selections | BROKEN | Gallery toggle "Highlight this gallery on the homepage" → `Gallery.featured` | [CODE] no public query reads `featured` | The control exists but has no effect | C (small): use `featured` (+ order) in ImageStrip/HomePortfolio |
| CMS-07 | Manage photo galleries | PARTIAL | Gallery/Album/Image CRUD, category, cover | [CODE] | Required description. No reorder. Default `other` hidden publicly. 3-level hierarchy. Frozen covers. | C (small→medium) |
| CMS-08 | Manage stories | PARTIAL | Story CRUD | [CODE] | Template rigidity (STO-02) | C (medium) |
| CMS-09 | Manage session packages | MISSING | — | — | — | With SES-01 |
| CMS-10 | Preview and publish reliably | PARTIAL | Publishing = immediate on save + `revalidateTag` | [CODE] no draft/preview. [RUNTIME] stale `/strangers`. | No preview. Reliability gaps (Issue 2). | C (small): fix cache tags. C (medium, optional): `status: draft\|published` field + preview route |
| CMS-11 | No unnecessary mandatory fields on simple uploads | PARTIAL | Album photo upload has no mandatory per-photo fields | [CODE] | Gallery description required. Highlights form (which the client uses) requires title, description and image. | C (small): make the gallery description optional and point the client to the album uploader |

## F. Content and Contact Information

| ID | Requirement | Status | Existing implementation | Evidence | Gap / Issue | Recommended action |
|---|---|---|---|---|---|---|
| CNT-01 | Hero tagline: "Preserving the fleeting: Professional storytelling for life's most resonant moments." | PARTIAL | Field exists (CMS-01) | [RUNTIME] v2 tagline is "Spreading joy in a world full of chaos. Rushdi Ashique Photography — …" | Content not set | **D only:** paste into Hero Banner → Subheading |
| CNT-02 | Location: Ottawa, ON, Canada | WORKING (v2) | Settings.location (default "Ottawa, Ontario, Canada"). Hero eyebrow hard-coded "Ottawa, Ontario". | [RUNTIME] `/contact` shows "Ottawa, Ontario, Canada". Production shows Dhaka. | Production | Ops: deploy |
| CNT-03 | Phone: +1 613 220 1165 | WORKING (v2) | Settings.phone, email template (`send-mail/route.js:41`), JSON-LD | [RUNTIME] `/contact` shows "+1 613 220 1165". Production shows a Bangladesh number. | Production | Ops: deploy |
| CNT-04 | Consultation form → rushdi.ashique@gmail.com | UNVERIFIED | `to: process.env.NODEMAILER_EMAIL` (`send-mail/route.js:13-16`) | [CODE] local `.env` value is a **different** Gmail account. Vercel value not visible. No test email sent. | Likely wrong or unconfirmed recipient. Abuse vector (CC + unescaped HTML). | Ops: check the Vercel env. C (small): separate recipient env/setting, escape HTML, drop CC, persist before send |
| CNT-05 | Editable biography/about | BROKEN | Same as CMS-03 | [CODE] | Photo deletion on save | Same as CMS-03 |
| CNT-06 | Replace project/service placeholders with authentic content | PARTIAL | — | [RUNTIME] mock galleries, strangers and portfolio tiles on v2. Real galleries hidden under `other`. | Data + hard-coded copy | D (cleanup + recategorise) + C (CMS-04) |

## G. Design and Typography

| ID | Requirement | Status | Existing implementation | Evidence | Gap / Issue | Recommended action |
|---|---|---|---|---|---|---|
| DES-01 | Premium, minimal, editorial design | PARTIAL | Option A palette, Garamond display, framer-motion | [CODE] | Subjective. Mixed palettes: `#111010` dark backgrounds remain in some component CSS (5 occurrences) alongside light `--rc-*` tokens. CLAUDE.md still describes dark. | C (medium) design pass. Update CLAUDE.md. |
| DES-02 | Consistent font families | PARTIAL | `next/font` Garamond + Open Sans via `className` | [CODE] literal family names in CSS won't match next/font's generated names (likely fallback sans-serif). Invalid `font-family: --font-garamond` (`Button.css:18`). Space Mono / Khand unloaded. Poppins loaded unused. | Rendered fonts not visually checked [UNVERIFIED] | C (small): expose next/font `variable`s and use `var(--font-…)` everywhere. **Do not pick new fonts until the client chooses a pairing.** |
| DES-03 | Clean presentation, generous spacing | PARTIAL | Fibonacci spacing tokens per project notes | [CODE] | Subjective | Design pass |
| DES-04 | Responsive mobile layouts | UNVERIFIED | Breakpoints and hamburger (`RESPONSIVE_CHECKLIST.md`) | Self-reported checklist. This audit loaded pages at 375 px but did not do a visual layout review. | — | Visual QA at 375/768 before redesign |
| DES-05 | Optimised Stories image loading | PARTIAL | `loading="lazy"` present | [RUNTIME] ≈2.96 MB on one story at 375 px, 2500 px originals, JPEG | No resizing, srcset, modern formats or dimensions | C (small–medium): `cldUrl()` helper / `next/image` |
| DES-06 | Simple, intuitive navigation | PARTIAL | Navbar + footer | [CODE] 6 top-level items. No dropdown. Footer links `?category=` tabs. | See STR-01/02 | C (small) |

---

### Dashboard-only vs code

- **Fixable now through the dashboard or data (no code):**
  - CNT-01 (tagline);
  - remove the mock galleries (or run the cleanup script, with approval and backup);
  - categorise the 4 real `other` galleries and pick their covers;
  - STO-08 story copy (if ≤500 chars);
  - choose which story is homeFeatured.
- **Needs deploy only:** STR-03, CNT-02, CNT-03 on the production domain.
- **Everything else needs code.** Most items are small, scoped changes to existing files (see `IMPLEMENTATION_ROADMAP.md`).
