# Existing Functionality Inventory

Verification key:
- **R** = observed at runtime on `rushdi-captures-v2.vercel.app` (read-only GET / browser, 2026-11-24)
- **C** = source only
- **—** = not verifiable (admin flows were not exercised: no login, no writes)

Status uses the matrix vocabulary.

---

## Public site

| Feature | Current behaviour | Frontend | Backend | Data | Dashboard control | Verified | Status |
|---|---|---|---|---|---|---|---|
| Hero banner | Full-bleed image (last of `photos[]`), headline split over two lines, tagline, two **hard-coded** CTAs, hard-coded "Ottawa, Ontario" eyebrow | `components/Home/Banner/Banner.jsx`, `BannerContent.jsx` | `GET /api/home/hero/img` | `Hero` | Hero Banner (headline, subheading, CTA text/link [**not rendered**], photos) | R | Working (CTA fields unused) |
| Top image strip | 5 newest galleries → their cover, links to `/galleries/{id}` | `components/Home/ImageStrip/ImageStrip.jsx` | `GET /api/gallery?size=5` | `Gallery`(+Album/Image cover chain) | None (implicit) | R: all 5 are picsum mock | Broken (selection + data) |
| Selected Portfolio | 4 hard-coded category tiles, image = newest gallery cover in that category, link `/galleries?category=` | `components/Home/HomePortfolio/HomePortfolio.jsx`, `PortfolioGrid.jsx` | `GET /api/gallery?size=60` | `Gallery` | None (the `featured` toggle is unused) | R: all 4 are picsum mock | Broken |
| Latest Story | `homeFeatured` story: image, title, first 280 chars, link | `components/Home/LatestSeries/LatestSeries.jsx` | `GET /api/home/featured-galleries` | `Stories.homeFeatured` | Stories → "Feature on homepage" | R ("Moments That Speak") | Working |
| About teaser | About photo, first 200 chars of bio, hard-coded stats | `components/Home/HomeAbout/HomeAbout.jsx` | `GET /api/about` | `About` | About (text, photo) | R (photo URL present) | Working (stats hard-coded) |
| Home contact CTA | Location · email · phone from Settings, "Schedule a Free Consultation" → `/contact` | `components/Home/HomeContact/HomeContact.jsx` | `GET /api/settings` | `Settings` | Site Settings | C | Working (`/galleries` passes no settings → defaults) |
| JSON-LD | Person + LocalBusiness (Ottawa, phone, email) | `app/(root)/page.jsx:22-65` | — | hard-coded | — | C | Working |
| Navbar | 6 links + Book a Session, scroll state, hamburger < 768 px | `components/NavigationBar/Navbar.jsx` | — | — | — | R | Partial vs STR-01 |
| Footer | Brand, Navigate, Portfolio (`?category=` links incl. landscape/documentary), Contact from Settings, socials (generic fallbacks), CANOPUS-LAB attribution | `components/Footer/Footer.jsx` | `GET /api/settings` (root layout) | `Settings` | Site Settings | C | Working |
| Portfolio landing | Category tiles (sorted by count, **`other` excluded**), tabs, filtered grid via `?category=`, card links straight to the album when the gallery has 1 album | `app/(root)/galleries/page.jsx`, `components/Portfolio/GalleriesListing/GalleriesListing.jsx` | `GET /api/gallery?size=60` | `Gallery.category`, `coverImage` | Gallery category & cover | R | Working (hides `other`) |
| Gallery → album list | Breadcrumb, album cards (cover = featured image, "Cover" badge) | `app/(root)/galleries/[album]/page.jsx`, `components/Portfolio/PublicAlbumList/*` | `GET /api/gallery/album?id=` | `Album`, `ImageTable.featured` | Album create/edit/feature | R | Working |
| Single gallery | Header image, stats, CSS-columns masonry (3/2/1), lightbox, prev/next album, consultation CTA | `app/(root)/galleries/[album]/[imageTable]/page.jsx`, `components/Portfolio/SingleGallery/*` | `GET /api/gallery/album/{albumId}` + album list | `ImageTable` | Photo upload/feature/delete | R (masonry 3 cols, lightbox opens, ≈14.7 MB images) | Working (perf) |
| Strangers | Hero copy, 2-col masonry of all images in `strangers` galleries, lightbox | `app/(root)/strangers/page.jsx`, `components/Portfolio/StrangersGallery/*` | `GET /api/strangers` | `Gallery.category=strangers` | Set gallery category = Strangers | R: 12 mock portraits | Broken (stale cache) |
| Stories list | Featured first card + masonry grid, dates, links by slug | `app/(root)/stories/page.jsx`, `components/Portfolio/StoriesListing/*` | `GET /api/story?page=1&size=50` | `Stories` | Stories | R | Working |
| Single story | Fixed template: hero(featured1) → desc1 → full image(featured2) → desc2 + pull quote → gallery(featured3+otherPhotos) → desc3 → CTA → share → next/more stories. Lightbox. | `app/(root)/stories/[slug]/page.jsx`, `components/Portfolio/SinglePortfolio/SinglePortfolioHero.jsx` | `GET /api/story/{slug}`, `GET /api/story` | `Stories` | Stories add/edit | R | Working (date never shows; raw images) |
| About page | Photo, bio text, hard-coded "How it works", testimonials | `app/(root)/about/page.jsx`, `components/Home/About/*`, `components/Services/CustomerReview/*` | `GET /api/about`, `GET /api/home/reviews` | `About`, `Review` | About, Testimonials | C | Working |
| Contact page | Contact details from Settings, form (name, email, subject, message), status message | `app/(root)/contact/page.jsx`, `components/Shared/ContactForm/*`, `libs/sendEmail.js` | `POST /api/send-mail` | `Contact` | Contacts inbox | R (page), — (send) | Partial (recipient unconfirmed) |
| 404 / error / loading | Custom pages | `app/not-found.jsx`, `error.js`, `loading.jsx` | — | — | — | C | Working |
| SEO | Metadata per page, dynamic sitemap (stories + albums), robots | `app/sitemap.js`, `app/robots.js` | — | `Stories`, `Gallery` | Settings SEO fields (**unused**) | C | Working (Settings SEO not wired) |

## Admin dashboard

| Feature | Current behaviour | Frontend | Backend | Data | Verified | Status |
|---|---|---|---|---|---|---|
| Auth | Login → httpOnly JWT cookie (7d). Middleware guards `/dashboard/*`. Forgot/reset with hashed token. Signup requires an existing session. | `app/login`, `forgot-password`, `reset-password`, `middleware.js` | `api/auth/*` | `User` | C | Working (code) |
| Overview | Counts, unread contacts, recent galleries, onboarding checklist | `components/Dashboard/DashboardHomePage/*` | `GET /api/admin/stats` | many | C | Working (code) |
| Hero Banner | Edit headline, subheading, CTA text/link; add/remove photos (removed ones deleted from Cloudinary) | `app/(admin)/dashboard/hero/page.jsx`, `HeroCloudinary.jsx` | `PATCH /api/home/hero/img` | `Hero` | C | Working (preview ≠ public photo) |
| Highlights | CRUD: Title*, Description*, Image*, CTA text/link, Order | `components/Dashboard/Highlights/HighlightsManager.jsx` | `api/home/highlights` | `Highlight` | C | Partial: **no public output** |
| About | Text (≤1000), photo, colour picker (colour unused publicly) | `components/Dashboard/About/About.jsx` | `PUT /api/about` | `About` | C | **Broken:** text save deletes the photo asset |
| Galleries list | Paginated cards (9), category chip, featured chip, edit (title, desc, category, featured, cover upload/remove), delete (cascade + Cloudinary), View public | `app/(admin)/dashboard/galleries/page.jsx`, `GalleryAdminCard.jsx` | `api/gallery` | `Gallery` | C | Partial (frozen covers) |
| Create gallery | Title*, Description*, Category (default **Other**), Cover image, "Highlight this gallery on the homepage" (**no effect**) | `app/(admin)/dashboard/galleries/add/page.jsx` | `POST /api/gallery` | `Gallery` | C | Partial |
| Albums | Create (Title*, description, featured), edit, delete (cascade + Cloudinary), feature | `components/Shared/Album/Album.jsx`, `AlbumAdminCard.jsx` | `api/gallery/album` | `Album` | C | Working (code) |
| Photos | Masonry of album photos, lightbox, **Add New Photos** (multi-file DropZone, optional title/description applied to all, optional single "featured"), hover: feature / delete | `…/[imageTable]/ImageTable.jsx`, `NextJsImage.jsx`, `Shared/DropZone`, `Shared/ImageUpload`, `Shared/PhotoLoader` | `api/gallery/album/{albumId}` | `ImageTable` | C | Partial (DropZone & failure defects) |
| Stories | Board, add/edit (title ≤50, location, category, desc1 50–500, desc2/3 ≤800, featured1–3 required, other photos, homeFeatured), delete (+Cloudinary), remove single other-photo | `app/(admin)/dashboard/stories/**`, `components/Dashboard/Stories/*` | `api/story`, `api/story/[id]`, `api/story/deleteOtherImages` | `Stories` | C | Working (rigid template) |
| Contacts inbox | List, unread filter, detail dialog, mark read, delete, mailto reply | `app/(admin)/dashboard/contacts/page.jsx` | `api/contact` | `Contact` | C | Working (code) |
| Testimonials | CRUD: title, text, author, role, rating, order | `components/Dashboard/Reviews/ReviewsManager.jsx` | `api/home/reviews` | `Review` | C | Working (code) |
| Site Settings | Phone, email, location, socials, SEO defaults, booking URL/toggle | `app/(admin)/dashboard/settings/page.jsx` | `api/settings` (no revalidate) | `Settings` | C | Partial (SEO/booking unused; email ≠ form recipient) |

## Scripts

| Script | Behaviour | Risk |
|---|---|---|
| `scripts/seed.js` | Inserts tagged mock galleries, albums, images (picsum URLs) and stories (only if fewer than 3 exist). Backfills categories/covers on real docs. Creates Settings. | **Writes to whatever `.env` points at.** Locally that is the "Rushdi Live DB". Mock data is live on v2 [R]. |
| `scripts/seed-cleanup.js` | Deletes `[MOCK]` galleries, their albums and images (by tag or album link), and `[MOCK]`-location stories. DB only. | Destructive. Needs the correct DB. Does not undo backfilled categories/covers. |
| `scripts/create-users.js` | Creates two admin users if missing | Connects **without `dbName`** (uses the URI's default DB, not `photographyTestDb`). If the URI has no DB path, users land in a different DB than the app reads. **[UNVERIFIED]** whether this affected login. |

## Not present (searched)

- Draft/preview/publish states.
- Ordering of galleries, albums, photos or stories.
- Rich-text editor.
- Sessions/packages/pricing.
- Calculator.
- "Our Approach".
- Dropdown navigation.
- Tests.
- Analytics (GA4 is planned in CLAUDE.md, not implemented).
