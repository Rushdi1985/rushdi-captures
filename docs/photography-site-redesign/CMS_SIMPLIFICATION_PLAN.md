# CMS Simplification Plan

> **Highest-priority planning document.** The goal is for Rushdi to run every routine task himself, with the fewest reasonable steps, and to trust what he saves.
>
> "Existing" behaviour is **verified** in code (see `docs/photography-site-audit/CMS_AND_IMAGE_FLOW.md`). "Proposed" behaviour is a **recommendation**. Nothing here is implemented yet.

---

## 0. Design principles for the dashboard

1. **One place per thing.** Each public area has exactly one control, and that control edits the same field the site reads. No decorative switches.
2. **No mandatory marketing copy.** A photograph needs only a file. Everything else is optional.
3. **Never lose work.**
   - Files are saved one by one as they upload.
   - Failures are listed and can be retried.
   - Leaving the page during an upload asks for confirmation.
4. **Never destroy as a side effect** (D-03).
   - Editing, replacing or removing an item never deletes the stored photo file.
   - Permanent deletion is a separate action, with a "used in" check.
5. **Say what happened.**
   - Every save reports one of two states: "Live on your website" or "Saved as draft".
   - Every save offers a **View on site** link.
6. **Simple publishing.**
   - Saving makes the change live everywhere, except Stories and Our Approach.
   - Those two have Draft, Preview and Publish (D-02).
7. **Reuse.** Keep MUI, the existing admin theme, the drawer, DropZone, the uploader, and the API routes. Fix and extend them; don't replace them.

## 1. Proposed admin navigation

| Proposed (sidebar) | Contains | Replaces (existing `src/constants/index.js` drawerData) |
|---|---|---|
| **Overview** | Status checklist; recent inquiries; "Not visible" warnings (e.g. a gallery with no category, or a draft story) | Overview (keep, extend checklist) |
| **Homepage** | Hero (photo, headline, tagline) · Top strip · Selected Portfolio · Featured story · Homepage section headings | Hero Banner + Highlights (recommended for retirement, pending D-05) + scattered flags |
| **Portfolio** | Categories · Galleries (photos inside) · Photo library | Galleries |
| **Stories** | Tabs: Stories · Our Approach · Drafts | Stories |
| **Sessions** | Session list and editor; estimator options per session | — (new) |
| **About** | Biography · Portrait photo · Testimonials | About + Testimonials (moved: testimonials render on `/about`) |
| **Inquiries** | Inbox (type, session, estimate) · link to Ponxia bookings if adopted | Contacts |
| **Settings** | Business details · Website text · Social links · SEO defaults · Booking settings | Site Settings |

**Result:** 8 entries, matching the brief's hypothesis. The menu is organised by *website area* (what Rushdi thinks about) rather than data type.

**Discoverability aids:**
- **"Edit this page"** links on the public site when logged in. This is a Could-have. The cookie is httpOnly, so it needs a small `/api/auth/me` check.
- **A "Where do I change…?" search** in the dashboard header that maps phrases to screens (e.g. "tagline" → Homepage → Hero). This is a Could-have and can be a static list.

## 2. Routine workflows — existing vs proposed

### O1. Upload photographs to a gallery

| | Steps |
|---|---|
| **Existing** | Galleries → gallery card **Albums** → album card **Photos** → **Add New Photos** → (optional title and description copied to *every* photo) → drop files → **Add New**. Gotchas: previews are not uploads; files from earlier drops are dropped; files over 5 MB are silently rejected; one failure orphans the batch; new photos are not used as the cover. |
| **Proposed** | **Portfolio → open gallery → drop photos anywhere on the page.** Upload starts at once, with a progress bar per file. Each photo appears in the grid as soon as it is saved. A summary follows: "18 saved · 2 failed (file too large; limit X MB) [Retry] [Remove]". |

Details:
- **Galleries with one album** (the default) show photos directly. The album layer appears only when a gallery has more than one album, as tabs ("Ceremony / Reception"). See D-23.
- **No text fields** in the upload flow. Captions and alt text can be edited later, per photo, from a small side panel.
- **First photo becomes the cover** automatically if the gallery has none.
- **New photos go first or last.** Owner preference, with "first" as the default. Order is editable.
- **File size** (to decide with the Cloudinary plan):
  - State the limit on the drop zone.
  - Reject oversize files visibly.
  - *Could:* resize in the browser above the limit (long edge about 4000 px, high-quality JPEG), with a note.
- **Leaving during an upload** shows a "You have uploads in progress" warning.

### O2. Create a gallery

| | Steps |
|---|---|
| **Existing** | Galleries → New gallery → Title\*, Description\* (required), Category (default **Other**, which is publicly hidden), cover, and "Highlight this gallery on the homepage" (no effect). Then open the gallery → New album → Title\* → then photos. |
| **Proposed** | Portfolio → **New gallery** → **Title** + **Category** (required; only visible categories offered; no "Other") → **Create & add photos**. This lands on the drop zone, with a default album created silently. |

- Optional fields: description, layout (Masonry / Portrait column / Wide), "Show on homepage".
- **Validation:** a gallery can't be saved without a category. Existing `other` galleries are flagged on the Overview ("4 galleries are not visible — choose a category").

### O3. Manage gallery contents

| Action | Existing | Proposed |
|---|---|---|
| Set cover | Heart icon "featured", which only works through the album → gallery chain. Editing the gallery freezes the computed cover. | **Set as cover** on any photo. The gallery shows "Cover: [thumb] · Use first photo". No freezing. |
| Reorder | Not possible | ▲/▼, "Move to top", "Move to end" (keyboard friendly, no new dependency; D-22). Drag-and-drop is a later enhancement. |
| Replace | Delete + upload | **Replace photo**: upload a new file into the same position, keeping the caption. The old file is detached, not destroyed. |
| Remove | Trash → confirm → removes the database record **and the Cloudinary file** | **Remove from gallery** (confirm). The file stays in the Photo library. **Delete permanently** lives only in the library and shows where the photo is still used. |
| Move | Not possible | "Move to gallery…" (Could) |
| Caption / alt | Batch title copied to all photos | Optional, per photo, from the side panel |

### O4. Categories (Portfolio → Categories)

- List: name, cover thumbnail, number of galleries, "In menu", "On homepage", order.
- Edit: name, intro text (shown on the category page), cover photo (pick from the category's galleries), order, visibility.
- Seeded with the requested set (D-06). Adding "Mini Sessions" later becomes a dashboard action.
- **Guardrail:** a category with galleries can't be deleted. Its galleries must be moved first.

### O5. Homepage (one screen, top to bottom in the same order as the public page)

| Section | Control | Field the site reads | Existing equivalent |
|---|---|---|---|
| Hero | **Photo**: pick from the library or upload (one photo). **Headline**. **Tagline**. Preview shows the exact crop. | `Hero.selectedPhoto` (new; migrated from the last item of `Hero.photos`), `Hero.title`, `Hero.subtitle` | Hero Banner (multi-photo list; admin preview shows the first, site shows the last) |
| Top strip | Ordered list of galleries marked "On homepage": add (picker), remove, ▲/▼. Shows "4 of max 6". | `Gallery.featured` (existing) + `Gallery.homeOrder` (new) | None (newest 5 galleries); `featured` switch unused |
| Selected Portfolio | Ordered list of categories with "On homepage" + cover per category | `Category.showOnHome`, `Category.homeOrder`, `Category.coverImage` | Hard-coded 4 tiles |
| Featured story | Pick one published story (dropdown with thumbnails) | `Stories.homeFeatured` (existing, exclusive) | Story board switch (still works there too, same field) |
| Sessions teaser | On/off + which sessions (up to 3) | `Session.showOnHome`, order | — |
| Section headings | Inline text fields next to each section ("Selected Portfolio", closing CTA text…) | `Settings.text.home.*` (new) | Hard-coded |

- **One save button** for the screen. It sends `PUT /api/homepage` (new aggregator; see §8), which updates all fields in one request and revalidates once.
- **On success** the screen says "Homepage updated — live now · View homepage".
- **Removing** something from the homepage only clears the flag. Galleries, photos and stories are never deleted from here.
- **Empty states:** "No galleries on the homepage yet — the strip is hidden until you add one". Never fall back to "newest" silently. If a fallback is wanted, it is an explicit toggle.

### O6. Stories and Our Approach

| | Steps |
|---|---|
| **Existing** | Stories → Add → title (≤50), location\*, category, headline description\* (50–500), supporting copy, notes, **3 required images** (featured1/2/3), other photos, homeFeatured → Publish. The layout is fixed. No draft or preview. |
| **Proposed** | Stories → **New story** (or **New Our Approach article**) → title → cover photo → **blocks** → **Preview** → **Publish**, or **Save draft**. |

- **Blocks** (D-10):
  - **Text**: paragraphs with bold, italic, link and sub-heading.
  - **Photo**: pick or upload, plus size (content / wide / full) and optional caption.
  - **Photos**: 2–6 photos, side by side or masonry.
  - **Quote**.
- Each block has ▲/▼, duplicate and delete. "+ Add block" sits between any two blocks.
- **Optional fields:** dek (introduction), location, date, related category or gallery, related session (for Our Approach).
- **Preview** opens the real public renderer inside an authenticated dashboard route, so the draft is never publicly reachable.
- **Status:** Draft or Published. The list shows a status chip and filters for Drafts.
- **Existing 3 stories:** keep working unchanged through the legacy template (a renderer fallback when `blocks` is empty). There is an optional "Convert to blocks" action that maps desc1/featured2/desc2/gallery/desc3 into blocks.
- **Editor choice:**
  - **Recommended:** a block list built with existing MUI components, plus a minimal safe formatter for text blocks. This means no new rich-text dependency, and the renderer stays a set of React components.
  - **Alternative:** Tiptap (mature, MIT), which supports inline images and rich text but adds a dependency and a JSON-to-HTML renderer.
  - **Decision:** D-10.

### O7. Biography and About

| | Steps |
|---|---|
| **Existing** | About → edit text (≤1000) and/or photo → Save. **Every save deletes the stored photo file from Cloudinary**, even when only the text changed (`About.jsx` resends `photos` → `api/about/route.js:26-34`). |
| **Proposed** | About → **Biography** (larger editor, paragraphs allowed) → Save → "Biography updated — live now". **Portrait photo** is a separate card with **Change photo**. The old photo is detached, never destroyed. **Testimonials** move here. |

- The teaser length on the homepage stays automatic (first ~200 characters, or an optional "short bio" field).
- **Acceptance:** after saving the text, the About photo URL is unchanged and still returns HTTP 200.

### O8. Sessions

- **List:** cover, name, from price, visible, on homepage, order (▲/▼).
- **Editor fields:**
  - Name\*, cover photo\*, summary\* (one line), description.
  - From price (optional; currency CAD; free text allowed such as "From $350" or "Contact for pricing").
  - Duration (optional).
  - What's included (list).
  - Preparation guidance (list), plus link to an Our Approach article.
  - Optional extras (name, optional price, note).
  - Related category (pulls a photo row).
  - **Booking:** mode = *Ponxia booking page* (paste URL) / *Inquiry form* (default) / *External link*. Embed on page: yes or no (only for Ponxia free booking pages).
  - Visible. Show on homepage.
- **Estimator configuration** (if D-12 is approved) lives inside each session:
  - Base price (number, used for the estimate).
  - Extras with prices.
  - Checklist items attached to the session or to individual extras.
  - Disclaimer text (editable default).
  - No global formula engine.

### O9. Website text and settings

- **Settings → Business details:** phone, display email, location, socials. These already exist and are reused.
- **Settings → Website text:** every heading and short text grouped by page (Home, Portfolio, Stories, Sessions, About, Contact, Footer). Each field shows its current text (defaults = today's hard-coded copy) and a "Reset to default" option.
  - The same fields also appear inline where they are most discoverable: homepage headings on the Homepage screen.
  - Both views edit the same field.
- **Settings → Booking:** global "Book a Session" destination (defaults to `/sessions`). Reuses the existing `Settings.bookingUrl` and `bookingActive`.
- **Inquiry recipient:** shown read-only ("Inquiries are delivered to rushdi.ashique@gmail.com") and configured server-side (D-15). Editing the display email does **not** silently change delivery.

### O10. Inquiries

- Existing inbox kept.
- **Added:** type (General / Consultation / Session), session name, estimate summary, and a "Saved — email delivery failed" badge when sending failed.
- If Ponxia is adopted, a card says "Bookings are managed in Ponxia [Open Ponxia]". No booking records are duplicated here.

## 3. Photo upload simplification — technical outline

```mermaid
sequenceDiagram
  participant U as Rushdi (browser)
  participant Q as Upload queue (DropZone v2)
  participant CL as Cloudinary
  participant API as /api/gallery/album/[id]/photos
  U->>Q: drop 20 files (any number of drops: queue accumulates)
  Q-->>U: thumbnails + state "Queued" (oversize marked "Too large" immediately)
  par 3 concurrent uploads
    Q->>CL: upload file (signed or unsigned preset)
    CL-->>Q: secure_url, public_id, width, height, bytes
    Q->>API: POST one photo {url, publicId, width, height}
    API-->>Q: saved photo (id, order)
    Q-->>U: state "Saved ✓" and photo appears in grid
  end
  Q-->>U: summary "18 saved · 2 failed [Retry]"
```

- **Save immediately.** Each Cloudinary success is saved to the database right away, so a later failure can never orphan earlier files (REL-02).
- **Upload direct to Cloudinary from the browser** (kept). Proxying uploads through Vercel functions would hit request-size limits for photographs.
  - Recommended hardening: switch from the unsigned preset to **signed uploads**, using a server signature endpoint. Anyone who knows the preset name can currently upload to the account.
- **Store metadata.** `publicId`, `width` and `height` are stored, enabling correct deletes, layout without shift, and responsive sizes (REL-08).
- **Reuse.** The same queue component serves galleries, story blocks, hero, session covers and the library.

## 4. Homepage control — single mechanism (HOME-01)

| Homepage area | Single source of truth | Order | Replace / remove |
|---|---|---|---|
| Hero | `Hero.selectedPhoto` + `title` + `subtitle` | — | Change photo / clear |
| Top strip | Galleries with `featured = true` | `homeOrder` | Add/remove flag; cover comes from the gallery's cover |
| Selected Portfolio | Categories with `showOnHome = true` | `homeOrder` | Add/remove flag; cover from `Category.coverImage` |
| Featured story | Story with `homeFeatured = true` (exclusive, existing) | — | Pick another / none |
| Sessions teaser | Sessions with `showOnHome = true` | `order` | Flag |
| Highlights | **Recommended: retire** (pending D-05). Existing records are kept read-only for migration into stories or sessions. If D-05 chooses "re-mount", this becomes one optional section with its own on/off switch and order. | — | — |

These flags also appear as switches on the gallery, category and story editors. They are the **same field**, so there is no second mechanism. The Homepage screen is simply the place where all of them are visible together with order.

## 5. Media reuse (MED-01)

**Problem verified:**
- Every feature stores raw URL strings: Gallery cover, ImageTable, Hero, About, Highlight, Story fields, and soon Session.
- Several routes delete Cloudinary files whenever a URL is removed or replaced:
  - hero PATCH;
  - highlight PUT and DELETE;
  - About PUT;
  - image, album and gallery DELETE;
  - story DELETE.
- Any reuse of the same file would therefore be dangerous.

**Recommended approach (Phase 2, lightweight, no DAM):**
1. **A `Media` collection** (new): `url`, `publicId`, `width`, `height`, `bytes`, `format`, optional `alt`, `createdAt`, `source`.
   - Every upload registers a Media record.
   - A one-off backfill registers existing URLs found in all collections.
2. **A photo picker** (MUI dialog) shared by Hero, story blocks, session cover, category cover and About.
   - Tabs: *This gallery / All galleries / Library / Upload new*.
   - Features keep storing the URL, so existing renderers and APIs are unchanged.
3. **Usage check:** `GET /api/media/usage?url=` scans the few collections that hold image URLs. The dataset is small, so no reference-count table is needed and nothing can drift out of sync.
4. **Deletion policy (D-03):**
   - All existing "delete from Cloudinary on update" side effects are removed in **Phase 1**.
   - Permanent deletion happens only from Portfolio → Photo library → **Delete permanently**. It shows "Used in: Homepage hero, Story 'X'" and is blocked or confirmed accordingly.
   - An "Unused photos" filter helps with occasional clean-up.
5. **Trade-off:** Cloudinary storage grows until Rushdi cleans up unused photos. That is acceptable at portfolio scale, and much better than accidental loss.

## 6. Preview and publishing behaviour

| Content | Model | What the owner sees |
|---|---|---|
| Photos, galleries, categories, homepage, sessions, about, settings, website text | **Save = live** | Toast "Live on your website" + **View on site**. The public page reflects the change on the next load (tags revalidated correctly). |
| Stories and Our Approach | **Draft → Preview → Publish** | Status chip. Preview in the dashboard uses the public renderer. Unpublish is possible. |
| Homepage | Save = live, plus a "what visitors will see" summary on the screen itself | Optional "Undo last save" (Could) |

**Cache correctness is part of the publishing contract (REL-05):**
- Every public fetch has a tag.
- Every mutation revalidates its tags (fix the `/strangers` fetch, settings and album creation).
- See `TECHNICAL_ARCHITECTURE_PLAN.md` §6.

## 7. Validation and error handling

- **Required fields** are limited to:
  - gallery title + category;
  - album title (only if more than one album);
  - story title + at least one block;
  - session name, cover and summary;
  - inquiry name, email and message.
- **Inline validation** with plain-language messages. The server validates the same rules, and errors map back to fields (the current `handleValidationError` returns message arrays; show them per field).
- **Uploads:** per-file state; retry; clear limits; no silent rejection.
- **Destructive actions** get a confirmation dialog that names the item and its consequence:
  - "Remove 3 photos from 'Mini Sessions'? The files stay in your library."
  - Permanent delete needs a second, explicit confirmation.
- **Network or server failure:**
  - Forms keep their values.
  - A banner offers Retry.
  - Story drafts autosave to the server every 30 s (Should). There is no localStorage; the project rules forbid it.
- **Loading indicators** are scoped to the element being saved, replacing today's full-screen loaders such as `FullScreenLoading` in `NextJsImage.jsx`.

## 8. Required data-model and API changes

All changes are **additive** (new optional fields or new collections with defaults). There is no destructive migration. Exact ownership is in `TECHNICAL_ARCHITECTURE_PLAN.md`.

| Model | Change | Why |
|---|---|---|
| `Gallery` | `description` → optional; + `order`, `homeOrder`, `slug`, `layout`. `featured` reused as "On homepage". `category` validated against Category slugs (Phase 2). | O2, O5, IA URLs |
| `Album` | + `order` | multi-album tabs order |
| `ImageTable` (photo) | + `order`, `publicId`, `width`, `height`, `bytes`, `alt`, `caption` | O3, REL-08, correct deletes |
| `Category` (new) | name, slug, intro, coverImage, order, showInMenu, showOnHome, homeOrder | O4, O5 |
| `Hero` | + `selectedPhoto` (backfilled from the last of `photos`) | O5, REL-09 |
| `Stories` | + `collection` (`stories`/`approach`), `status` (`draft`/`published`; existing = published), `blocks[]`, `dek`, `publishedAt`, `coverImage` (legacy uses `featured1`). Conditional validation: legacy required fields apply only when `blocks` is empty. | O6 |
| `Session` (new) | see O8 | O8 |
| `Media` (new) | see §5 | MED-01 |
| `Settings` | + `text` (nested keyed strings), `bookingDefault` | O9 |
| `Contact` | + `type`, `sessionSlug`, `estimate` (snapshot), `emailStatus` | O10, REL-07 |

| API | Change |
|---|---|
| `POST /api/gallery/album/[id]` | Accept single-photo saves with metadata; return the saved photo; set the cover if none |
| `PATCH …/order` (gallery photos, albums, galleries, categories, sessions) | Bulk order update |
| `PUT /api/homepage` (new) | Atomic update of hero selection + gallery/category/story/session flags and orders; one revalidation |
| `/api/categories`, `/api/sessions`, `/api/media`, `/api/media/usage` (new) | CRUD + usage |
| `/api/story` | Filters `collection`, `status`; drafts hidden from public GETs |
| `PUT /api/about`, `PATCH /api/home/hero/img`, highlight/image/album/gallery/story deletes | **Remove Cloudinary deletion side effects** (Phase 1) |
| `PUT /api/settings` | `revalidateTag("settings")` |
| `POST /api/send-mail` | Save first, escape, no CC, validation, throttle, typed inquiry (Phase 1) |
| `POST /api/cloudinary/sign` (new, Should) | Signed upload parameters |

## 9. Existing components to reuse

| Need | Reuse |
|---|---|
| Admin shell and nav | `components/Dashboard/Drawer/PersistentDrawerLeft.jsx`, `src/constants/index.js` (re-group items) |
| Theme | `src/libs/ThemeRegistry/*` |
| Section headers / empty states | `components/Dashboard/Layout/AdminSectionHeader.jsx`, `components/Shared/EmptyState/EmptyState.jsx` |
| Drop zone and uploader | `components/Shared/DropZone/DropZone.jsx`, `components/Shared/ImageUpload/ImageUpload.jsx` (fix accumulation, add queue states) |
| Photo grid in admin | `react-photo-album` (installed) + `NextJsImage.jsx` actions. Replace `PhotoLoader`'s full-size downloads with stored dimensions. |
| CRUD list pattern with order | `components/Dashboard/Highlights/HighlightsManager.jsx`, `Reviews/ReviewsManager.jsx` (templates for Sessions and Categories) |
| Gallery / album cards and dialogs | `GalleryAdminCard.jsx`, `AlbumAdminCard.jsx`, `components/Shared/Album/Album.jsx` |
| Story editor scaffolding | `app/(admin)/dashboard/stories/add/page.jsx` (fields, upload handling), `StoriesBoard.jsx` |
| Settings form | `app/(admin)/dashboard/settings/page.jsx` |
| Inbox | `app/(admin)/dashboard/contacts/page.jsx` |
| Overview checklist | `components/Dashboard/DashboardHomePage/DashboardHomePage.jsx` + `/api/admin/stats` |
| Toasts | `react-hot-toast` (installed) |

## 10. What we are deliberately not doing

- No headless CMS, page builder or WYSIWYG page layout.
- No workflow engine. Drafts exist only for long-form content.
- No second database. No new auth system.
- No flattening of the Gallery → Album → Photo model now. Albums are hidden in the UI when not needed (D-23).
- No drag-and-drop dependency in the first iteration.
