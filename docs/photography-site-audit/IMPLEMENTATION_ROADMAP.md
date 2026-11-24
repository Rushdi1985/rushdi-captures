# Implementation Roadmap (not implemented)

Principles:
- Repair and extend the existing Next.js/Mongo/Cloudinary app.
- All schema changes are **additive** (new optional fields with defaults), so no destructive migration is needed.
- No time estimates. Complexity is relative: **S**mall / **M**edium / **L**arge.

Anything marked **⚠ approval** touches production data or config and needs explicit sign-off plus a database backup first.

---

## P0 — Restore correctness

### P0-1 Remove mock seed data and surface the real galleries ⚠ approval
- **IDs:** POR-11, POR-12, POR-06, STR-04, CNT-06 · **Issue:** 3 (and 1a)
- **Reuse:** `scripts/seed-cleanup.js` (DB-only, tag-based). Dashboard gallery edit (category + cover).
- **Dependencies:**
  - Database backup.
  - Confirm that the production `MONGODB_URI` / `MONGODB_DB_NAME` (Vercel) match what the script will use.
- **Changes:**
  - Run cleanup, or delete the 8 mock galleries in the dashboard.
  - Set real categories and covers for "Wedding-Couple-Engagements", "Life in Chittagong Hill Tracts-Bangladesh", "Mini Sessions" and "landscape".
  - Purge the Vercel Data Cache, or redeploy, so `/strangers` stops serving cached mock data (see P0-4).
- **Acceptance:**
  - No `picsum.photos` URL anywhere on v2.
  - `/galleries` lists the real galleries.
  - `/strangers` shows only real portraits or the empty state.
- **Risk:** Medium (data deletion). Mitigated by backup and tag-scoped deletes. **Complexity:** S

### P0-2 Make homepage selection explicit
- **IDs:** POR-11, CMS-06 · **Issue:** 3
- **Reuse:**
  - `Gallery.featured` (already in schema and in the create/edit forms).
  - `ImageStrip.jsx`, `HomePortfolio.jsx`.
  - `GET /api/gallery` (add a `featured=true` filter).
- **Dependencies:** none (best after P0-1).
- **Changes:**
  - Strip = featured galleries (fallback: newest).
  - Portfolio tiles = featured gallery per category (fallback: newest in category).
  - Relabel the toggle to say exactly what it does.
- **Acceptance:** toggling "Show on homepage" for a gallery changes the strip and tiles after save, with no deploy.
- **Risk:** Low. **Complexity:** S

### P0-3 Uploader reliability
- **IDs:** POR-09, POR-12, CMS-11 · **Issue:** 1 (b–f, i)
- **Reuse:** `Shared/DropZone`, `Shared/ImageUpload`, `ImageTable.jsx`, `api/gallery/album/route.js`, `api/gallery/album/[imageTable]/route.js`.
- **Changes:**
  - DropZone keeps and forwards the cumulative file list.
  - `onDropRejected` toast; review the 5 MB cap (Cloudinary plan limit permitting).
  - Upload in parallel with per-file success/failure; persist the successes and report the failures.
  - Warn before closing a dialog with unsent files.
  - Auto-feature the first photo of an album that has none.
  - Album POST also revalidates `gallery`.
  - Relabel "Set As Home Featured Now" → "Use as album cover".
- **Acceptance:**
  - Dropping files in two batches uploads all of them.
  - An oversized file shows a message.
  - One failed file doesn't block the others.
  - A new album immediately has a cover and a working Portfolio link.
- **Risk:** Low. **Complexity:** S

### P0-4 Stale-content fixes
- **IDs:** POR-06, POR-12, CMS-10, CMS-02 · **Issue:** 2
- **Reuse:** existing tag scheme.
- **Changes:**
  - `getStrangersImages()` gets tag `gallery` + `revalidate`.
  - Gallery edit sends `coverImage` only when explicitly changed. The API stops echoing the computed cover as `coverImage` (return it as `image` / `computedCover`).
  - The admin hero preview uses the same photo as the public banner.
  - `PUT /api/settings` → `revalidateTag("settings")`.
  - `deleteFromCloudinary` parses the public_id correctly (folders/version) and passes `invalidate: true`.
- **Acceptance:**
  - New strangers uploads appear without a deploy.
  - Featuring a different photo updates the gallery cover unless a custom cover was set.
  - The admin hero preview matches the site.
- **Risk:** Low. **Complexity:** S

### P0-5 About save must not delete the photo
- **IDs:** CMS-03, CNT-05 · **Issue:** 1g
- **Reuse:** `api/about/route.js`, `Dashboard/About/About.jsx`.
- **Changes:** delete the old Cloudinary asset only when `body.photos` differs from the stored URL; send `photos` only when it changed.
- **Acceptance:** editing the bio text leaves the photo intact (check the Cloudinary URL still returns 200).
- **Risk:** Low. **Complexity:** S
- Also verify the current About photo still exists. It did on 2026-11-24.

### P0-6 Contact form delivery and safety ⚠ approval (env)
- **IDs:** CNT-04 · **Issue:** 6
- **Reuse:** `api/send-mail/route.js`, `Contact` model, `ContactForm.jsx`.
- **Dependencies:**
  - Client confirms the sending account and the recipient.
  - Check the Vercel `NODEMAILER_EMAIL` / app password.
- **Changes:**
  - Recipient from `CONTACT_RECIPIENT` env (or `Settings.email`).
  - Save the submission before sending.
  - Escape HTML.
  - Remove the CC to the submitter (optional separate fixed auto-reply).
  - Basic server validation + honeypot.
  - Standard status codes; client handles them and resets the form.
- **Acceptance:**
  - With permission, one test submission arrives at rushdi.ashique@gmail.com.
  - The submission appears in Contacts even if email fails.
  - HTML in the message is escaped.
- **Risk:** Low. **Complexity:** S

---

## P1 — Simplification and redesign

### P1-1 Navigation cleanup (+ simple dropdown)
- **IDs:** STR-01, STR-02, DES-06
- **Reuse:** `Navbar.jsx` / `Navbar.css`, existing hamburger.
- **Changes:** top level Home · Portfolio ▾ (categories + Strangers) · Stories · About · Contact. Optional `children` on nav items, accordion on mobile. Optional `/portfolio` alias → `/galleries`.
- **Acceptance:** 5 top-level items; dropdown is keyboard- and touch-accessible.
- **Risk:** Low · **Complexity:** S

### P1-2 Category set per client
- **IDs:** POR-02…05, SES-03
- **Reuse:** enums in `GalleryModel.js` / `StoryModel.js`, `LABELS` in `GalleriesListing.jsx`, CAT_LABELS in `SinglePortfolioHero.jsx`, dashboard selects, footer links.
- **Dependencies:** **client decision** on a combined "Nature & Documentary" category and on hiding Wedding.
- **Changes:**
  - Add `maternity` (Maternity & Newborn).
  - Relabel or merge per the decision.
  - Show uncategorised (`other`) galleries somewhere, or require a category at creation.
  - Centralise the category list in one constants file (it is currently duplicated in at least 6 places: both models, `scripts/seed.js`, two dashboard forms, `GalleryAdminCard`, `LABELS`, `CAT_LABELS`, `HomePortfolio` and `Footer`).
- **Acceptance:** each requested category has a tile and tab; no gallery is unreachable.
- **Risk:** Low (additive enum) · **Complexity:** S

### P1-3 Simplified photo uploading
- **IDs:** POR-09, CMS-07, CMS-11 · **Issue:** 4
- **Reuse:** album uploader (`ImageTable.jsx`), gallery create form.
- **Changes:**
  - Gallery description optional.
  - Creating a gallery auto-creates a default album; galleries with one album open straight into its photos. Public routing already handles single-album galleries (`GalleriesListing.jsx:21-26`).
  - Add a dashboard "Upload photos" shortcut (pick gallery → drop files).
  - Keep the 3-level model; do not flatten in this phase.
- **Acceptance:** from login to photos live on the site in ≤3 steps, with no text fields required beyond the gallery title.
- **Risk:** Low · **Complexity:** S–M

### P1-4 Reorder photos, albums, galleries
- **IDs:** POR-10, CMS-07
- **Reuse:** the `order` pattern from Highlights/Reviews.
- **Changes:** add `order: Number` (default 0) to ImageTable, Album and Gallery; sort APIs by `order, createdAt`; drag-sort UI in admin (MUI). Replace = upload new + delete old (one action).
- **Acceptance:** dragging photos changes public order after save.
- **Risk:** Low · **Complexity:** M

### P1-5 Editable site text
- **IDs:** CMS-04, CMS-01, CNT-01, STR-04
- **Reuse:** `Settings` singleton + `getSettings()` already fetched in the root layout and on the homepage and contact page; the Site Settings page.
- **Changes:**
  - Add a `text` sub-document (hero eyebrow, section titles, stats, process steps, footer tagline, Strangers intro…) with current copy as defaults.
  - Read it in components.
  - Relabel the Hero "Subheading" as "Tagline".
  - Decide on Highlights: re-mount `HomeHighlights` or retire the manager.
- **Acceptance:** every heading the client named can be changed in the dashboard and appears within a minute.
- **Risk:** Low · **Complexity:** M

### P1-6 Image delivery and mobile performance
- **IDs:** DES-05, DES-04, POR-07, POR-08 · **Issue:** 7
- **Reuse:** `src/libs/cloudinaryLoader.js` logic, `next/image`.
- **Changes:**
  - Shared `cldUrl(url, w)` + `srcset`/`sizes` for the plain `<img>` tags in SingleGallery, StoriesListing, SinglePortfolioHero, StrangersGallery, GalleriesListing and PublicAlbumList.
  - Lightbox slides at screen-appropriate widths.
  - Reserve aspect ratio: capture width/height from the Cloudinary upload response into new optional fields, or use `aspect-ratio` from Cloudinary transformations.
  - Drop unused Poppins.
- **Acceptance (re-measure with the same method):** the story page at 375 px transfers under ~600 KB of images on initial load; the 12-photo album under ~3 MB; images served as WebP/AVIF.
- **Risk:** Low · **Complexity:** S–M

### P1-7 Typography consistency
- **IDs:** DES-02
- **Reuse:** `src/constants/fonts.js`.
- **Dependencies:** **client picks one pairing** (Cormorant Garamond + Manrope / Instrument Serif + Plus Jakarta Sans / Syne + Inter), or keeps the current one.
- **Changes:** use next/font `variable`s on `<html>`; replace literal `font-family` strings and the invalid `--font-garamond` usage; remove Space Mono/Khand references.
- **Acceptance:** computed font-family on all headings and body resolves to the chosen next/font faces.
- **Risk:** Low · **Complexity:** S

### P1-8 Deploy v2 to the production domain ⚠ approval
- **IDs:** STR-03, CNT-02, CNT-03
- **Dependencies:** P0-1…P0-6.
- **Changes:** point `www.rushdicaptures.com` at the v2 Vercel project; set production env vars (rename `NEXT_PUBLIC_API_SECRET` → server-only); fix `NEXT_PUBLIC_BASE_URL` for the sitemap and robots.
- **Acceptance:** production shows no services 01–05, no Lorem and the Ottawa contact details.
- **Risk:** Medium (DNS/env) · **Complexity:** S

---

## P2 — Additional functionality

### P2-1 Flexible story body
- **IDs:** STO-02, STO-03, STO-04, STO-05, STO-07, CMS-08, STO-08
- **Reuse:** Story model, editor page, `SinglePortfolioHero` sections as block renderers.
- **Changes:**
  - Add optional `blocks: [{type: 'text'|'image'|'gallery'|'quote', text?, images?}]`.
  - Render blocks when present, otherwise the current template.
  - Block editor in admin (add, reorder, remove).
  - Relax the title cap (50) and the "3 required images" rule for block stories.
- **Acceptance:** the client writes a story with images between any paragraphs; existing stories render unchanged.
- **Risk:** Medium · **Complexity:** M–L

### P2-2 "Our Approach"
- **IDs:** STO-06
- **Dependencies:** **decision.** Either a story category `approach` reusing P2-1 (preferred: no new CRUD), or editable page sections.
- **Changes:** `/approach` listing + nav entry; seed-free.
- **Acceptance:** the client can publish "Maternity session preparation" etc. from the dashboard.
- **Risk:** Low · **Complexity:** S (after P2-1)

### P2-3 Sessions module
- **IDs:** SES-01, SES-02, SES-03, SES-06, CMS-09
- **Reuse:** the Highlights manager/API/model pattern (title, description, image, order) + a `price` display string + `includes[]`.
- **Changes:** `Session` model, `api/sessions`, `/dashboard/sessions`, `/sessions` page, nav entry; Book CTA uses `Settings.bookingUrl` (already stored).
- **Acceptance:** the client adds or edits sessions with photo, description and price without code.
- **Risk:** Low · **Complexity:** M

### P2-4 Pricing estimator
- **IDs:** SES-04, SES-05
- **Dependencies:** **client specification** (inputs, prices, formula, preparation items). None is invented here.
- **Changes:** client-side calculator component fed by Session data.
- **Risk:** Low · **Complexity:** M (once specified)

### P2-5 Draft / preview (optional)
- **IDs:** CMS-10
- **Changes:** `status: 'draft'|'published'` (default published) on Gallery and Story; public queries filter published; admin "Preview" link with an auth-gated query param.
- **Risk:** Low · **Complexity:** M

### P2-6 Hygiene
- Delete the dead code listed in `ISSUES_AND_ROOT_CAUSES.md` §8.
- Fix `create-users.js` to use the same `dbName`.
- Expose the story `createdAt` on the single story page.
- Remove the unused transactions.
- Add a minimal smoke test (API GET routes) and run `next lint` in CI.
- Update `CLAUDE.md` (palette, enum, fixed bugs) to stop it misleading future sessions.
- **Complexity:** S

---

## Redesign size assessment

**Moderate** relative to the existing implementation.
- The stack, routing, data model and dashboard are all reusable. The client's top complaints (P0) are small, local fixes plus a data cleanup.
- Only P2-1 (story blocks) and P2-3 (sessions) add meaningful new surface area, and both clone existing patterns.
- A rebuild is not justified by anything found.
