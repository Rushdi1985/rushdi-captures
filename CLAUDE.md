# Rushdi Captures v2 — Claude Code Context

## Project
Photography portfolio + simplified CMS for **Rushdi Ashique**, Ottawa photographer.
Live: https://www.rushdicaptures.com · Repo: https://github.com/jobayer1007/rushdi-captures-v2
Planning docs: `docs/photography-site-redesign/` · Progress log: `docs/photography-site-redesign/IMPLEMENTATION_PROGRESS.md`

## Tech stack
| Layer | Technology |
|---|---|
| Framework | Next.js 14 App Router, React 18 |
| Database | MongoDB + Mongoose 7 (no SQL, no Prisma) |
| Images | Cloudinary (delivery via `cldUrl` → `f_auto,q_auto,w_…`) |
| Admin UI | MUI v5 + Emotion (dashboard only) |
| Auth | JWT httpOnly cookie via `jose` (`src/middleware.js` protects `/dashboard/*`) |
| Email | Nodemailer (fixed server-side recipient) |
| Viewer | `yet-another-react-lightbox` (Zoom, Captions, Counter) |
| Styling | CSS Modules per component; tokens in `src/app/globals.css` (no Tailwind) |
| Fonts | Self-hosted Cormorant Garamond (display) + Manrope (body) in `src/app/fonts` via `next/font/local` |
| Tests | Vitest (`tests/unit`), Playwright (`tests/e2e`, runs in preview mode) |

## Commands
```
npm run dev:preview   # sample data in memory — no DB, no Cloudinary, no email (safe anywhere)
npm run dev           # sample data unless .env.local sets SITE_MODE=live (+ a DEVELOPMENT database + ALLOW_DEV_WRITES=true)
npm test              # unit tests (mocked models, mocked email)
npm run test:e2e      # Playwright against preview mode (npx playwright install chromium once)
npm run build
```

## Data safety (read first)
- **Builds default to the review preview** (`next.config.js`): unless `SITE_MODE=live` is set at build time, the site
  runs on in-memory sample data — no MongoDB connection, no email, no Cloudinary uploads/deletes, read-only dashboard
  on deployed builds, and preview sign-ins signed with a separate key. Going live = set `SITE_MODE=live` deliberately.
- Never point local development at the live database. `next dev` refuses writes unless `ALLOW_DEV_WRITES=true`,
  and never sends real email or deletes Cloudinary files (`ALLOW_DEV_DELETES`).
- Seed/cleanup/create-users scripts require `--confirm-db=<dbName>`.
- Removing a photo/gallery/story deletes **records only**. The single path that can delete a Cloudinary file is
  Dashboard → Photo library (`DELETE /api/media`, only when unused, confirm "DELETE").
- Sample/seed data (`[MOCK]`, picsum URLs) is filtered from every public read — never delete it automatically.
- Preview mode (`DATA_MODE=fixtures`): every model is swapped for an in-memory copy (`src/lib/server/previewModel.js`).

## Directory map
```
src/app/(root)/            public pages (/, /portfolio, /portfolio/[category]/[gallery], /strangers,
                           /stories, /stories/approach, /stories/[slug], /sessions, /sessions/[slug], /about, /contact)
src/app/(root)/galleries/  legacy URLs → 308 redirects
src/app/(admin)/dashboard/ CMS screens (homepage, galleries, categories, stories, sessions, about, contacts, media, settings)
src/app/api/               route handlers (all writes: requireAdmin + previewModeBlock)
src/components/Site/       public primitives (Header, Footer, Photo, Section, Buttons, PageHero, Reveal, JsonLd)
src/components/{HomePage,Portfolio2,Gallery2,Stories2,Sessions2,Contact2}/  public sections
src/components/Admin/      dashboard kit (api, kit, UploadDropzone, PhotoPicker, OrderedPicker, StoryEditor, TextFields)
src/lib/                   shared logic (images, text, categories, siteText, booking, estimate, inquiry, uploadQueue, seo)
src/lib/server/content.js  public read layer — server components read the DB directly (no HTTP self-fetch)
src/models/                Mongoose schemas (export via previewModel(...))
```
Older components under `src/components/{Home,Portfolio,Gallery,...}` are no longer used by pages.

## Conventions
- Server components for pages; `"use client"` only for interaction (header, lightbox, estimator, forms, dashboard).
- Public data → `src/lib/server/content.js`. Owner-editable copy → `src/lib/siteText.js` (`TEXT_GROUPS`).
- Images → `<Photo>` (srcset + width/height). Never ship originals.
- Every public page exports `generateMetadata` via `pageMetadata()` (`src/lib/seo.js`).
  Only the production host is indexable; other hosts get noindex + robots `Disallow: /`.
- New model: `export default previewModel("Name", Model)`.
- New write route: `requireAdmin` → `previewModeBlock` → validate/whitelist → `revalidateContent()`.
- Booking: Ponxia links/embeds only (`https://app.ponxia.com/u/<account>/<page>`), always with inquiry fallback.
  Never invent prices — no price configured means "Request a quote".
- Motion: one restrained fade-up (`.reveal`), disabled for reduced motion; content visible without JS.

## Design system (public)
Warm stone paper, deep ink, curated accents (one per category):
`--paper #eae4db` · `--ink #24201a` · `--night #15120e` · `--amber #9e7a42` · `--terracotta #b4532f` ·
`--rose #b8646a` · `--plum #5d3756` · `--forest #2f5b4e` · `--ochre #c4943a` · `--sky #3f6e8c`.
Golden-ratio proportions (`--phi`), Fibonacci spacing (`--s5`…`--s144`), CSS-columns masonry for photo grids.
Dashboard: existing dark sidebar, light content area, MUI.

## DO NOT
- Push, deploy, or switch the live domain without the owner's go-ahead.
- Write to, seed or clean the live database; delete Cloudinary assets outside the Photo library flow.
- Use `localStorage`/`sessionStorage`, Prisma/SQL, Tailwind, or a new auth system.
- Store images locally (dev-uploads exist only for preview/local testing and are git-ignored).
- Fetch public data client-side when a server component can read it.
