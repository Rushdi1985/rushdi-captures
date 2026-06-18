# Rushdi Captures v2 — Full Diagnostic Audit

**Date:** 2026-06-18
**Scope:** Read-only diagnostic of database models, API routes, public/admin pages, services, and routing. No code was changed.
**Method:** Every model, API route, service, public page, and the key public/admin components were read in full.

---

## EXECUTIVE SUMMARY

The site is **architecturally sound for content management but broken for content navigation**. The admin can create galleries → albums → images and stories, and the homepage surfaces them. However, the **public Portfolio page (`/galleries`) cannot actually reach any gallery** — its category tiles point at a `?category=` filter that no route reads, and the page never lists real galleries. The only working path into galleries is the homepage image strip.

The root cause of most issues is a single missing concept: **there is no `category` field in the database.** Four places in the UI link to `/galleries?category=...`, one component renders `story.category`, but no model defines it and no API filters by it. The category system is "designed but not built."

Secondary themes:
- **Confusing route naming** — the URL segment `[album]` is actually a *Gallery* id and `[imageTable]` is actually an *Album* id. The data model is Gallery → Album → Image, but the URLs and component names invert this.
- **A "featured-flag chain"** drives all thumbnails (gallery needs a featured album, which needs a featured image). One missing flag = blank card.
- **`homeFeatured` exclusivity bug** — the query meant to unfeature other stories is a no-op.
- **No JSON-LD, no dynamic sitemap entries** despite CLAUDE.md requiring both.
- **Dead code** — `Series` model, `/api/home/latest-series`, `/api/services` services all reference endpoints that don't exist.

---

## SECTION 1: COMPLETE SITE MAP

### Public URLs

| URL | File | Data source | Renders | Status |
|---|---|---|---|---|
| `/` | `src/app/(root)/page.jsx` | (composes child sections, each fetches own data) | `Banner`, `ImageStrip`, `HomePortfolio`, `LatestSeries`, `HomeAbout`, `HomeContact` | **WORKING** |
| `/galleries` | `src/app/(root)/galleries/page.jsx` | `getGalleries(1,12)` → `GET /api/gallery` | `GalleriesListing` + `HomeContact` | **PARTIAL** — renders, but category tiles go nowhere useful (see §4.1) |
| `/galleries?category=X` | same file | same | same | **BROKEN** — query param is ignored; page is identical to `/galleries` |
| `/galleries/[album]` | `src/app/(root)/galleries/[album]/page.jsx` | `getAlbum(album)` → `GET /api/gallery/album?id=` | `Album` (admin MUI component in `isAdmin={false}` mode) | **PARTIAL** — works, but off-theme (MUI light cards on a dark editorial site) |
| `/galleries/[album]/[imageTable]` | `src/app/(root)/galleries/[album]/[imageTable]/page.jsx` | `getImages(imageTable)` + `getAlbum(album)` → `GET /api/gallery/album/[imageTable]` + `GET /api/gallery/album?id=` | `SingleGallery` | **WORKING** |
| `/stories` | `src/app/(root)/stories/page.jsx` | `getStories()` → `GET /api/story` | `StoriesListing` | **WORKING** (dates never display — see §5) |
| `/stories/[slug]` | `src/app/(root)/stories/[slug]/page.jsx` | `singleStory(slug)` + `getStories()` → `GET /api/story/[id]` + `GET /api/story` | `SinglePortfolioHero` + `HomeContact` | **WORKING** |
| `/about` | `src/app/(root)/about/page.jsx` | `getAbout()` → `GET /api/about` (inside `AboutHero`); `CustomerReview` fetches reviews | `AboutHero`, `CustomerReview`, `HomeContact` | **WORKING** |
| `/contact` | `src/app/(root)/contact/page.jsx` | none (client form posts to `/api/send-mail`) | `ContactForm` | **WORKING** |
| `/login` | `src/app/login/page.jsx` | posts to `/api/auth/login` | login form | **WORKING** |

> **There is no `/portfolio` route.** CLAUDE.md Phase 2 references `/portfolio` and `/portfolio/strangers`, but the implemented route is `/galleries` (the navbar labels it "Portfolio"). The "Strangers" gallery page does not exist.

### Admin URLs (all under `(admin)/dashboard`, protected by `middleware.js`)

| URL | File | Manages | Status |
|---|---|---|---|
| `/dashboard` | `dashboard/page.jsx` | Overview (`DashboardHomePage`) | WORKING |
| `/dashboard/hero` | `dashboard/hero/page.jsx` | Hero banner photos (`HeroCloudinary`) → `PATCH /api/home/hero/img` | WORKING |
| `/dashboard/highlights` | `dashboard/highlights/page.jsx` | Home highlights (`HighlightsManager`) → `/api/home/highlights` | WORKING |
| `/dashboard/reviews` | `dashboard/reviews/page.jsx` | Testimonials (`ReviewsManager`) → `/api/home/reviews` | WORKING |
| `/dashboard/galleries` | `dashboard/galleries/page.jsx` | Gallery list, paginated | WORKING |
| `/dashboard/galleries/add` | `dashboard/galleries/add/page.jsx` | Create gallery (title, description, featured) | WORKING |
| `/dashboard/galleries/[album]` | `dashboard/galleries/[album]/page.jsx` | Albums within a gallery (`Album` admin) | WORKING |
| `/dashboard/galleries/[album]/[imageTable]` | `dashboard/galleries/[album]/[imageTable]/page.jsx` | Images within an album (`ImageTable`) | WORKING |
| `/dashboard/stories` | `dashboard/stories/page.jsx` | Story board (`StoriesBoard`) | WORKING |
| `/dashboard/stories/add` | `dashboard/stories/add/page.jsx` | Create/edit story (`?edit=slug`) | WORKING |
| `/dashboard/stories/view-all/[title]` | `dashboard/stories/view-all/[title]/page.jsx` | View a story's "other photos" (`ImageView`) | WORKING |
| `/dashboard/about` | `dashboard/about/page.jsx` | About text + photo | WORKING |

---

## SECTION 2: DATABASE SCHEMA AUDIT

### Gallery — `src/models/Gallery/GalleryModel.js`
| Field | Type | Notes |
|---|---|---|
| `title` | String, required, max 300 | used |
| `description` | String, required, max 500 | used |
| `featured` | Boolean, required, default false | **defined but never used by any public query** — gallery GET does not filter on it |
| `albumId` | [ObjectId → Album] | used (populate) |
Indexes: `createdAt:-1`, `featured:1` (the `featured` index is unused).

### Album — `src/models/Gallery/AlbumModel.js`
| Field | Type | Notes |
|---|---|---|
| `title` | String, required, max 300 | used |
| `description` | String, max 500 | used |
| `featured` | Boolean, required, default false | drives gallery thumbnail (only the featured album's featured image becomes the gallery card image) |
| `galleryId` | ObjectId → Gallery | used (back-ref) |
| `imageId` | [ObjectId → ImageTable] | used |
Indexes: `{galleryId,createdAt}`, `featured:1`.

### ImageTable (Images) — `src/models/Gallery/ImageTable.js`
| Field | Type | Notes |
|---|---|---|
| `title` | String | optional, rarely set (no UI to set per-image title on upload) |
| `description` | String | optional |
| `image` | String, **unique**, required | Cloudinary URL — the unique constraint can block re-uploading the same URL |
| `featured` | Boolean, required, default false | one-per-album; drives thumbnails |
| `albumId` | [ObjectId → Album] | stored as an **array** even though each image belongs to one album |
Index: `{albumId,featured:-1,createdAt:-1}`.

### Stories — `src/models/Story/StoryModel.js`
| Field | Type | Notes |
|---|---|---|
| `title` | String, unique, required, max 50 | used |
| `slug` | String, unique | auto from `pre('save')` slugify; **no index declared** (unique implies one, but not the compound query patterns) |
| `description1` | String, required, 50–500 | used (hero/opening) |
| `description2` | String | used |
| `description3` | String | used |
| `location` | String, required, max 100 | used |
| `featured1/2/3` | String, required | hero / full image / masonry first |
| `otherPhotos` | [String] | masonry |
| `homeFeatured` | Boolean, required, default false | **exclusivity is broken — see §3** |
Index: `createdAt:-1`.
**Missing but referenced by the frontend:** `category` (rendered in `SinglePortfolioHero` line 79–80, never exists), and any `publishedAt`/draft flag.

### Hero — `src/models/Home/HeroModel.js`
`title` (uses `max` not `maxLength` — `max` is a number validator, so it's a no-op on strings), `subtitle`, `ctaText`, `ctaLink`, `photos:[String]`. The public Banner uses only `photos`, `title`, `subtitle` — `ctaText`/`ctaLink` are stored but **never rendered**.

### About — `src/models/About/AboutModel.js`
`text` (required, max 1000), `photos` (single String, required), `color` (unused on public site).

### Highlight — `src/models/Home/HighlightModel.js`
`title`, `description`, `image`, `ctaText`, `ctaLink`, `order`. Fully used by `HighlightsManager` / `/api/home/highlights`. (Note: no public homepage section currently renders highlights — see §5.)

### Review — `src/models/Home/ReviewModel.js`
`title`, `text`, `order`. Used by `/api/home/reviews` and `CustomerReview`.

### Series — `src/models/Home/LatestSeriesModel.js`
`title`, `text`, `photos:[String]`, `otherPhotos:[String]`. **Orphaned model.** No route reads/writes it. `updateSeries()` posts to `/api/home/latest-series`, which does not exist. The public "Latest Series" section actually uses a featured *Story*, not this model.

### User — `src/models/User.js`
`username`, `email` (unique), `password`, `isAdmin`. Used by auth.

### Schema Problems Summary
1. **No `category` field anywhere** — the single biggest gap. Four UI link sets + one story badge depend on it. (§4.1, §5)
2. **`Gallery.featured` is dead** — defined + indexed but no query filters on it.
3. **`Hero.ctaText`/`ctaLink` are dead** — stored, never rendered.
4. **`About.color`** — stored, never used publicly.
5. **`Series` model + `/api/home/latest-series`** — fully orphaned.
6. **`ImageTable.albumId` is an array** but each image has exactly one album — modelling smell; the populate/`$pull` logic treats it inconsistently.
7. **`ImageTable.image` unique** — prevents legitimately reusing a Cloudinary asset across albums and can throw on edge cases.
8. **No slug index strategy on Stories** beyond the implicit unique; queries by `slug` are fine but `exceptSlug` scans.
9. **Inconsistent image-field naming across entities:** galleries/albums expose `image` (computed), stories use `featured1/2/3` + `otherPhotos`, hero uses `photos[]`, about uses `photos` (single string). Frontend components carry fallback chains (`item.image || item.featured1 || ...`) to paper over this.

---

## SECTION 3: API ROUTE AUDIT

| Route | Methods | Reads/Writes | Returns | Auth | Issues |
|---|---|---|---|---|---|
| `/api/gallery` | GET, POST, PUT, DELETE | Gallery (+cascade Album/ImageTable on delete) | GET → `{_id,title,description,image}` per gallery (image = first featured album's first featured image) | POST/PUT/DELETE yes; GET no | GET drops `featured`, `createdAt`, `albumId` — front end can't filter or sort by them. **No `category` support.** Default page size = all galleries. |
| `/api/gallery/album` | GET, POST, PUT, DELETE | Album | GET → `{_id,title,description,featured,image}` + `galleryTitle` | mutations yes | GET ungated. Thumbnail depends on featured-image chain. |
| `/api/gallery/album/[imageTable]` | GET, POST, PUT, DELETE | ImageTable for an album | GET → full image docs (minus `__v/createdAt/updatedAt`) | mutations yes | `[imageTable]` param is an **Album id**, not an ImageTable id — confusing. PUT/DELETE key images by **URL** (`?id=<imageUrl>`), not `_id`. |
| `/api/story` | GET, POST | Stories | GET → stories (minus `__v/createdAt/updatedAt`), `count`; supports `page/size/limit/exceptSlug` | POST yes | **`homeFeatured` exclusivity broken** (POST line 16–18): `Stories.updateMany({ homeFeatured: false })` passes the object as a *filter* with no update operator — it does **not** clear other featured stories. `createdAt` stripped from list → public dates never render. |
| `/api/story/[id]` | GET, PUT, DELETE | Stories by **slug** (GET) / by `_id` (PUT/DELETE) | single story | PUT/DELETE yes | Same `homeFeatured` bug in PUT. `mongoose.startSession()`/transaction is opened but no query is passed `{ session }`, so it wraps nothing. `story.slug = body.title` is redundant (pre-save hook re-slugifies). |
| `/api/story/pagination` | GET | Stories | `{count,data}` | no | Duplicate of `/api/story` GET. Imports the model as `Portfolio`. Likely dead/legacy. |
| `/api/story/deleteOtherImages` | DELETE | pulls one URL from `otherPhotos` | updated story | yes | Fine. |
| `/api/home/featured-galleries` | GET | `Stories.findOne({homeFeatured:true})` | single story | no | **Misnamed** — returns a Story, not a gallery. Relies on the broken `homeFeatured` exclusivity, so it may return an arbitrary story if multiple are flagged. |
| `/api/home/hero/img` | GET, PATCH | Hero (single doc) | `{image}` | PATCH yes | Fine; `force-dynamic`. |
| `/api/home/highlights` | GET, POST, PUT, DELETE | Highlight | list | mutations yes | Fine. |
| `/api/home/reviews` | GET, POST, PUT, DELETE | Review | list | mutations yes | Fine. |
| `/api/about` | GET, PUT | About (single doc) | single | PUT yes | `connectToDb()` called at module top-level (not awaited per request); GET un-auth (fine). |
| `/api/craousal` | GET | ImageTable `{featured:true}` | `{image}` list | no | Returns featured images across **all** albums. Only consumed by `GalleryHomeSection.jsx`, which is **not** mounted on any current page → effectively dead. Note misspelling "craousal". |
| `/api/send-mail` | POST | none | success | no (public) | **Email routing already fixed** (`to: NODEMAILER_EMAIL`, `replyTo`, `cc`) and phone updated to +1 613 220 1165. Returns non-standard status `250`; the client checks `res.status === 250`. No spam/rate limiting; submissions are **not persisted** to any DB. |
| `/api/auth/login` | POST | User | sets `token` cookie | n/a | Cookie set **without `httpOnly`/`secure`** (commented out) and uses an invalid `duration` option (should be `maxAge`) → readable by JS, XSS-exposed. |
| `/api/auth/me`, `/logout`, `/signup` | GET/POST | User | — | varies | `signup` exists (account creation should be locked down in prod). |

---

## SECTION 4: ROUTING & LINKING AUDIT

### 4.1 Portfolio category tiles on `/galleries`
- **Current links:** `GalleriesListing.jsx` hardcodes 4 tiles → `/galleries?category=portraits|events|landscape|documentary`.
- **Does the URL exist?** The path `/galleries` exists, but **no code reads `searchParams.category`** (confirmed: zero matches). The page renders the same 4 tiles regardless of query. So clicking a category **reloads the identical page**.
- **Correct behavior:** there is currently *no* public route that lists the real galleries belonging to a category. The tiles are decorative.
- **Data needed:** a `category` field on `Gallery`, plus either (a) `/galleries` reading `?category=` and listing matching galleries, or (b) dedicated `/portfolio/[category]` routes.

### 4.2 Gallery cards (drilling into a gallery)
- The redesigned `/galleries` page **does not render gallery cards at all** — only category tiles. The real galleries from `getGalleries()` are used *only as background images* for the tiles (`items[i].image`); their `_id`/`title` are discarded.
- The **only working entry point** into a gallery is the homepage `ImageStrip` (`/galleries/${item._id}` → albums list). That href is correct: `[album]` = gallery id.
- Inside `/galleries/[album]` (`Album` component), each album card links `/galleries/${galleryId}/${album._id}` → correct (`[imageTable]` = album id).
- **Net result:** a visitor who lands directly on `/galleries` (e.g. from the navbar "Portfolio" link) **cannot reach any gallery.**

### 4.3 Story cards on `/stories`
- `StoriesListing` links `/stories/${item.slug}`. ✅
- `slug` is generated on save and **is** returned by `getStories()` (only `__v/createdAt/updatedAt` are stripped). ✅
- `/stories/[slug]` resolves via `singleStory(slug)` → `GET /api/story/[id]` which queries `{slug}`. ✅
- **Caveat:** card dates never show — `getStories()` strips `createdAt`, and `StoriesListing.fmtDate(item.createdAt)` returns `null` (the code comments acknowledge this).

### 4.4 "Next Story" teaser
- `/stories/[slug]/page.jsx` fetches all stories, finds `currentIndex` by slug, takes `storiesList[currentIndex+1]` (wrapping to `[0]`), and nulls it if it equals the current slug. ✅ Logic is correct and guards the single-story case.
- Minor: ordering is by `createdAt desc`, so "next" means "next-older" — acceptable.

### 4.5 Gallery prev/next navigation
- `SingleGallery` receives `prevGallery`/`nextGallery` computed in the page from the **album siblings** (`getAlbum(album)` returns all albums in the gallery). Index found by `_id`. ✅
- Links built as `/galleries/${albumParam}/${sibling._id}` where `albumParam` = gallery id. ✅ Correct.

### 4.6 Navbar links
| Link | Destination exists? |
|---|---|
| `/` Home | ✅ |
| `/galleries` Portfolio | ✅ (but dead-ends — §4.1/§4.2) |
| `/stories` Stories | ✅ |
| `/about` About | ✅ |
| `/contact` Contact | ✅ |
| `/contact` "Book a Session" | ✅ (points to contact; no `/book` route, consistent with Phase 5 not started) |

Footer adds `/galleries?category=...` links — same dead-query problem as §4.1.

---

## SECTION 5: DATA FLOW GAPS

**Homepage `ImageStrip`** → `getGalleries(1,5)` → `/api/gallery` → returns `{_id,title,image}`. `image` is non-empty **only if** the gallery has a featured album that has a featured image. Galleries without the full featured chain show a blank placeholder. ✅ links work.

**Homepage `HomePortfolio`** → `getGalleries(1,4)` → maps the 4 returned gallery images onto 4 **hardcoded** category cards → links `/galleries?category=...` → **dead** (§4.1). Card images and labels are unrelated (a "Portraits" card may show a Nature gallery's image).

**`/galleries` `GalleriesListing`** → `getGalleries(1,12)` → uses only `items[i].image` as tile backdrops → category links **dead**. **The data flow to actually display galleries is absent.**

**`/galleries/[album]` `Album` (public)** → `getAlbum(album)` → `{_id,title,description,featured,image}` per album + `galleryTitle`. Renders MUI `PortfolioCard` with `href=/galleries/${galleryId}/${album._id}`. ✅ works but visually off-brand.

**`/stories` `StoriesListing`** → `getStories()` → image via `item.image || item.featured1` (`featured1` present ✅). Dates broken (createdAt stripped). Description via `item.description1`. ✅

**`/stories/[slug]` `SinglePortfolioHero`** → `singleStory(slug)`. Renders `data.category` badge (line 79) — **`category` never exists on Story**, so the badge silently never shows. `nextStory.image` referenced (line 179) — stories have no `image`, falls back to `featured1` ✅.

**`LatestSeries` (homepage)** → `getFeaturedPortfolio()` → `/api/home/featured-galleries` → `Stories.findOne({homeFeatured:true})`. If the `homeFeatured` exclusivity bug has left multiple stories flagged, Mongo returns an arbitrary one. If none flagged, section renders `null`.

**Highlights:** `/api/home/highlights` + admin manager exist and work, but **no public page renders highlights** — the homepage composes `Banner, ImageStrip, HomePortfolio, LatestSeries, HomeAbout, HomeContact` with no Highlights section. Admin-managed content with no public surface.

**Carousel:** `getCarouselImages()`/`/api/craousal` feed `GalleryHomeSection.jsx`, which is not imported by any live page → dead path.

---

## SECTION 6: ADMIN CMS AUDIT

**Rushdi can currently:**
- **Hero:** upload/replace banner photos (`HeroCloudinary`). The schema also has `title/subtitle/ctaText/ctaLink` but only photos are exposed/used.
- **Highlights:** full CRUD (title, description, image, ctaText, ctaLink, order). *(No public surface.)*
- **Testimonials/Reviews:** full CRUD (title, text, order).
- **Galleries:** create (title, description, featured), list, delete, edit.
- **Albums (within a gallery):** create (title, description, featured), edit, delete.
- **Images (within an album):** upload many, mark one featured, delete.
- **Stories:** create/edit (title, location, description1–3, featured1–3, otherPhotos, homeFeatured), delete.
- **About:** edit text + photo.

**Gaps between admin and public needs:**
1. **No category assignment** for galleries or stories — the public category system has no data to filter on.
2. **No explicit cover-image picker** for galleries — the cover is implicitly "the featured image of the featured album," a fragile 3-level flag chain that's easy to get wrong (forget to feature an album → blank gallery card).
3. **No reordering** of galleries or stories (only Highlights/Reviews have an `order` field). Public lists are stuck on `createdAt desc`.
4. **No draft/published state** — everything is live the moment it's created.
5. **`homeFeatured` is not reliably exclusive** (bug) — admin may believe one story is featured while several are.
6. **Hero CTA fields** exist in admin schema but aren't surfaced or rendered.
7. **Contact submissions** are emailed only, never stored — no admin inbox (Phase 4 item).
8. **No per-image titles/captions** captured at upload, so lightbox alt text is mostly empty.
9. **No SEO/settings management** (Phase 4 item) — contact details, socials, OG defaults are hardcoded across components (`Footer`, `ContactForm`, `HomeContact`).

---

## SECTION 7: INDUSTRY BEST-PRACTICE RECOMMENDATION

### A. Content hierarchy
The cleanest model for a photographer CMS:

```
Category (Portraits, Events, Nature, Documentary, Strangers)
  └── Gallery (a shoot / collection)        ← has slug, cover, category, order, status
        └── Photo                            ← belongs to ONE gallery; sort + caption
Story (photo essay)                          ← standalone, has slug, category, cover, status
Featured/Homepage selections                 ← flags or a small "homepage settings" doc
```

Recommendation: **collapse Gallery→Album→Image (3 levels) to Gallery→Photo (2 levels).** The current Album layer adds a level of nesting that confuses both the URL scheme and the admin, with no clear user benefit. "Category" replaces the role the top-level Gallery currently plays in the UI. If the Album grouping is genuinely needed, keep it but rename routes to match reality.

Stories should remain **separate** from galleries (different layout/intent), but share `category`, `slug`, `cover`, and `status` conventions.

### B. Recommended schema changes

**Gallery (before → after)**
```diff
  title, description, featured(bool, unused), albumId[]
+ slug            (String, unique, indexed)
+ category        (String enum: portraits|events|nature|documentary|strangers|other, indexed)
+ coverImage      (String — explicit Cloudinary URL, removes the featured-chain fragility)
+ order           (Number, default 0)
+ status          (String enum: draft|published, default published, indexed)
+ seo             ({ title, description, ogImage })
- featured        (replace with explicit homepage selection or status)
```

**Photo (replacing ImageTable; flatten Album)**
```diff
  title, description, image(unique), featured, albumId[]
+ galleryId       (single ObjectId, indexed)   ← not an array
+ order           (Number)
+ caption/alt     (String)
- albumId[]       (drop the array; one photo → one gallery)
- image unique    (drop global uniqueness; uniqueness per gallery at most)
```

**Story (before → after)**
```diff
  title, slug, description1-3, location, featured1-3, otherPhotos[], homeFeatured
+ category        (String enum, indexed)   ← already rendered by the UI, just add it
+ status          (draft|published)
+ seo             ({ title, description, ogImage })
~ slug            add explicit index
```
Fix `homeFeatured` to be truly exclusive (see §8).

**Hero:** either render `ctaText`/`ctaLink` or remove them.
**Drop** the orphaned `Series` model and `/api/home/latest-series`.

### C. Recommended URL structure
Current: `/galleries/[galleryId]/[albumId]` with inverted naming.

Recommended (SEO-friendly, human-readable, slug-based):
```
/portfolio                          → category landing (real categories from DB)
/portfolio/[category]               → galleries in a category
/portfolio/[category]/[gallerySlug] → photos in a gallery (lightbox)
/stories                            → stories list
/stories/[slug]                     → story
```
Slugs over ObjectIds everywhere (better SEO + shareable). Keep `/galleries` as a 301 alias to `/portfolio` so existing links/sitemap don't break. If the 3-level Album model is retained, the URL becomes `/portfolio/[category]/[gallerySlug]/[albumSlug]` — but flattening is preferred.

### D. API changes
1. `GET /api/gallery?category=&status=published&page=&size=` — actually filter by category/status; **return `slug`, `category`, `coverImage`, `order`** (not just a computed `image`).
2. New `GET /api/gallery/[slug]` — fetch one gallery + its photos by slug.
3. `GET /api/story?category=&status=` — add category/status filtering; **stop stripping `createdAt`** so public dates work.
4. Fix `homeFeatured` exclusivity in `POST`/`PUT /api/story`.
5. Rename `/api/home/featured-galleries` → `/api/home/featured-story` (it returns a story).
6. New `POST /api/contact` + `ContactModel` to persist submissions (Phase 4).
7. New `/api/settings` (singleton) for contact/social/SEO defaults (Phase 4).
8. Delete dead routes: `/api/story/pagination`, `/api/craousal` (or repurpose), and the `latest-series` service.

### E. Admin changes
1. **Category dropdown** on gallery and story create/edit forms.
2. **Explicit cover-image picker** for galleries (replace the featured-chain).
3. **Drag-to-reorder** (write `order`) for galleries, photos, and stories.
4. **Draft/Publish toggle** per gallery/story.
5. **Per-photo caption** field at upload.
6. **Contacts inbox** page (`/dashboard/contacts`).
7. **Settings page** (`/dashboard/settings`) for contact/social/SEO.
8. Add the new sections to `src/constants/index.js` `drawerData[]`.

### F. Migration plan (no data loss, no live downtime)
1. **Add fields additively** — add `category`, `slug`, `coverImage`, `order`, `status` to schemas with safe defaults (`status: 'published'`, `order: 0`). Existing docs keep working.
2. **Backfill script** — generate slugs from titles for galleries; set every existing gallery/story `category` to `'other'` (or hand-map); compute `coverImage` from the current featured-chain so thumbnails don't regress.
3. **Ship category-aware APIs** while keeping the old computed `image` field in responses (backward compatible).
4. **Build `/portfolio` routes** alongside the existing `/galleries` routes; have `/galleries` 301 → `/portfolio`.
5. **Update UI links** (HomePortfolio, GalleriesListing, Footer) from `?category=` to real category routes.
6. **Admin: add category/cover/order/status controls.** Rushdi assigns real categories and covers.
7. **Optional flatten** — if dropping the Album layer: migrate each Album's photos to carry `galleryId`, fold single-album galleries up, then retire `AlbumModel`. Do this last, behind a verified backup.
8. **Fix `homeFeatured`**, add `ContactModel`, add settings — independent, can land any time.
9. Update `sitemap.js` to enumerate gallery + story slugs; add JSON-LD; remove dead code.

---

## SECTION 8: PRIORITY BUG LIST

### P1 — Core navigation broken
1. **Portfolio page cannot reach any gallery.** `/galleries` renders only 4 hardcoded category tiles linking to `/galleries?category=...`, which no route reads; real galleries are never listed.
   - *Root cause:* no `category` field + page ignores `searchParams`; `GalleriesListing` discards gallery `_id`/`title`.
   - *Files:* `GalleriesListing.jsx`, `galleries/page.jsx`, `GalleryModel.js`, `/api/gallery` GET.
   - *Effort:* **Large** (needs schema + API + UI + admin).

2. **Category system is non-functional everywhere.** Same root cause; also affects `HomePortfolio`, `Footer`, and the story `category` badge.
   - *Files:* `HomePortfolio.jsx`, `Footer.jsx`, `SinglePortfolioHero.jsx`, models, APIs.
   - *Effort:* **Large** (shares work with #1).

### P2 — Major feature broken / misleading
3. **`homeFeatured` is not exclusive.** `Stories.updateMany({ homeFeatured: false })` is a filter with no update operator → does not clear other featured stories. Multiple stories can be "featured"; `/api/home/featured-galleries` then returns an arbitrary one.
   - *Fix:* `updateMany({}, { $set: { homeFeatured: false } })` before setting the new one.
   - *Files:* `/api/story/route.js` (POST), `/api/story/[id]/route.js` (PUT).
   - *Effort:* **Small.**

4. **Gallery thumbnails depend on a fragile 3-flag chain.** A gallery shows an image only if it has a featured album whose featured image is set; otherwise blank. Easy for the admin to miss.
   - *Fix:* explicit `coverImage` on Gallery.
   - *Files:* `GalleryModel.js`, `/api/gallery`, gallery admin, `AlbumAdminCard`/`ImageTable`.
   - *Effort:* **Medium.**

5. **Public `/galleries/[album]` is off-brand.** Renders the admin MUI `Album` component (light cards) inside the dark editorial site.
   - *Fix:* dedicated public gallery-list component matching the design system.
   - *Files:* `galleries/[album]/page.jsx`, new component.
   - *Effort:* **Medium.**

6. **Story `category` badge never renders.** `SinglePortfolioHero` reads `data.category` which the model lacks.
   - *Fix:* add `category` to Story + admin form.
   - *Effort:* **Small** (once schema exists).

7. **No JSON-LD; sitemap is static.** CLAUDE.md requires `Photographer`/`LocalBusiness` JSON-LD on the homepage and a generated sitemap. Only a 5-route static `sitemap.js` exists; no JSON-LD anywhere; no per-page OG images.
   - *Files:* `app/layout.jsx` (or homepage), `sitemap.js`.
   - *Effort:* **Medium.**

8. **Auth cookie not `httpOnly`/`secure`; invalid `duration` option.** Token readable by JS (XSS risk); `duration` is ignored (should be `maxAge`). `signup` route is open.
   - *Files:* `/api/auth/login/route.js`, `/api/auth/signup/route.js`.
   - *Effort:* **Small.**

### P3 — Minor / cosmetic / cleanup
9. **Story list dates never display** — `getStories()` strips `createdAt`; `StoriesListing` always gets `null`. *Fix:* stop stripping `createdAt` or add a `publishedAt`. **Small.**
10. **Admin-managed Highlights have no public surface** — `/api/home/highlights` + manager exist but nothing renders them. Decide: render or remove. **Small–Medium.**
11. **Dead code:** `Series` model, `/api/home/latest-series` + `updateSeries()`, `/api/services` + `getServiceData`/`getSingleServiceData`, `/api/story/pagination`, `/api/craousal` + `getCarouselImages` + `GalleryHomeSection.jsx`. **Small.**
12. **Hero `ctaText`/`ctaLink` and `About.color` stored but unused.** Render or remove. **Small.**
13. **Confusing route param names** — `[album]` = gallery id, `[imageTable]` = album id. Rename during the `/portfolio` migration. **Medium.**
14. **`/api/story/[id]` opens a transaction that wraps nothing** (no `{session}` passed) and redundantly sets `story.slug = body.title`. **Small.**
15. **No contact-submission persistence / rate limiting** on `/api/send-mail`. **Medium** (Phase 4).
16. **`ImageTable.image` global-unique** can block legitimate reuse and throw on re-add. **Small.**

---

## TERMINAL SUMMARY

- **Broken/dead-end public routes:** **2 functionally broken** (`/galleries` portfolio page dead-ends; `?category=` filtering inert) + 1 off-brand (`/galleries/[album]`). The category-link behavior breaks links in 3 components (HomePortfolio, GalleriesListing, Footer).
- **Schema gaps:** **~9** (missing `category` [×2: Gallery+Story], dead `Gallery.featured`, dead Hero CTA fields, dead `About.color`, orphaned `Series`, `ImageTable.albumId` array, `image` over-unique, no order/slug/status/cover strategy).
- **Top 3 most critical fixes:**
  1. **Build the category system** (add `Gallery.category` + `Story.category`, make `/api/gallery` filter, and make `/galleries` list real galleries) — unblocks the entire Portfolio.
  2. **Fix `homeFeatured` exclusivity** (one-line query fix) — makes the homepage "Latest Story" deterministic.
  3. **Add explicit gallery `coverImage`** — removes the fragile featured-flag chain so thumbnails are reliable.
- **Estimated total effort to fix everything:** ~**5–8 focused dev-days.** Category system + new `/portfolio` routes + public gallery list ≈ 3–4 days (the bulk). `homeFeatured`, cover image, auth-cookie, dead-code removal, SEO/JSON-LD ≈ 1.5–2 days. Phase-4 items (contacts DB, settings, analytics) are additional and out of this audit's critical path.

*No code was modified. This report is diagnostic only.*
