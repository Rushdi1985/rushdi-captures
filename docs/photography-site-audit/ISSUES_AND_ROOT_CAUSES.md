# Issues and Root Causes

Evidence labels: **[CODE]** read in source · **[RUNTIME]** observed on `rushdi-captures-v2.vercel.app` on 2026-11-24 with read-only GETs · **[INFERENCE]** reasoned, not directly observed · **[UNVERIFIED]** not checkable (DB behind auth, Vercel env, client's exact clicks).

Severity: **S1** client-visible wrong content or data loss · **S2** broken workflow or misleading control · **S3** degraded UX or performance · **S4** hygiene.

---

## Summary

| # | Issue | Confirmed root cause? | Severity |
|---|---|---|---|
| 3 | Fake placeholder photos on v2 homepage | **Yes.** Seed mock data with picsum.photos images is in the live DB. Homepage selection is implicit ("newest galleries"), so the mock galleries win. | S1 |
| 1 | Uploaded photos "disappear" | **Several confirmed defects.** Which one the client hit is **[UNVERIFIED]**. The leading candidates are galleries defaulting to the hidden `other` category, and DropZone losing files. | S1 |
| 2 | Old photos keep showing | **Several confirmed mechanisms:** frozen `coverImage`, homepage showing only the newest galleries, an uncached-tag fetch on `/strangers`, and an admin/public hero mismatch. | S1/S2 |
| 4 | Upload form too complicated | **Yes.** The client is using the Highlights form. A simpler multi-photo uploader exists but is buried three levels deep. | S2 |
| 5 | Can't find text controls | **Mixed.** Tagline and bio controls exist. Headings and section titles are hard-coded. The biography save also deletes the About photo. | S2 |
| 6 | Contact form | **Works in code.** The recipient is an env var, and the local value is **not** `rushdi.ashique@gmail.com`. Production value **[UNVERIFIED]**. There is an abuse vector. | S2 |
| 7 | Mobile performance | **Demonstrated.** Original-size JPEGs are served on story and gallery pages (~3 MB on one story at 375 px; ~14.7 MB on one 12-photo album). | S3 |

---

## Issue 3 — Homepage shows fake placeholder photographs (dogs, train tracks, NYC skyline)

**Reported:** On the live V2 homepage, the top strip and "Selected Portfolio" show fake photos even though the client changed the hero, updated three highlights and checked galleries.

**Expected:** The homepage shows only Rushdi's own photographs, chosen through the dashboard.

### Where each homepage photo comes from [CODE]

| Homepage area | Component | Data source | Selection rule |
|---|---|---|---|
| Hero | `src/components/Home/Banner/Banner.jsx:6-13` | `Hero.photos` via `GET /api/home/hero/img` | **last** element of `photos[]` |
| **Top strip** | `src/components/Home/ImageStrip/ImageStrip.jsx:7-8` | `GET /api/gallery?page=1&size=5` | **5 newest galleries by `createdAt`** (`src/app/api/gallery/route.js:55-59`), image = `coverImage` or featured-album → featured-image chain (`route.js:97-107`) |
| **Selected Portfolio** | `src/components/Home/HomePortfolio/HomePortfolio.jsx:7-45` | `GET /api/gallery?size=60` | 4 **hard-coded** tiles (Portraits, Events, Landscape, Documentary). Each image = cover of the **newest gallery in that category**, falling back to `galleries[index]` |
| Latest Story | `src/components/Home/LatestSeries/LatestSeries.jsx` | `GET /api/home/featured-galleries` | the story with `homeFeatured: true` |
| About teaser | `src/components/Home/HomeAbout/HomeAbout.jsx` | `GET /api/about` | About photo |
| Highlights | `src/components/Home/HomeHighlights/HomeHighlights.jsx` | — | **Not rendered anywhere.** The component is imported by no file. It was removed from the homepage in commit `c215dc7`. |

There are **no hard-coded fallback images** in the strip or Selected Portfolio. Empty data renders blank placeholders, not stock photos [CODE].

### What is in the data [RUNTIME + CODE]

- `scripts/seed.js` creates 10 mock galleries, 14 albums and about 100 images. Every image URL is `https://picsum.photos/seed/<x>/<w>/<h>` (`seed.js:140`, `:165-324`). Picsum serves random Unsplash stock photos, which matches "dogs, train tracks, NYC skyline". Mock galleries are tagged with ` [MOCK]` in `description` and images with `title: "[MOCK]"`. Commit `629ebfa` (2026-06-19) is titled "add seed and seed-cleanup scripts, **run initial seed**".
- The script loads `.env` (`seed.js:28-29`) and uses `MONGODB_DB_NAME || "photographyTestDb"` (`seed.js:590`), the same default as the app (`src/libs/connectToDb.js:25`). The local `.env`'s active `MONGODB_URI` is labelled "Rushdi Live DB".
- **Observed on the live v2 homepage:**
  - Top strip images are `picsum.photos/seed/w1`, `d1`, `l9`, `l1` and `e17`, labelled "Lubaba & Richard — Wedding 2024", "Life in the Chittagong Hill Tracts", "Gatineau Hills — Autumn 2024", "Ottawa River — Four Seasons" and "Ottawa Music Festival 2024". All are seed titles.
  - Selected Portfolio images are `picsum.photos/seed/p15`, `e17`, `l9` and `d1`.
  - The hero image is a real Cloudinary upload, so the client's hero change worked.
- `/galleries` shows 8 galleries in 5 categories, **all with seed titles**. `/galleries?category=other` holds 4 **real** galleries ("Wedding-Couple-Engagements", "Life in Chittagong Hill Tracts-Bangladesh", "Mini Sessions", "landscape"). Their ObjectIds date them to 2023-11-14 → 2025-10-17, before the seed. They are hidden from the Portfolio overview (see Issue 1).

### Confirmed root cause

1. **Mock seed data (picsum.photos URLs) was written to the database that v2 reads, and was never cleaned up.** [RUNTIME + CODE]
2. **The homepage has no explicit "selected" concept.** The strip shows the 5 newest galleries and the portfolio tiles show the newest per category. The seed galleries are the newest documents, so they always win over the client's older real galleries. [CODE]
3. The client's actions could not have fixed it:
   - **Highlights are not shown on the homepage.** The dashboard still describes them as "Featured work shown on the homepage" (`src/components/Dashboard/Highlights/HighlightsManager.jsx:176`). [CODE]
   - The gallery switch "Highlight this gallery on the homepage" (`src/app/(admin)/dashboard/galleries/add/page.jsx:150-160`) sets `Gallery.featured`, which **no public query reads**. [CODE]
   - The hero is independent of both sections.

**Not the cause:**
- Frontend fallback images (there are none).
- A preview/published split (there is no draft or preview model).

### Remaining uncertainty
- Two seed galleries ("Sarah & James — Engagement Session" and "Strangers — Ottawa Street Portraits") are absent from `/galleries`, so someone deleted or changed them. Yet `/strangers` still shows the 12 seed portraits (`picsum.photos/seed/s1…s12`, alt "[MOCK]") [RUNTIME]. See Issue 2(c).
- Whether the seed's backfill step ran is unclear. Evidence suggests it did not: the real galleries are still `other` and stories show the "Story" (=`other`) label, but the seed's keyword backfill would have recategorised some of them. **[UNVERIFIED]** One possibility is that the script aborted mid-run.

### Proposed minimal correction
1. **Data (no code):**
   - Back up the DB.
   - Remove the mock data. Either run `npm run seed:clean`, which is DB-only, deletes only `[MOCK]`-tagged documents and does not touch Cloudinary, or delete the 8 mock galleries in the dashboard.
   - Run the cleanup only after confirming that `MONGODB_URI` and `MONGODB_DB_NAME` match the production deployment.
   - This is destructive and needs explicit approval.
   - Caution: deleting the mock galleries through the dashboard calls `deleteFromCloudinary()` on picsum URLs. The derived public_id is e.g. `"800"`, which is harmless unless a Cloudinary asset with that exact id exists.
2. **Data (no code):** In the dashboard, give the 4 real galleries categories and covers.
3. **Code (small):** Make the homepage selection explicit and wire it to a real control. For example, the strip and portfolio tiles use galleries with `featured: true` (the field and the toggle already exist), ordered, falling back to newest.
4. **Code (small):** Either render Highlights on the homepage again or remove or relabel the Highlights manager so the dashboard stops promising it.

**Severity:** S1. **Dependencies:** step 1 needs approval and backup. Steps 3–4 are independent.

---

## Issue 1 — "When I upload photos and click preview, the photos disappear or cannot be found anywhere"

**Expected:** Every photo uploaded is stored, appears in the dashboard and appears on the public site.

There is **no "preview" feature** in the codebase (no draft or preview model; a grep for preview/draft/publish turned up nothing relevant). "Preview" most likely means one of two things:
- the DropZone thumbnails shown before clicking **Add New**, or
- the gallery card's **View** link (`GalleryAdminCard.jsx` → `/galleries/{id}`).

### Confirmed defects that make photos "disappear" [CODE]

| # | Mechanism | Physically lost? | Evidence |
|---|---|---|---|
| a | **Galleries default to category `other`**, and the public Portfolio overview and tabs **skip `other`**. A newly created gallery is invisible unless its URL is known. | No (in DB, not discoverable) | default `category: "other"` `src/app/(admin)/dashboard/galleries/add/page.jsx:36`. `if (!cat \|\| cat === "other") return;` `src/components/Portfolio/GalleriesListing/GalleriesListing.jsx:38`. Tabs built only from non-`other` categories `:60-68`. **[RUNTIME]** 4 real galleries are hidden this way. |
| b | **DropZone forwards only the latest drop.** Previews accumulate across drops, but `onFileUpload(acceptedFiles)` passes only the new batch, so files from earlier drops are shown but never uploaded. | Yes (never uploaded) | `src/components/Shared/DropZone/DropZone.jsx:20-30`, parent `setFiles(acceptedFiles)` `src/app/(admin)/dashboard/galleries/[album]/[imageTable]/ImageTable.jsx:80-82` |
| c | **Files over 5 MB are silently rejected.** `maxSize: 5MB` with no `onDropRejected`, so no preview and no message. Full-resolution camera exports often exceed 5 MB. | Yes (never uploaded) | `DropZone.jsx:18` |
| d | **Previews are not uploads.** Nothing is sent until **Add New** is clicked. Closing the dialog discards the selection. | Yes (never uploaded) | `ImageTable.jsx:83-114`, `:186-253` |
| e | **A partial failure orphans uploads.** Files upload to Cloudinary one by one. If any fails, the function throws and the DB POST never happens, so earlier files sit in the Cloudinary Media Library but are linked nowhere. | In Cloudinary only | `src/components/Shared/ImageUpload/ImageUpload.jsx:4-23` |
| f | **New photos are never auto-featured.** An album with no featured image has a blank card, and a gallery without `coverImage` or a featured album has a blank tile. Photos exist but the entry point looks empty. | No | `POST /api/gallery/album/[id]` sets `featured` only if the box is ticked (`route.js:58-70`). Album card image = featured image (`api/gallery/album/route.js:78-89`). |
| g | **Saving the About text deletes the About photo from Cloudinary.** The form always re-sends the existing `photos` URL, and the API deletes the stored photo whenever `photos` is present, even when it is unchanged. The DB keeps pointing at the deleted asset. | **Yes (asset deleted)** | `src/components/Dashboard/About/About.jsx:30,45-56` → `src/app/api/about/route.js:26-34` |
| h | **The admin photo grid can drop or reorder photos.** It downloads every original in the browser to measure it. Images that fail get `0×0` and photos appear in load-completion order. | No | `src/components/Shared/PhotoLoader/PhotoLoader.jsx:7-55` |
| i | **A new album isn't linked from the Portfolio for up to an hour.** Album POST revalidates only `album`, while the gallery list (cached 3600 s, tag `gallery`) still has the old `albumId[]`. The gallery card can show "Coming soon" or the wrong link until the first photo upload revalidates `gallery`. | No | `src/app/api/gallery/album/route.js:33`, `src/service/storiesData.js:46-49`, `GalleriesListing.jsx:21-26` |

Image URL generation (`cloudinaryLoader.js`) and persistence (`insertMany` + `$push`) are otherwise correct. No bug was found that writes the wrong URL or detaches a saved image [CODE].

### Environment differences [UNVERIFIED]
- Server-side `baseURL` prefers `NEXT_PUBLIC_URL` (`src/constants/getCookies/index.js:17-26`). Dashboard writes go to `window.location.origin`. If a deployment's `NEXT_PUBLIC_URL` pointed at a different host or DB, pages would read different data than the dashboard writes.
- Locally `NEXT_PUBLIC_URL=http://localhost:3000`. **Check the Vercel env.**

### Most likely root cause
**[INFERENCE]** (a) and (b)/(c). The runtime proves (a) affects real galleries today. (b) and (c) match "I uploaded several photos and they're gone". Confirming which applies needs either the client's steps or read access to the DB and the Cloudinary Media Library.

### Proposed minimal correction (code)
- Small:
  - Show `other` galleries, or require a category at creation (no default).
  - DropZone accumulates files and forwards the full list. Raise or communicate the size limit, add `onDropRejected` toasts, and warn before closing with unsent files.
  - Upload in parallel with per-file results and save the successful ones.
  - Auto-feature the first image when an album has none.
  - Revalidate `gallery` on album POST.
- Small, urgent: About PUT deletes the old photo only when the new URL differs.

**Severity:** S1. **Dependencies:** none, but coordinate with Issue 4 (uploader UX).

---

## Issue 2 — "Even after uploading new photographs, the previous photos continue showing"

### Confirmed mechanisms [CODE]
- **(a) Frozen gallery covers.** `GET /api/gallery` returns the *computed* cover in `coverImage` (`route.js:97-107`). The admin edit dialog initialises its form from that value (`GalleryAdminCard.jsx:47-53`) and sends it back on save (`:63-75`), and PUT writes the body straight through (`route.js:189`). After any edit (even a category change), the cover becomes a fixed URL that no longer follows the featured image. The seed's backfill does the same in bulk (`seed.js:523-546`). If the frozen URL's photo is later deleted from its album, the cover breaks.
- **(b) Homepage shows the newest galleries, not updated ones.** New photos added to an *existing* gallery never reach the strip or Selected Portfolio, because those show the newest galleries only. See Issue 3.
- **(c) `/strangers` is cached with no invalidation path.** `getStrangersImages()` calls `fetch` with `{}` (`src/service/albumService.js:41-47`). In Next 14.2.35 that is "auto cache" (cached indefinitely, `patch-fetch.js`), it has no tag, and no route revalidates it. **[RUNTIME]** `/strangers` shows the 12 seed portraits while `/galleries` shows no Strangers category. This is consistent with one view serving stale data. **[INFERENCE]** `/strangers` is the stale one. Whether a redeploy clears it depends on Vercel's Data Cache behaviour **[UNVERIFIED]**.
- **(d) Hero preview mismatch.** The admin preview shows `photos[0]` (`src/app/(admin)/dashboard/hero/page.jsx:18-24`). The public banner shows the **last** photo (`Banner.jsx:10-13`), and new uploads are appended (`HeroCloudinary.jsx:70-75`). With more than one hero photo, the admin shows a different image than the site.
- **(e) Cache windows.**
  - Gallery, album, image and single-story fetches use `revalidate: 3600` but are invalidated by tags on mutation, which is correct.
  - Settings use `revalidate: 60`, and `PUT /api/settings` does **not** revalidate, so changes take up to 60 s.
  - `getStories()` has a tag but no TTL, which is fine because story routes revalidate `story`.
- **(f) CDN.** `deleteFromCloudinary` doesn't pass `invalidate: true` (`src/libs/deleteFromCloudinary.js:12-15`), so deleted assets can stay in the CDN cache for a while.
- **(g) Brittle public_id parsing.** It takes only the last URL segment (`deleteFromCloudinary.js:9`), so deletes silently fail for assets inside Cloudinary folders. That leaves orphans, not stale UI. Whether the upload preset uses folders is **[UNVERIFIED]**.

**Not found:** hard-coded fallback images, client-side state caches, or localStorage.

**Proposed minimal correction:**
- Small: stop echoing the computed cover; send `coverImage` only when the user explicitly picks or uploads one.
- Small: tag the strangers fetch and revalidate it on gallery, album and image mutations.
- Small: make the admin hero preview match the public rule, or let the admin choose the hero photo explicitly.
- Small: add `revalidateTag("settings")` to the settings PUT.
- Small: pass `invalidate: true` and parse the public_id correctly, including folders and version.

**Severity:** S1/S2. **Dependencies:** (b) is resolved by Issue 3 step 3.

---

## Issue 4 — Image upload form is too complicated

**Finding [CODE]:** The client is using **Highlights** ("Add Highlight": Title*, Description*, Image*, CTA Text, CTA Link, Order; `HighlightsManager.jsx:94-96,268-305`). That form is for marketing cards, and Highlights are not even shown publicly.

**A simpler uploader already exists:** Galleries → *gallery* → *album* → **Add New Photos** (`ImageTable.jsx:131-253`):
- multi-file drag-and-drop;
- Title and Description optional, no CTA;
- one optional "featured" tick, which is misleadingly labelled "Set As Home Featured Now" (`:229`) but actually sets the album cover.

**Friction that remains:**
1. Before uploading, the client must create a gallery (Title and **Description required**: `GalleryModel.js:10-14`, `add/page.jsx:47-50`) and an album (Title required).
2. The uploader is three clicks deep.
3. Issue 1 defects (b)–(e).
4. If a Title or Description is entered, it is copied onto **every** photo in the batch (`api/gallery/album/[imageTable]/route.js:65-70`).

**Proposed minimal correction:**
- Small: make the gallery description optional and auto-create a default album on gallery creation (or let a gallery hold photos directly through its single album).
- Small: add a top-level "Upload photos" action.
- Small: relabel the featured checkbox.
- Do not change Highlight required fields unless Highlights are kept.

**Severity:** S2. Required fields have not been changed (per brief).

---

## Issue 5 — Missing content-editing controls

| Text | Editable? | Where | Notes |
|---|---|---|---|
| Hero tagline | **Yes** | Dashboard → Hero Banner → "Subheading" (`HeroCloudinary.jsx:122-135`) | **[RUNTIME]** v2 shows "Spreading joy in a world full of chaos…". The requested CNT-01 tagline is not set yet. This is a dashboard-only fix. |
| Hero headline | Yes | "Headline" | rendered as two lines (`BannerContent.jsx:21-43`) |
| Hero CTA text/link | Field exists, **not rendered** | — | CTAs are hard-coded (`BannerContent.jsx:49-56`) |
| Hero eyebrow "Ottawa, Ontario" | No | hard-coded `BannerContent.jsx:31-34` | — |
| Biography | **Yes, but broken** | Dashboard → About → Text (≤1000 chars) | Saving deletes the About photo (Issue 1g). The homepage teaser shows the first 200 chars (`HomeAbout.jsx:19-21`). |
| Stats "10+ / 200+ / 12" | No | `HomeAbout.jsx:8-12` | hard-coded |
| "How it works" (About page) | No | `src/components/Home/About/AboutHero.jsx:63-73` | hard-coded |
| Section titles and eyebrows ("Selected Portfolio", "Let's Work Together", "Portfolio Collections", Strangers intro, footer tagline…) | **No** | hard-coded across `src/components/**` | genuinely missing |
| Contact phone / email / location / socials | Yes | Site Settings | Rendered in Footer, HomeContact and ContactForm. **The Settings email does not change the form recipient** (Issue 6). |
| SEO title/description, booking URL/toggle | Fields exist, **not used** by any public page | Site Settings | stored only |

**Conclusion:** Tagline, headline, bio and contact details exist but are hard to find: the tagline is labelled "Subheading". Headings, section titles and microcopy are **genuinely missing**, because they are hard-coded.

**Proposed correction:**
- Medium: extend the existing `Settings` singleton (or add a small `SiteText` singleton) with keyed strings, read through the existing `getSettings()`.
- Small: relabel "Subheading" as "Tagline".

**Severity:** S2.

---

## Issue 6 — "Schedule a Free Consultation" form

| Question | Finding |
|---|---|
| Implemented? | Yes. "Schedule a Free Consultation" CTAs link to `/contact` → `src/components/Shared/ContactForm/ContactForm.jsx` (name, email, subject, message). |
| Backend submission | `POST /api/send-mail` (`src/app/api/send-mail/route.js`). It sends through Gmail SMTP, then saves to `Contact` (`:56-64`). The admin inbox at `/dashboard/contacts` lists, marks read, deletes and offers mailto replies. |
| Validation | HTML `required` and `type=email` only. **No server-side validation, rate limiting or spam protection.** |
| Recipient | `to: process.env.NODEMAILER_EMAIL` (`:14`), which is also the `from` and auth user. **In the local `.env` this is a different Gmail account (`rushdiashique14@…`), not `rushdi.ashique@gmail.com`.** Production value **[UNVERIFIED]**. The Settings "email" field does not affect the recipient. |
| Success / error handling | Partial. The API returns non-standard `250` on success and `401` on failure (`:66-75`). `sendEmail()` swallows axios errors and returns `undefined` (`src/libs/sendEmail.js:3-20`). The form shows an error only because `res.status` then throws (`ContactForm.jsx:22-45`). The form doesn't reset on success. |
| Persistence | Only **after** a successful send. If Gmail fails, the submission is lost (`:56-64`). |
| Security | The submitter's address is CC'd (`:16`) and `name`/`message` are interpolated unescaped into HTML (`:29-35`). Anyone can use the form to send HTML email from Rushdi's Gmail to any address (spam relay / HTML injection risk). |

No test email was sent (not permitted).

**Proposed correction:**
- Small:
  - Decide whether Rushdi wants the form to send *from* a separate sending account and deliver *to* `rushdi.ashique@gmail.com`.
  - Add a `CONTACT_RECIPIENT` env (or use the Settings email) for `to`.
  - Escape HTML.
  - Drop the CC to the submitter, or send a separate fixed auto-reply.
  - Save before sending.
  - Return 200/4xx/5xx.
  - Add basic server validation and a honeypot or rate limit.
- **Config check:** confirm the Vercel `NODEMAILER_EMAIL` value and that the Gmail app password is valid.

**Severity:** S2 (delivery to the requested inbox is unconfirmed; abuse risk).

---

## Issue 7 — Mobile performance (Stories and photo-heavy pages)

### Demonstrated [RUNTIME] (emulated 375×812, no throttling, one load)
- `/stories/moments-that-speak`: **4 images, ≈2.96 MB transferred on initial load.**
  - All are original JPEGs at 2500 px width, displayed at 375 px.
  - No `width`/`height` attributes; no WebP/AVIF.
  - The hero image alone is ≈1.5 MB.
- A real 12-photo album (`/galleries/6556c473…/662f1320…`, pane ≈1024 px): **≈14.7 MB** of Cloudinary images after load.
- The same Cloudinary asset is 1.55 MB as the original vs **33 KB** at `f_auto,q_auto,w_640`.

### Cause [CODE]
- Story, gallery, strangers, portfolio-tile and album-card images are plain `<img src={originalUrl}>`: `SinglePortfolioHero.jsx:45,103,155,216,273`, `StoriesListing.jsx:55,87`, `SingleGallery.jsx:159`, `StrangersGallery.jsx:52-56`, `GalleriesListing.jsx:136,174`, `PublicAlbumList.jsx:76`.
- The comment "Cloudinary already serves optimized formats" is incorrect without URL transformations.
- Lightbox slides also use originals (`SingleGallery.jsx:222`, `SinglePortfolioHero.jsx:297`).
- Homepage components use `next/image` + the Cloudinary loader, so they are already optimised.

### Present and working
- `loading="lazy"` on most below-the-fold images.
- CSS-columns masonry (verified: computed `column-count: 3` on desktop).
- yet-another-react-lightbox (verified to open on click).

### Optimisation opportunities (not yet demonstrated as problems)
- Explicit dimensions to prevent layout shift in masonry (likely CLS; not measured).
- Unused Poppins font (6 weights, `preload: true`, `src/constants/fonts.js`).
- Admin `PhotoLoader` downloads every original.

**Proposed minimal correction:** a small shared helper `cldUrl(url, width)` that injects `f_auto,q_auto,w_…`, plus `srcset`/`sizes` on the plain `<img>` tags (or switch to `next/image`, which already uses the loader). Store or derive dimensions to reserve space. **Severity:** S3. **Complexity:** Small–Medium.

---

## 8. Other defects found (not client-reported)

| Finding | Evidence | Severity |
|---|---|---|
| `NEXT_PUBLIC_API_SECRET` naming for the Cloudinary secret (server-only today) | `src/libs/deleteFromCloudinary.js:3-7` | S4 (risk) |
| `ImageTable.image` is globally unique; re-adding the same URL throws | `src/models/Gallery/ImageTable.js:11-15` (also in AUDIT_REPORT §2) | S4 |
| Single-story API strips `createdAt`, so the story hero date never shows | `src/app/api/story/[id]/route.js:14-16` vs `SinglePortfolioHero.jsx:60-67` | S4 |
| Mongo transactions opened but unused | `src/app/api/story/[id]/route.js:29-55`, `deleteOtherImages/route.js` | S4 |
| Root layout renders the public Footer on dashboard and login pages | `src/app/layout.jsx` | S4 |
| Dead code: Services components + `serviceData.js` (`/api/services` doesn't exist), `updateSeries` → nonexistent route, `Series` model, `/api/craousal` + `GalleryHomeSection`, `/api/story/pagination`, `StoryGallery.jsx`, `HomeHighlights.jsx` (unmounted), `AboutHome`, `OtherProjects`, `HeroText`, `AddPortfolio`/`EditPortfolio`, `constants/customerReview` (Lorem, unused), `src/app/robot.js` | grep: no importers | S4 |
| Font inconsistency: CSS uses literal `"Cormorant Garamond"` / `"Open Sans"` (`globals.css:25-27`, `SingleGallery.css:250`, `StrangersGallery.css:25,54`, `AboutHero.css:178`, `auth.css`), but `next/font` self-hosts under generated family names, so these likely fall back to sans-serif. Also `Button.css:18` (`font-family: --font-garamond;`, invalid), `NotFound.css` (Space Mono, not loaded), `GalleryCardContainer.css:80` (Khand). | [CODE]; rendered font **[UNVERIFIED]** | S3 |
| Seed and app story enums diverged after `b26fbd0` (seed uses `portrait/event/nature`); any doc carrying old values would fail validation on dashboard edit (`story.save()`). Live stories show `other`, so current risk is low. | `scripts/seed.js:99-103` vs `src/models/Story/StoryModel.js:55-67` | S4 |

### AUDIT_REPORT.md (2026-06-18) cross-reference
- **Fixed since then:**
  - category system, `/galleries?category=` filtering and a dynamic portfolio;
  - explicit `coverImage`;
  - `homeFeatured` exclusivity (`api/story/route.js:16-18`);
  - httpOnly/secure cookie and auth-gated signup;
  - JSON-LD (`(root)/page.jsx:22-65`) and a dynamic sitemap;
  - story list dates;
  - on-brand public album list;
  - contacts inbox and settings.
- **Still open:**
  - 3-level Gallery→Album→Image model and inverted route param names;
  - `ImageTable.image` unique;
  - Hero CTA unused;
  - dead code;
  - unused transactions;
  - misnamed `/api/home/featured-galleries`.
