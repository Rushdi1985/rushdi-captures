# Redesign Executive Summary — Rushdi Captures v2

*Planning only. Nothing has been implemented, and no application code, data, configuration or deployment has changed. Prepared 2026-11-24 from:*
- *the audit in `docs/photography-site-audit/`;*
- *re-checks of the repository;*
- *public reference sites;*
- *Ponxia's public documentation.*

---

## 1. What the project is today

- **The app.** One Next.js 14 application. It holds the public portfolio, an admin dashboard, API routes, MongoDB and Cloudinary images.
- **What already works.** It is genuinely capable:
  - categories, galleries and albums;
  - masonry galleries with a lightbox;
  - editorial story pages;
  - hero, about, settings, testimonials and an inquiry inbox;
  - secure login;
  - SEO basics.
- **Where it runs.** The new version is on `rushdi-captures-v2.vercel.app`. The real domain, `www.rushdicaptures.com`, still serves the **old** site, which shows placeholder services, Lorem ipsum and a Dhaka phone number.

## 2. What the photographer actually needs

His questions all point to one need: **to run his own website, and trust it.** He must be able to:
- upload photos without forms;
- decide what the homepage shows;
- write stories with photos;
- explain his approach;
- present his sessions;
- receive inquiries, and possibly bookings;
- be sure that nothing he saves will vanish.

Commercially, **maternity, newborn, family and portrait clients** are the priority. His personal documentary and Strangers work is his identity.

## 3. Why the current CMS is frustrating

These causes are verified in code and on the live site:
- **The real photo uploader is hidden** three levels deep, behind a gallery that requires a description. He uses the "Highlights" form instead, which demands a title, description and CTA, and which **isn't shown on the website at all**.
- **Photos "disappear":**
  - new galleries default to a hidden "Other" category (4 real galleries are hidden today);
  - the drop zone loses earlier drops and silently rejects files over 5 MB;
  - a failed upload orphans the rest.
- **Saving the About text deletes the About photo** from storage. This is the critical defect.
- **The homepage shows stock photos** from leftover test data. It picks the "newest" galleries automatically, and the "highlight on homepage" switch does nothing.
- **Old images persist.** Covers freeze when a gallery is edited. One page's data is cached with no refresh. The hero preview in the dashboard shows a different photo than the site.
- **Headings and section titles are hard-coded.** Only the tagline and bio are editable, and the tagline is labelled "Subheading".

## 4. What to keep

The stack, database models, Cloudinary storage, login, and dashboard shell all stay. So do the galleries, stories, inbox, settings and testimonials. The public sections stay too (banner, strip, portfolio, story template, masonry and lightbox). **No rebuild is justified.** Every change is a repair or an additive extension.

## 5. What must be repaired first

In order:
1. **About photo deletion.**
2. **Stop all automatic file deletion.** Removing something from a page never deletes the photo itself.
3. **Upload reliability.** Every file is saved, or reported as failed with Retry.
4. **No hidden galleries.** A category is required, and Maternity & Newborn is added.
5. **Covers that follow his choice.**
6. **Correct caching.**
7. **Homepage shows only what he chooses**, and the hero preview matches the site.
8. **Contact form** delivers to rushdi.ashique@gmail.com and can't be abused.
9. **Remove the test data.** This is a one-off, approved data operation, run on staging first and with a backup.

## 6. How the website should look

- **Overall feel.** A quiet photographic publication. Keep the existing warm-paper palette, and use a dark "gallery mode" only while a photo is being viewed.
- **Typography.** **Cormorant Garamond** (headings, already the brand face) + **Manrope** (text). Unused and mismatched fonts are removed.
- **Navigation.** **Home · Portfolio ▾ · Stories ▾ · About · Contact**, plus a distinct **Book a Session** button.
  - Portfolio lists the categories and the **Strangers** project.
  - Stories lists All Stories and **Our Approach**.
- **Homepage.** One hero photograph with his tagline, a curated strip, the selected categories, a featured story, a sessions teaser, an about teaser and a booking call to action. Empty sections hide; there are never placeholders.
- **Galleries.** Uncropped masonry, with optional "portrait column" or "wide" layouts per gallery, and an immersive lightbox (swipe, keyboard, zoom).
- **Speed.** Correctly sized modern image formats. Today one story sends about 3 MB to a phone, and one album about 14.7 MB.
- **Sessions.** Editorial session cards and pages showing what's included, duration, an optional "from" price and preparation, plus an optional "Plan your session" estimate and checklist.

## 7. How the dashboard becomes simple

Eight sections, organised the way he thinks: **Overview · Homepage · Portfolio · Stories · Sessions · About · Inquiries · Settings.**

- **Upload:** Portfolio → gallery → drop photos. They save one by one and appear immediately. No text is required.
- **Homepage:** one screen, top to bottom like the page. Choose the hero photo and tagline, pick and order the strip galleries and the categories, and choose the featured story. One Save: "Live now · View homepage".
- **Stories and Our Approach:** title, cover, then blocks (text, photo, photos, quote), then Preview, then Publish or Save draft.
- **Biography:** About → edit → Save. The photo is untouched unless he clicks "Change photo".
- **Sessions:** name, cover, summary, optional price, inclusions, duration, preparation, extras, booking link.
- **Headings:** Settings → Website text (also inline on the Homepage screen).
- **Photo reuse:** one shared photo picker and library. Deleting a photo permanently first shows where it's still used.
- **Publishing:** saving makes changes live, except stories and Our Approach articles, which have drafts and a preview.

## 8. Is Ponxia feasible?

**Yes, in a limited but useful form.** The evidence is Ponxia's public site and docs; the local repo was not inspected, at the owner's request.

**Verified:**
- booking pages with services, durations and availability rules;
- Google Calendar sync;
- confirmation emails and reminders;
- a documented **embed** (one script plus one div) that works on mobile.

**Verified limits:**
- one booking page per embed, with no service preselection, so each session needs its own Ponxia page;
- no booking-complete callback;
- no documented public API;
- paid booking pages can't be embedded, and payments aren't live yet;
- the Free plan allows 2 published pages.

**Unknown:** timezone handling, reschedule and cancel, custom form fields, a post-booking redirect, and privacy and data location.

**Recommendation:**
- Each session links to its own Ponxia page, embedded on the session page where possible and linked otherwise.
- The hardened inquiry form is the default and the fallback, with a site-wide switch.
- Ponxia holds all appointments and calendar data, so the website never duplicates them.
- An API-based custom booking UI is **not** feasible or advisable now.

## 9. Implementation phases

| Phase | Goal | Gate |
|---|---|---|
| **0 Safety & baseline** | Staging database, proven backup and restore, environment check, baseline measurements. No code changes. | Backup and staging confirmed |
| **1 Critical repairs** | The 9 repairs above, plus approved data cleanup | Tests pass; cleanup approved; *optional early domain switch* |
| **2 CMS simplification** | Upload-on-gallery, Homepage screen, editable categories, website text, About split, photo library | Rushdi completes the routine tasks unaided |
| **3 Public redesign** | Tokens and typography, image delivery, navigation, homepage, portfolio, Strangers, lightbox, accessibility | Design sign-off; performance targets met |
| **4 Editorial & Sessions** | Block stories, Our Approach, Sessions, inquiries carrying the session; calculator once pricing is supplied | Content review |
| **5 Booking** | Ponxia embed or link per session, with fallback and a privacy notice | Test booking accepted on his phone |
| **6 Launch** | Regression, content integrity, mobile and accessibility checks, domain migration with rollback | Go / no-go |

## 10. Decisions needing approval

1. Approve the staging database and production backup, then the production test-data cleanup.
2. Highlights: retire (recommended) or show on the homepage?
3. Move the real domain to v2 right after Phase 1 (recommended), or wait for the full redesign?
4. Categories: merge Nature & Documentary? Hide Wedding?
5. Navigation: 5 items plus a Book a Session button (recommended)?
6. Fonts and palette: Cormorant Garamond + Manrope on the warm light palette?
7. Story editor: simple block editor (recommended) or a rich-text library?
8. Automated tests: add Vitest and Playwright as development tools?
9. Booking: slot booking vs consultation-first, deposits, and Ponxia plan. Also, Rushdi must supply the sessions, prices and calculator rules.

## 11. Recommended first milestone

**Milestone 1 — "Safe and trustworthy"** (Phase 0 + Phase 1)

**Scope:**
- staging database and proven backup;
- the About-photo fix and the end of all automatic deletions;
- reliable uploads;
- no hidden galleries;
- correct covers and caching;
- an explicit homepage selection that uses the existing switch;
- Highlights decision applied;
- contact form hardened and verified;
- then the approved removal of test data and assignment of the real galleries.

**Expected result:** Rushdi can upload, edit his bio and set his homepage without anything disappearing. The homepage and portfolio show only his real photographs. Inquiries reliably reach rushdi.ashique@gmail.com. The site is then good enough to replace the old domain if approved.

---

**Documents:** `docs/photography-site-redesign/`
- `PRODUCT_VISION_AND_REQUIREMENTS.md`
- `CURRENT_VS_TARGET_EXPERIENCE.md`
- `INFORMATION_ARCHITECTURE.md`
- `UI_UX_REDESIGN_SPEC.md`
- `CMS_SIMPLIFICATION_PLAN.md`
- `PONXIA_BOOKING_INTEGRATION.md`
- `TECHNICAL_ARCHITECTURE_PLAN.md`
- `PHASED_IMPLEMENTATION_PLAN.md`
- `DECISIONS_AND_OPEN_QUESTIONS.md`
- this summary
