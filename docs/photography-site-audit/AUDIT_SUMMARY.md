# Audit Summary — Rushdi Captures v2

*2026-11-24. Read-only audit: source + git + installed Next.js internals + read-only checks of the live v2 site and production domain. Nothing was changed, uploaded, sent or deployed.*

## What the system is
A single **Next.js 14 (App Router) app** that holds:
- the public portfolio;
- an MUI admin dashboard;
- API route handlers over **MongoDB/Mongoose**;
- images in **Cloudinary** (browser-side unsigned uploads; only URLs stored);
- JWT-cookie auth;
- Gmail/Nodemailer contact form.

The v2 code is on `rushdi-captures-v2.vercel.app`. **`www.rushdicaptures.com` still runs the old site.** That is why it still shows services 01–05, Lorem ipsum and a Dhaka phone number.

## What works (verified on v2)
- Portfolio landing with category tiles and tabs.
- Album pages; masonry galleries with lightbox.
- Stories list and pages.
- Hero image and tagline editing.
- Featured "Latest Story".
- Ottawa contact details.
- Contacts inbox, testimonials, settings, auth.
- JSON-LD and dynamic sitemap.

## What is partially implemented
- Gallery management: required description, no ordering, 3-level gallery→album→photo tree.
- Story editor: fixed 3-paragraph template, 3 required images, 50-char titles.
- Navigation: 6 items, no dropdown.
- Editable text: tagline and bio only; headings hard-coded.
- Highlights: dashboard only; **not shown on the site**.
- Image delivery: originals on story and gallery pages.
- Typography consistency.

## What is broken
1. **Homepage shows fake photos.**
   - Mock "seed" galleries with picsum.photos stock images were written to the database v2 uses. All 9 strip and portfolio images on v2 are picsum.
   - The homepage simply shows the *newest* galleries, so the mock ones win.
   - Highlights and the "Highlight this gallery on the homepage" switch do nothing.
2. **Uploads "disappear":**
   - New galleries default to category *Other*, which the Portfolio page hides. 4 real galleries are hidden right now.
   - The drop zone silently loses earlier drops and files over 5 MB.
   - A failed upload orphans the rest.
   - New albums get no cover.
3. **Old photos persist:**
   - Editing a gallery freezes its cover.
   - `/strangers` data is cached with no refresh path (it still shows 12 mock portraits).
   - The admin hero preview shows a different photo than the site.
4. **Saving the About text deletes the About photo** from Cloudinary.
5. **Contact form recipient unconfirmed.**
   - Mail goes to the `NODEMAILER_EMAIL` env value, which locally is a *different* Gmail account than rushdi.ashique@gmail.com.
   - The form can be abused to send HTML email to any address.

## What is missing
- Dropdown nav.
- Maternity & Newborn category.
- Sessions/pricing pages and admin.
- Calculator (no spec).
- "Our Approach".
- Editable headings.
- Photo/gallery ordering.
- Draft/preview.

## Requirements coverage (54)
| Implemented & Working | Implemented but Broken | Partially Implemented | Implemented but Not Exposed | Missing | Unverified |
|---|---|---|---|---|---|
| 11 | 6 | 24 | 0 | 11 | 2 |

## Main architectural findings
- The architecture is sound and extendable. **No rebuild is warranted.**
- Problems sit in four places:
  - data hygiene (seed data);
  - implicit selection logic;
  - a few uploader and cache bugs;
  - a rigid story schema.
- In Next 14.2.35, `force-dynamic` does **not** bypass the fetch Data Cache. Freshness relies on `revalidateTag`, which is missing in two places.
- Images are URL strings only, with no dimensions, order or reuse across features. Fine for now; add fields additively when needed.
- `CLAUDE.md` is outdated: dark palette, already-fixed bugs, different category list. `AUDIT_REPORT.md` (June) is mostly resolved.

## Most urgent problems
1. Mock data on the v2 homepage, strangers page and portfolio.
2. Real galleries hidden under "Other", plus uploader file loss.
3. About-save photo deletion (ongoing data loss each time the bio is edited).
4. Contact form recipient and abuse vector.

## Fixable through the dashboard or data alone
- Set the requested tagline (Hero Banner → Subheading).
- Recategorise and set covers for the 4 real galleries.
- Delete the mock galleries (or run the cleanup script, with approval and backup).
- Update the Latest Story copy.

Everything else needs code: mostly small, local changes.

## Recommended starting point
**P0-1:** after a DB backup and approval, remove the `[MOCK]` seed data and recategorise the real galleries.

Follow with:
- P0-2: explicit homepage selection using the existing `featured` toggle;
- P0-5: the About fix;
- P0-3: uploader fixes.

## Unresolved questions for Jobayer / Rushdi
1. Which `MONGODB_URI`/`MONGODB_DB_NAME`, `NODEMAILER_EMAIL` and `NEXT_PUBLIC_URL` are set in Vercel for v2? Is production meant to share the "Rushdi Live DB"?
2. Should the contact form send *from* `rushdiashique14@…` and deliver *to* `rushdi.ashique@gmail.com`?
3. Categories: merge "Nature & Documentary" into one? Hide Wedding? Add Maternity & Newborn?
4. Keep Highlights (put them back on the homepage) or retire them?
5. "Our Approach": a story type or fixed page sections?
6. Sessions: list of session types, prices and what the calculator should compute.
7. Font pairing choice (or keep Cormorant Garamond + Open Sans).
8. What exactly did the client click when photos "disappeared"? A short screen recording would pin it to one of the confirmed defects.
9. The real "Latest Story" text: is it longer than the 500-character limit?

## Documentation
`docs/photography-site-audit/`:
- `PROJECT_OVERVIEW.md`
- `EXISTING_FUNCTIONALITY.md`
- `CLIENT_REQUIREMENTS_MATRIX.md`
- `ISSUES_AND_ROOT_CAUSES.md`
- `CMS_AND_IMAGE_FLOW.md`
- `IMPLEMENTATION_ROADMAP.md`
- `AUDIT_SUMMARY.md`
