# Implementation Progress — Rushdi Captures v2

_Last updated: 1 December 2026._ _Originally written 24 November 2026. Nothing was pushed or deployed, and no production data was touched._

## 1. Status at a glance

| Area | Status | Notes |
|---|---|---|
| Critical repairs (About photo, uploads, gallery visibility, covers, caching, sample data, contact form) | ✅ Done, tested | See §3 |
| Premium public redesign | ✅ Done | Home, Portfolio, category, gallery, Strangers, Stories, Our Approach, story, Sessions, session, About, Contact, 404 |
| Simplified CMS | ✅ Done | Overview, Homepage, Galleries, Categories, Stories (block editor), Sessions, About, Inquiries, Photo library, Settings |
| Pricing estimator | ✅ Done | Uses only owner-entered prices; otherwise “Request a quote” |
| Ponxia booking | ✅ Links/embeds + inquiry fallback | No live Ponxia URLs were invented; owner pastes them |
| SEO | ✅ Done | Metadata, canonical, host-aware robots, dynamic sitemap, JSON-LD (Person, WebSite, Breadcrumb, ImageGallery, Article, Service) |
| Tests | ✅ 37 unit + 22 end-to-end passing; production build passes | |
| Verified against a real MongoDB | ⚠️ Not possible here | No database could be installed in the build sandbox; see §6 |

## 2. Database isolation (how it was done)
- No database connection was opened during this work. The local `.env` points at the live database, so it was never used.
- **Preview mode** (`npm run dev:preview`, `DATA_MODE=fixtures`): every Mongoose model is replaced by an in-memory copy seeded from `src/lib/server/fixtures.js`. The whole site and dashboard work; edits live in memory and vanish on restart. No DB, no Cloudinary (uploads go to git-ignored `public/dev-uploads`), no real email.
- **Local development safety**: under `next dev` with a real database, saving is refused until `.env.local` sets `ALLOW_DEV_WRITES=true`; inquiries are neither saved nor emailed; Cloudinary deletes are skipped unless `ALLOW_DEV_DELETES=true`.
- Seed, cleanup and create-user scripts refuse to run without `--confirm-db=<dbName>`.

## 3. Critical repairs

| Problem | Fix | Proof |
|---|---|---|
| Saving About text deleted the portrait | `PUT /api/about` updates only the fields sent and never deletes files; the dashboard saves bio, portrait and steps separately | unit `api-critical`, e2e “About: saving the biography never touches the portrait” |
| Multi-photo upload lost files / one failure lost all | Upload queue appends every drop, uploads 3 at a time, saves each photo as soon as it uploads, keeps failures with a reason and Retry; oversized photos are resized instead of rejected | unit `uploadQueue`, `api-content`; e2e “multiple uploads all land and go live” |
| Galleries invisible (no category / old enum values) | Category required on create; legacy values mapped (landscape/documentary/nature → Nature & Documentary, etc.); unknown values listed under “More work” instead of hidden | unit `api-content`, `content-fixtures`; e2e “uncategorised galleries stay visible” |
| Covers frozen / wrong | Cover is explicit or falls back to the featured/first photo; editing a gallery no longer copies the cover; replacing/removing a photo updates covers that used it | unit `api-content` |
| Edits not showing (stale cache) | Public pages read the database directly through `src/lib/server/content.js` (no HTTP self-fetch / Data Cache); writes call `revalidateContent()` | e2e homepage/about/story edits appear immediately |
| Sample data on the homepage | `[MOCK]`/picsum records are filtered from every public read and refused for homepage selection — never deleted | unit `content-fixtures`; e2e homepage test |
| Contact form | Fixed server recipient (`CONTACT_RECIPIENT`, default rushdi.ashique@gmail.com), visitor can’t set To/CC/BCC, HTML escaped, header-injection check, honeypot, minimum fill time, rate limits, saved before sending, email failure recorded | unit `api-critical` (mocked transport); e2e contact test (JSON transport) |
| Cloudinary files deleted as a side effect | Every delete path removes records only; the Photo library is the single, confirmed, usage-checked way to delete a file | unit tests assert no Cloudinary call |
| Status codes (redirects/404 returned 200) | Removed the root `loading.jsx` Suspense boundary that forced streaming; auth pages got their own Suspense layouts | e2e redirect test; curl checks |

## 4. Test results (final run)
- `npm test` → **37 / 37 passed** (5 files).
- `npm run test:e2e` → **22 / 22 passed** (preview mode, Chrome 153).
- `npm run build` → **success** (public pages ≈ 97–103 kB first-load JS).
- Visual QA screenshots reviewed at 1440×900, 820×1180 and 390×844: no horizontal overflow, no console errors (other than blocked sample-image hosts).

Scenario coverage: homepage content/order · keyboard dropdowns · mobile menu · portfolio→gallery→lightbox · legacy redirects · uncategorised galleries · Strangers · stories/drafts · estimator · contact validation + delivery · SEO/robots/canonical/JSON-LD/sitemap · reduced motion · dashboard auth · sample warning · gallery create needs category · multi-upload · reorder/caption/cover · remove photo keeps file · About bio vs photo · homepage editor · draft→publish · sessions quote fallback · inquiries.

## 5. Deviations from the plan (and why)
1. **Story field is `section` (stories | approach)**, not `collection` — `collection` is a reserved Mongoose path.
2. **Photo library is computed** by scanning galleries, stories, hero, about, sessions, categories and highlights. No separate Media collection, so nothing can drift out of sync.
3. **Homepage strip** uses galleries the owner picks; with none picked it shows the newest real galleries automatically. The old “Highlights” collection is no longer shown on the homepage (its screen still exists at `/dashboard/highlights`, not in the menu).
4. **Scroll reveal is CSS + one tiny observer**, not Framer Motion: content renders visible on the server (SEO/no-JS safe) and the effect is off for reduced motion. Framer Motion stays installed.
5. **Ponxia embed is an iframe** of the documented `?embed=1&maxHeight=` page URL, with “Open the booking page” and inquiry fallbacks.
6. **Hero editing moved** into the Homepage screen (`/dashboard/hero` redirects there).
7. **Preview mode** grew from read-only fixtures into a full in-memory data layer so the CMS can be reviewed and tested without a database.

## 6. Open items / blockers
- **Real database verification**: run the app once against a development copy of the database (see §8) and click through galleries, stories and the homepage editor before going live.
- **Ponxia**: paste real booking-page URLs per session (Dashboard → Sessions → Booking) and the consultation page (Settings). Not invented here.
- **Content from Rushdi**: session descriptions and prices (or leave “Request a quote”), category intros, Our Approach articles, About bio/steps, image descriptions (alt text). Fixture text is preview-only.
- **Cloudinary**: consider `NEXT_PUBLIC_CLOUDINARY_SIGNED=1` (signed uploads) and move any secret from `NEXT_PUBLIC_API_SECRET` to `CLOUDINARY_API_SECRET` (server-only).
- **Obsolete files** that can be deleted when convenient (unused, harmless): `src/app/robot.js`, old public components under `src/components/{Home,Portfolio,Gallery,Services,NavigationBar,Footer}`, `src/components/Dashboard/DashboardHomePage`, `src/app/(admin)/dashboard/galleries/StoryEdit.jsx`, `…/[album]/[imageTable]/ImageTable.jsx`, `NextJsImage.jsx`.
- **`src/app/loading.jsx` must be deleted** (it breaks 404/redirect status codes). If it still exists in your copy, delete it.

## 7. Sample/seed data clean-up (owner decision — not run)
Sample records stay in the database but are invisible to visitors. To remove them later, against the **intended** database only:
```
npm run seed:clean -- --confirm-db=<your-db-name>
```
Review the script output first; it only targets records tagged `[MOCK]`.

## 8. How to run locally (Windows)
```
npm install
npm run dev:preview          # http://localhost:3000 — sample data; dashboard: /login → “Enter preview dashboard”
```
With a development database: create `.env.local` from `.env.example`, set `MONGODB_URI`/`MONGODB_DB_NAME` to a **copy**, `ALLOW_DEV_WRITES=true`, then `npm run dev`.
End-to-end tests: `npx playwright install chromium` once, then `npm run test:e2e`.


## 9. Client feedback round 1 (1 December 2026)

**Homepage closing invitation (CTA)**
- Heading changed to “Your next favorite photo starts here.” (new default for `text.home.ctaTitle` in `src/lib/siteText.js`).
- Editable at **Dashboard → Homepage → “8 · Closing invitation”** (heading, text, button). Also under Settings → Website text → Homepage.
- Saved in the existing Settings document (`text.home.ctaTitle`); an empty field falls back to the default. Buttons, styling and layout unchanged.
- The same heading is reused by the closing section on the About page.
- Not changed: the line “Have a moment worth keeping?” at the end of individual story pages (a separate, story-specific prompt).

**Navigation**
- Main menu: Home | Portfolio ▾ | Our Approach | Sessions | About | Contact (desktop and mobile share one definition in `src/lib/server/nav.js`).
- Portfolio menu: Stories, All Portfolios, then the categories in their saved order (Strangers last, as before).
- “Our Approach” links to the existing `/stories/approach` page; Our Approach articles highlight “Our Approach”, other stories highlight “Portfolio”.
- The Stories dropdown was removed; the Stories page, articles, URLs and dashboard are unchanged. The Our Approach breadcrumb now reads Home / Our Approach.
- Footer “Portfolio” column lists categories + All Portfolios; Stories and Our Approach stay under “Explore”.

**Verification**: 44 unit tests, 25 end-to-end tests (incl. new nav-order, active-state, mobile-menu and CTA-edit tests) and the production build all pass. Not pushed or deployed.
