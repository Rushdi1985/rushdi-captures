# Technical Architecture Plan

> This plan describes how to evolve the existing system safely. All facts about the current system were verified in the audit (`docs/photography-site-audit/`) or re-checked in the repository on 2026-11-24.
>
> Constraint: no rebuild. Every structural change is additive and justified below.

---

## 1. Architecture decision: repair and extend (D-01)

| Option | Assessment |
|---|---|
| **Repair and extend the existing Next.js 14 monolith** (recommended) | Every required capability maps onto existing patterns: route handlers, Mongoose models, Cloudinary URLs, MUI admin and plain CSS public components. The defects are local, and all fixes found in the audit are small. There are about 15k lines of JS, a manageable size. |
| Headless CMS (Sanity, Payload, Strapi…) | Would re-implement working galleries, stories, auth, inbox and settings, migrate data, and add a second system to host and learn. **It gives no capability we can't add with a few additive models.** |
| Rebuild the frontend | The public components already exist and render real data correctly when the data is right. The redesign is mostly styling, layout and data wiring. |
| Separate backend / microservices | No scaling or team need. It would increase operational burden for a solo maintainer. |

## 2. Components to preserve

- **Framework and routing.** Next.js App Router, `(root)` / `(admin)` route groups, and `middleware.js` auth gating.
- **Auth.** `jose` JWT in an httpOnly cookie, login/forgot/reset, auth-gated signup.
- **Data.** Mongoose models and connection caching (`src/libs/connectToDb.js`), with additive changes only.
- **Images.** Cloudinary storage with direct browser upload, and the Cloudinary `next/image` loader (`src/libs/cloudinaryLoader.js`).
- **Public components.** Banner, ImageStrip, HomePortfolio, LatestSeries, HomeAbout, HomeContact, GalleriesListing, PublicAlbumList, SingleGallery, StrangersGallery, StoriesListing and SinglePortfolioHero (restyled and rewired, not rewritten).
- **Admin.** The MUI drawer shell, gallery/album/photo screens, stories board and editor, contacts inbox, settings and testimonials.
- **Data fetching.** The `fetchWithFallback` service pattern, plus the tag-based Data Cache with corrected tags.
- **Libraries.** yet-another-react-lightbox, react-photo-album (admin), framer-motion and react-hot-toast.
- **SEO.** JSON-LD, the dynamic sitemap and robots.

## 3. Components to refactor

| Component | Refactor | Reason |
|---|---|---|
| `components/Shared/DropZone/DropZone.jsx` + `Shared/ImageUpload/ImageUpload.jsx` | Become an **upload queue**. It accumulates files, uploads 3 at a time, saves each file on success, reports per-file state, retries, warns on oversize and on navigation, and returns `public_id`, width and height. | REL-02 |
| `src/libs/deleteFromCloudinary.js` + all callers (`api/about`, `api/home/hero/img`, `api/home/highlights`, `api/gallery*`, `api/story/[id]`, `api/story/deleteOtherImages`) | **Remove automatic deletion side effects.** Keep one explicit `deleteAssetPermanently(publicId)` used only by the Media "Delete permanently" action after a usage check. Parse the public_id correctly (folder + version) and pass `invalidate: true`. | REL-01, D-03 |
| `components/Dashboard/About/About.jsx` + `api/about/route.js` | Send `photos` only when it changes; the server never deletes. Separate the bio and photo cards. | REL-01 (critical) |
| `components/Dashboard/Galleries/GalleryAdminCard.jsx` + `api/gallery/route.js` | Stop echoing the computed cover into `coverImage`. The API returns `coverImage` (explicit) and `image` (resolved) separately. | REL-04 |
| `components/Home/ImageStrip.jsx`, `HomePortfolio.jsx` | Read explicit homepage selections (`featured` + `homeOrder`; categories with `showOnHome`). No "newest" fallback unless it is explicitly enabled. | HOME-01, POR-11 |
| `components/Portfolio/GalleriesListing.jsx` | Categories come from data. There is no hidden `other`, and uncategorised galleries are flagged in the admin. | REL-03 |
| `app/(admin)/dashboard/galleries/**` | Hide the album layer when a gallery has one album. Drop on the gallery page. Add per-photo panel, order and replace. | O1–O3 |
| `app/(admin)/dashboard/hero` + `HeroCloudinary.jsx` | Move into the Homepage screen. Use a single `selectedPhoto`, so the admin preview matches the public page. | REL-09 |
| `app/(admin)/dashboard/stories/add/page.jsx` + `SinglePortfolioHero.jsx` | Block editor plus block renderer, with the legacy template as fallback. Add status and collection. | STO-02/03, D-10 |
| `src/constants/index.js` (drawerData) | Regroup into the 8 sections | CMS IA |
| `components/NavigationBar/Navbar.jsx` | Dropdowns from Category data, plus the Book a Session button | STR-01/02 |
| Public `<img>` usages (`SingleGallery`, `StrangersGallery`, `StoriesListing`, `SinglePortfolioHero`, `GalleriesListing`, `PublicAlbumList`, lightbox slides) | Use a shared `cldImage()` helper or `next/image` with responsive widths and stored dimensions | REL-08 |
| `src/constants/fonts.js`, `globals.css` | Two `next/font` families with `variable`; tokens for spacing and roles; remove unused fonts | DES-02 |
| `api/send-mail/route.js`, `ContactForm.jsx`, `libs/sendEmail.js` | Save first. Fixed server-side recipient. Escape HTML. No CC relay. Validate. Honeypot and throttle. Standard status codes. Typed inquiries. | REL-07 |
| `scripts/seed.js`, `scripts/seed-cleanup.js`, `scripts/create-users.js` | Refuse to run against a production URI/DB unless an explicit `--i-know` flag and a DB name allowlist are given. `create-users` uses the same `dbName` as the app. | REL-06 |

## 4. New components required

| New | Type | Notes |
|---|---|---|
| `Category` model, `/api/categories`, Portfolio → Categories admin | data + API + UI | Clone the Highlights manager pattern |
| `Session` model, `/api/sessions`, Sessions admin, `/sessions`, `/sessions/[slug]` | data + API + UI | Clone the Highlights/Reviews pattern for the admin |
| `Media` model, `/api/media`, `/api/media/usage`, Photo library + shared **PhotoPicker** dialog | data + API + UI | Lightweight; no DAM |
| `PUT /api/homepage` + Homepage admin screen | API + UI | Aggregates existing fields |
| Story block editor and block renderers | UI | MUI-based (recommended) |
| `PonxiaEmbed` client component | UI | Lazy mount, `PonxiaEmbed.init()` on route change, timeout fallback |
| Estimator panel | UI | Pure function `estimate(session, selections)`, unit-testable |
| Dropdown nav and mobile accordion | UI | — |
| `POST /api/cloudinary/sign` (Should) | API | Signed uploads |
| Order endpoints (`PATCH …/order`) | API | Bulk order writes |

## 5. Database changes (all additive)

| Collection | Fields added / changed | Migration | Risk |
|---|---|---|---|
| `galleries` | `description` optional; `order:Number=0`, `homeOrder:Number\|null`, `slug:String` (unique sparse), `layout:'masonry'\|'portrait'\|'wide'='masonry'`; `category` validated against Category slugs (Phase 2; Phase 1 just extends the enum with `maternity`, and optionally `nature-documentary`) | Backfill slugs from titles; set `homeOrder` for current featured; reassign `other` galleries (owner, through the UI) | Low |
| `albums` | `order` | none (default 0 = createdAt order) | Low |
| `imagetables` | `order`, `publicId`, `width`, `height`, `bytes`, `alt`, `caption` | Backfill `publicId` from URL. Fetch width and height via the Cloudinary Admin API in a one-off script (approval; non-destructive), or lazily on first admin view | Low |
| `categories` (new) | name, slug, intro, coverImage, order, showInMenu, showOnHome, homeOrder | Seed from the agreed category list (D-06). If merging `landscape` + `documentary`, update gallery `category` values (approval) | Low–Med |
| `heros` | `selectedPhoto` | `selectedPhoto = photos[photos.length-1]` (matches what the site shows today) | Low |
| `stories` | `collection='stories'`, `status='published'`, `blocks:[{type, text?, url?, urls?, size?, caption?}]`, `dek`, `publishedAt`, `coverImage` | Defaults keep existing stories valid. Legacy `required` rules become conditional (`blocks.length===0`). | Med (validation change; test) |
| `sessions` (new) | see the CMS plan, O8 | none | Low |
| `media` (new) | url, publicId, width, height, bytes, format, alt, source | Backfill from all URL fields | Low |
| `settings` | `text:{home:{…}, portfolio:{…}, …}`, `bookingDefault` | Defaults = current hard-coded copy | Low |
| `contacts` | `type`, `sessionSlug`, `estimate`, `emailStatus` | none | Low |

The **Gallery → Album → Photo** hierarchy is kept (D-23). Flattening it would mean a data migration and a URL change for little user value once albums are hidden in the UI.

## 6. Caching and publishing

Verified: in Next 14.2.35, `dynamic = "force-dynamic"` does **not** bypass the fetch Data Cache. Freshness depends on fetch options plus `revalidateTag`.

**Rules (to implement):**
1. **Every service fetch has a tag** that matches its content type: `gallery`, `album`, `imageTable`, `category`, `story`, `session`, `hero`, `about`, `settings`, `homepage`.
2. **Every mutation revalidates all tags it affects.** Fixes:
   - `getStrangersImages` has no tag (`src/service/albumService.js:41-47`);
   - album POST misses `gallery` (`api/gallery/album/route.js:33`);
   - settings PUT misses `settings`.
3. **Prefer a simple TTL** (`revalidate: 60`) as a safety net on public fetches, in addition to tags.
4. **Homepage aggregator** (`PUT /api/homepage`) revalidates `homepage`, `gallery`, `category`, `story`, `session` and `hero`.
5. **Verify on deployment** whether Vercel's Data Cache persists across deploys (**Unverified**). Document a "purge data cache" step in the runbook.
6. **Server components** could query Mongo directly instead of calling the app's own API over HTTP. This would remove the `baseURL` dependency (`src/constants/getCookies/index.js`) and its misconfiguration risk. It is a **Should** refactor in Phase 3, done page by page. It is not required for correctness if tags are right.
7. **Drafts.** Public story GETs filter `status:'published'`. Preview renders in an authenticated dashboard route using the same component.

## 7. Cloudinary handling

- Keep direct browser uploads. Move to **signed uploads** with a server signature route (Should) so the unsigned preset can't be abused. Configure the preset to a folder, e.g. `rushdi/`.
- Store `public_id`, `width`, `height` and `bytes` at upload.
- **Non-destructive by default** (D-03). Permanent delete only through the Media action, with a usage check and `invalidate: true`.
- **Size limits:** confirm the Cloudinary plan's maximum image upload size (**Unverified**). The UI states the limit. Could-have: browser-side downscale above the limit.
- **Never call Cloudinary with non-Cloudinary URLs.** The legacy picsum data would otherwise trigger deletes of id `"800"`. Guard: delete only when the hostname is `res.cloudinary.com` and the cloud name matches.

## 8. Image performance

| Context | Delivery (proposed) |
|---|---|
| Hero | `next/image` + loader, `priority`, `sizes="100vw"`, widths up to 2560, `f_auto,q_auto` |
| Strip / category / session cards | `next/image`, `sizes` per layout (e.g. `(max-width:768px) 50vw, 25vw`), fixed aspect ratio via CSS |
| Masonry grids (gallery, strangers, story photos) | Responsive `srcset` via a `cldImage(url,{w})` helper (e.g. 480/768/1080/1600) + `sizes` from the column count + `width`/`height` attributes from stored dimensions + `loading="lazy"` + `decoding="async"` |
| Lightbox | Slide `srcSet` at 1080/1600/2400 (yet-another-react-lightbox supports `srcSet` on slides). Preload only adjacent slides. |
| Admin grids | Thumbnails `w_400` instead of downloading originals (replace `PhotoLoader`'s full-size downloads with stored dimensions) |
| Formats | `f_auto` gives WebP/AVIF where supported |

**Verification:** re-run the audit's measurements (story at 375 px; 12-photo album) and Lighthouse mobile on Home, a gallery and a story. Targets are in `PRODUCT_VISION_AND_REQUIREMENTS.md` S12–S13.

## 9. Contact form security (REL-07)

- **Recipient.** `CONTACT_RECIPIENT` env (server-only) = `rushdi.ashique@gmail.com`. The sender is the authenticated Gmail account (`NODEMAILER_EMAIL` / app password), configured in Vercel. The display email in Settings is separate (D-15).
- **Order of operations:** validate → save `Contact` (type, session, estimate) → send notification to the recipient (`replyTo` = submitter) → mark `emailStatus`. Respond 200 even if email fails, because the message is saved. The admin badge shows the failure.
- **Escaping.** Escape all user content in the HTML template, or send plain text plus a minimal template.
- **No CC to the submitter.** Optionally send a separate fixed acknowledgement with no user-supplied HTML, rate-limited.
- **Abuse controls.**
  - Honeypot field.
  - Minimum fill time.
  - Per-IP and per-email throttle, stored in Mongo with TTL. There is no new infrastructure.
  - Max lengths.
  - Optional Cloudflare Turnstile later (Could; it adds a dependency).
- **Status codes.** Use 200, 400, 429 and 500. The client stops relying on 250 or 401.

## 10. Testing approach

There is no test infrastructure today (verified).

| Layer | Proposal | Scope |
|---|---|---|
| Unit | **Vitest** (dev dependency; needs approval, D-24) | `estimate()`, cover resolution, public_id parsing, slug, `cldImage()` helper, inquiry validation/escaping |
| API integration | Vitest + a disposable **staging** database (not in-memory, to avoid more dependencies), or `mongodb-memory-server` if approved | Upload save, remove vs permanent delete, About save leaves the photo, homepage aggregator, story draft visibility, send-mail ordering (mock transporter) |
| End-to-end smoke | **Playwright** (dev dependency; approval) against staging | O1, O3, O5, O6, O7 owner flows; J1 visitor flow; lightbox keyboard; mobile 375 px screenshots |
| Manual | Checklist per phase (see the phased plan) | Content integrity, visual QA, accessibility spot checks (axe in browser devtools) |
| Lint | `next lint` in CI | — |

Rule: **every Phase 1 defect fix ships with a test that reproduces the defect first.**

## 11. Deployment considerations

- **Environments (D-19, Must):**
  - **Production:** the v2 Vercel project's Production environment plus the production DB.
  - **Staging:** Vercel Preview plus a **separate staging DB**, copied from production with `mongodump`/`mongorestore` and scrubbed of inquiries if desired.
  - **Local:** points at staging or a local DB, **never** production. Today the local `.env` points at the "Rushdi Live DB".
- **Backups.**
  - The host appears to be MongoDB Atlas (`*.mongodb.net`). The tier and backup features are **Unverified**.
  - Until confirmed, take a `mongodump` before every data operation and keep it off-repo.
  - Practise one restore into staging in Phase 0.
- **Environment variables.**
  - Rename `NEXT_PUBLIC_API_SECRET` to a server-only name.
  - Add `CONTACT_RECIPIENT`.
  - Verify `NEXT_PUBLIC_URL` / `NEXT_PUBLIC_BASE_URL` per environment (the sitemap and robots use `NEXT_PUBLIC_BASE_URL`).
- **Build.** Per project notes, don't run `next build` in the sandbox (Google Fonts blocked). Builds run on Vercel or Jobayer's machine.
- **Domain migration (Phase 6, or early per D-20):**
  1. Point `www.rushdicaptures.com` at the v2 project.
  2. Keep the old deployment available for rollback.
  3. Add redirects for legacy old-site URLs if any are indexed (check Search Console if available).
  4. Update the canonical, sitemap and robots base URL.
- **Rollback.** Vercel instant rollback for code. For data, every migration script is additive and idempotent, and has a matching `mongodump`.
