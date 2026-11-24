# Project Overview — Rushdi Captures v2

> Audit date: 2026-11-24 · Repo state: `main` @ `2a11f77` (2026-06-19), in sync with `origin/main`; only untracked item was `.claude/`.
> Method: read-only source inspection, git history, inspection of the installed `node_modules/next` (14.2.35), and read-only GET requests against the public v2 deployment (`https://rushdi-captures-v2.vercel.app`) and the production domain (`https://www.rushdicaptures.com`). No code, data, configuration or deployment was changed. No emails were sent and nothing was uploaded.
>
> Evidence labels used throughout the audit:
> **[CODE]** = read in source · **[RUNTIME]** = observed on the live v2 site during this audit · **[INFERENCE]** = reasoned from code + runtime, not directly observed · **[UNVERIFIED]** = could not be checked (e.g. Vercel env vars, database contents behind auth).

---

## 1. What the system is

A **single Next.js 14 App Router monolith** that holds both the public portfolio and the admin dashboard, with route handlers under `src/app/api/` acting as the backend. There is no separate backend service.

| Layer | Technology (verified in `package.json`) |
|---|---|
| Framework | `next ^14.2.35` (installed 14.2.35), React 18 |
| Database | MongoDB via `mongoose ^7.8.9` (no SQL / no ORM besides Mongoose) |
| Images | Cloudinary. Browser uploads directly via an **unsigned upload preset** (`src/components/Shared/ImageUpload/ImageUpload.jsx`). Server deletes via the Admin API (`src/libs/deleteFromCloudinary.js`). |
| Admin UI | MUI v5 + Emotion (`src/libs/ThemeRegistry/*`) |
| Public UI | Plain CSS files per component (co-located `.css`, **not** CSS Modules despite CLAUDE.md wording), `framer-motion ^12.40.0`, `yet-another-react-lightbox ^3.32.0`, `react-photo-album ^3.6.0` (admin only), `swiper` (only in unused components) |
| Auth | Custom JWT (HS256, `jose`) in an `httpOnly` cookie `token`, 7-day expiry (`src/app/api/auth/login/route.js:38-56`). `src/middleware.js` protects `/dashboard/:path*`. API mutations check the cookie via `src/libs/authUser.js`. |
| Email | `nodemailer` via Gmail SMTP (`src/app/api/send-mail/route.js`) |
| Fonts | `next/font/google`: Cormorant Garamond, Open Sans, **Poppins (loaded, unused)** (`src/constants/fonts.js`) |
| Hosting | Vercel (per project memory and `.env` URLs). No `vercel.json`. **[UNVERIFIED]**: Vercel environment variables and which commit is deployed. |
| Tests | **None.** No test runner, no test files, no CI config. `npm run lint` (`next lint`) is the only check script. |

Scripts (`package.json`): `dev`, `build`, `start`, `lint`, `seed` (`scripts/seed.js`), `seed:clean` (`scripts/seed-cleanup.js`), `create-users` (`scripts/create-users.js`).

## 2. Repository structure

```
src/
├── app/
│   ├── (root)/                 public pages: /, /galleries, /galleries/[album], /galleries/[album]/[imageTable],
│   │                           /stories, /stories/[slug], /strangers, /about, /contact
│   ├── (admin)/dashboard/      admin: overview, hero, highlights, about, galleries(+add, [album], [imageTable]),
│   │                           stories(+add, view-all/[title]), contacts, reviews, settings
│   ├── api/                    route handlers (see §5)
│   ├── login/ forgot-password/ reset-password/
│   ├── layout.jsx              root layout: Open Sans + Footer + Toaster (Footer renders on admin pages too)
│   ├── sitemap.js robots.js    (+ a stray, unused robot.js)
├── components/                 Home/, Portfolio/, Dashboard/, Shared/, NavigationBar/, Footer/, (dead: Services/, Gallery/)
├── models/                     Mongoose schemas (see §4)
├── service/                    server-side data fetchers (fetchWithFallback + Next data cache options)
├── libs/                       connectToDb, authUser, cloudinaryLoader, deleteFromCloudinary, …
├── constants/index.js          admin sidebar (drawerData)
└── middleware.js
scripts/                        seed.js, seed-cleanup.js, create-users.js
```

Existing project documentation (read and cross-referenced):
- `CLAUDE.md`: original build brief. **Partly outdated.** It describes a dark `#111010` palette, but the implemented site uses the light "Option A" warm-stone palette (`src/app/globals.css:13-23`). It lists the email-routing bug as open, but that bug is already fixed. Its Phase 3 category enum also differs from the implemented one (see `CLIENT_REQUIREMENTS_MATRIX.md`).
- `AUDIT_REPORT.md` (2026-06-18): an earlier diagnostic. **Most of its P1/P2 findings were fixed the next day:** the category system, `homeFeatured` exclusivity, cookie security, JSON-LD, the dynamic sitemap and story dates in lists. Items still open are cross-referenced in `ISSUES_AND_ROOT_CAUSES.md` §8.
- `RESPONSIVE_CHECKLIST.md`: a self-reported responsive pass. `npm run build` was "intentionally not run". Not independently verified here.

## 3. Rendering & routing architecture

- **Public pages are async Server Components.** Each page exports `dynamic = "force-dynamic"`. Data comes from `src/service/*` functions, which call this app's own API over HTTP (`fetch(${baseURL}/api/...)`) rather than querying Mongo directly.
- **`baseURL`** (`src/constants/getCookies/index.js:12-39`) resolves on the server from `NEXT_PUBLIC_URL` → `NEXT_PUBLIC_SITE_URL` → `NEXT_PUBLIC_BASE_URL` → `VERCEL_URL` → localhost. In the local `.env`, `NEXT_PUBLIC_URL=http://localhost:3000` and `NEXT_PUBLIC_BASE_URL=https://rushdi-captures-v2.vercel.app`. What Vercel sets is **[UNVERIFIED]**. If a deployment had a `NEXT_PUBLIC_URL` that points at a *different* deployment, its pages would read another deployment's API. Worth checking (see Issues doc §1).
- **Data cache (important):** in the installed Next 14.2.35, `force-dynamic` does **not** turn off the fetch Data Cache. It only sets `forceDynamic` (`node_modules/next/dist/server/app-render/create-component-tree.js:108-110`), and fetches with `next.revalidate` or no cache option are still cached (`node_modules/next/dist/server/lib/patch-fetch.js` ~L300-367). Freshness therefore depends on each fetch's `revalidate` and on mutation routes calling `revalidateTag(...)`. See `CMS_AND_IMAGE_FLOW.md` §6 for the full table.
- **Images:** `next.config.js` sets a custom loader (`src/libs/cloudinaryLoader.js`). It rewrites Cloudinary URLs to `f_auto,q_auto,w_<width>` and passes non-Cloudinary URLs (e.g. picsum.photos) through untouched. **Only `next/image` uses it.** Most portfolio and story pages use plain `<img>` with the original upload URL.

### Public routes

| URL | File | Main component(s) | Data |
|---|---|---|---|
| `/` | `src/app/(root)/page.jsx` | Banner, ImageStrip, HomePortfolio ("Selected Portfolio"), LatestSeries ("Latest Story"), HomeAbout, HomeContact + JSON-LD | Hero, Galleries, featured Story, About, Settings |
| `/galleries` | `src/app/(root)/galleries/page.jsx` | GalleriesListing (category tiles/tabs; filtered grid with `?category=`) | Galleries |
| `/galleries/[galleryId]` | `…/galleries/[album]/page.jsx` | PublicAlbumList | Albums of gallery |
| `/galleries/[galleryId]/[albumId]` | `…/galleries/[album]/[imageTable]/page.jsx` | SingleGallery (CSS-columns masonry + lightbox) | Images of album |
| `/strangers` | `src/app/(root)/strangers/page.jsx` | StrangersGallery | All images in `category: "strangers"` galleries |
| `/stories` | `src/app/(root)/stories/page.jsx` | StoriesListing | Stories |
| `/stories/[slug]` | `…/stories/[slug]/page.jsx` | SinglePortfolioHero (fixed editorial template) | Story + list |
| `/about` | `src/app/(root)/about/page.jsx` | AboutHero (+AboutBio, hard-coded "How it works"), CustomerReview | About, Reviews |
| `/contact` | `src/app/(root)/contact/page.jsx` | ContactForm | Settings |
| `/login`, `/forgot-password`, `/reset-password` | `src/app/…` | auth forms | User |

Navigation (`src/components/NavigationBar/Navbar.jsx:10-17`): Home · Portfolio (`/galleries`) · Strangers · Stories · About · Contact, plus a "Book a Session" button that goes to `/contact`. There are no dropdowns.

### Admin routes (`/dashboard/*`, sidebar from `src/constants/index.js`)

Overview (stats + onboarding checklist) · Hero Banner · Highlights · About · Galleries (→ gallery → albums → photos) · Stories (board, add/edit, "other photos" view) · Contacts (inbox) · Testimonials · Site Settings.

## 4. Database overview (Mongoose models in `src/models/`)

```mermaid
erDiagram
  Gallery ||--o{ Album : "albumId[] / galleryId"
  Album ||--o{ ImageTable : "imageId[] / albumId[]"
  Gallery {
    string title "required, max 300"
    string description "REQUIRED, max 500"
    bool featured "not used by any public query"
    string category "enum portraits|events|landscape|documentary|wedding|strangers|other, default other"
    string coverImage "explicit cover, overrides featured chain"
  }
  Album {
    string title "required"
    string description
    bool featured "one per gallery -> gallery cover fallback"
  }
  ImageTable {
    string image "Cloudinary URL, UNIQUE"
    string title
    string description
    bool featured "one per album -> album cover"
  }
  Stories {
    string title "unique, max 50"
    string slug "auto from title"
    string description1 "required 50-500"
    string description2
    string description3
    string location "required"
    string featured1_2_3 "3 REQUIRED images"
    string otherPhotos "array"
    bool homeFeatured "exclusive, drives Latest Story"
    string category "same enum as Gallery"
  }
```

Singletons and standalone collections: `Hero` (title, subtitle, ctaText, ctaLink, photos[]), `About` (text ≤1000, photos [single URL], color), `Highlight` (title*, description*, image*, ctaText, ctaLink, order), `Review` (title, text, authorName, authorRole, rating, order), `Settings` (phone, email, location, socials, seoTitle, seoDesc, bookingUrl, bookingActive), `Contact` (form submissions), `User`. `Series` (`LatestSeriesModel.js`) is orphaned.

The DB name is `MONGODB_DB_NAME ?? "photographyTestDb"` (`src/libs/connectToDb.js:25`). The local `.env` has no `MONGODB_DB_NAME`, and its active `MONGODB_URI` is commented "Rushdi Live DB". **Running the scripts locally therefore writes to the same database the app reads** [CODE]. Runtime evidence shows the seed data is live on v2 (see Issues §3).

## 5. API endpoints (`src/app/api/`)

| Route | Methods | Purpose | Auth on mutations | Cache tag revalidated |
|---|---|---|---|---|
| `gallery` | GET POST PUT DELETE | galleries list (computed cover), CRUD, cascade delete (+Cloudinary) | ✔ | `gallery` |
| `gallery/album` | GET POST PUT DELETE | albums of a gallery | ✔ | `album` (+`gallery` on PUT/DELETE, **not on POST**) |
| `gallery/album/[albumId]` | GET POST PUT DELETE | images of an album. POST = bulk insert of URLs. PUT = set featured *by URL*. DELETE *by URL* (+Cloudinary) | ✔ | `imageTable`,`album`,`gallery` |
| `strangers` | GET | flattened images of `strangers` galleries | — | — |
| `story`, `story/[id]`, `story/deleteOtherImages` | GET POST PUT DELETE | stories (GET by slug, PUT/DELETE by id) | ✔ | `story` |
| `home/hero/img` | GET PATCH | hero singleton (+Cloudinary delete of removed photos) | ✔ | `hero` |
| `home/highlights`, `home/reviews` | CRUD | highlights / testimonials | ✔ | `home-highlights` / `home-reviews` |
| `home/featured-galleries` | GET | **returns the homeFeatured Story** (misnamed) | — | — |
| `about` | GET PUT | about singleton | ✔ | `about` |
| `settings` | GET PUT | settings singleton | ✔ | **none** |
| `send-mail` | POST | contact form → Gmail + save `Contact` | public | — |
| `contact` | GET PUT DELETE | admin inbox | ✔ | — |
| `admin/stats` | GET | dashboard overview | ✔ | — |
| `auth/*` | login, logout, me, signup (auth-gated), forgot/reset | — | — | — |
| `craousal`, `story/pagination` | GET | legacy, no live consumer | — | — |

## 6. Image & content flow (summary — detail in `CMS_AND_IMAGE_FLOW.md`)

Browser → Cloudinary unsigned upload → secure URL → JSON POST to API route → URL stored in Mongo → public Server Component fetches the API (Data Cache) → renders the URL. On public gallery and story pages that URL is the **untransformed original**. On homepage `next/image` components it gets `f_auto,q_auto,w_*`.

## 7. Deployment overview

- `rushdi-captures-v2.vercel.app` serves this repo's code. The pages and features observed match HEAD, but the exact deployed commit is **[UNVERIFIED]**.
- **`www.rushdicaptures.com` still serves the old site** [RUNTIME]: services 01–05 (Architecture, Interior Design, 3D Modeling…), Lorem ipsum in "Latest Story", a Bangladesh phone number and "Dhaka, Bangladesh". Many of the client's text complaints are about this old build and need only a deploy plus domain switch.
- Required env vars (names only): `MONGODB_URI`, `MONGODB_DB_NAME` (optional), `TOKEN_SECRET`, `NEXT_PUBLIC_CLOUD_NAME`, `NEXT_PUBLIC_UPLOAD_PRESET`, `NEXT_PUBLIC_API_KEY`, `NEXT_PUBLIC_API_SECRET`, `NEXT_PUBLIC_URL` / `NEXT_PUBLIC_BASE_URL`, `NODEMAILER_EMAIL`, `NODEMAILER_PW`. Note: the Cloudinary **API secret** uses a `NEXT_PUBLIC_` prefix. It is only referenced server-side, and a check of the local dev build's `.next/static` found no copy of it, but the naming invites accidental client exposure. Rename it to a non-public variable.
- Per project working notes: do not run `npm run build` in the sandbox (Google Fonts are blocked there). No build was run in this audit.
