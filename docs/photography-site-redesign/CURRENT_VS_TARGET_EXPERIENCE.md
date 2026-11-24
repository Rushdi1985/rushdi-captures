# Current vs Target Experience

Current behaviour is **verified** in code or on the live v2 site (see `docs/photography-site-audit/`). Proposed behaviour is a **recommendation**. Priority uses MoSCoW:
- **M** Must Have
- **S** Should Have
- **C** Could Have
- **D** Deferred / Not Recommended

## A. Photographer (dashboard) workflows

| User task | Current experience | Problem | Proposed experience | Existing code reusable? | Priority |
|---|---|---|---|---|---|
| Upload photos to a gallery | Galleries → gallery card → Albums → album → **Add New Photos** dialog → DropZone → Add New. The client instead uses Highlights (Title*, Description*, Image*). | Three levels deep. Previews look like uploads. Earlier drops lost. >5 MB silently rejected. One failure orphans the batch. Highlights form demands marketing copy. | Galleries → gallery → drop photos onto the page → per-file progress → photos appear in the grid. Failures listed with **Retry**. Size limit stated up front. No text required. | Yes: `DropZone`, `ImageUpload`, `ImageTable.jsx`, `POST /api/gallery/album/[id]` (fix and extend) | M |
| Create a gallery | Form: Title*, **Description\***, Category (default **Other**, hidden publicly), cover, a "highlight on homepage" switch that does nothing | Hidden by default. Mandatory description. Misleading switch. | Title + Category (required, chosen from visible categories). Description optional. Cover optional (defaults to first photo). "Show on homepage" toggle that really works. | Yes: `galleries/add/page.jsx`, `POST /api/gallery` | M |
| Find a gallery he created | Not on the public portfolio if category is `other` | Looks like "photos disappeared" | Every gallery appears under its category. Dashboard warns "Not visible: no category" if one exists. | Yes: `GalleriesListing.jsx` + API filter | M |
| Choose a gallery cover | Implicit chain (featured album → featured photo). Editing a gallery freezes the computed cover. | Old cover persists | "Set as cover" on any photo, or "Use first photo" (default). Cover changes immediately. | Yes: `NextJsImage.jsx` feature action, `GalleryAdminCard.jsx` | M |
| Reorder photos / galleries | Not possible | Can't curate | Up/down + "move to top" buttons (no new dependency). Drag-and-drop later if wanted. | Partly: pattern from Highlights/Reviews `order` | S |
| Replace a photo | Delete + re-upload; delete removes the Cloudinary file immediately | Risky; loses position | "Replace" keeps the position, uploads the new file, and detaches the old file without destroying it | New action on the existing image route | S |
| Remove a photo | Trash icon → confirm → DB delete + Cloudinary delete | Irreversible. A frozen cover elsewhere breaks. | "Remove from gallery" (reversible, file kept). "Delete permanently" only from the media library, after a "used in N places" check. | Yes: routes exist; policy change | M |
| Change hero photo | Hero Banner: upload one or more photos; admin preview shows the first, site shows the last | Confusing mismatch | Homepage → Hero: one hero photo (pick from library or upload), with a preview identical to the site | Yes: `HeroCloudinary.jsx`, `Hero` model | M |
| Change tagline | Hero Banner → "Subheading" | Hard to find | Homepage → Hero → **Tagline** | Yes (relabel + move) | M |
| Choose top strip photos | Not possible: shows the 5 newest galleries (currently all mock) | Fake photos; no control | Homepage → Top strip: ordered list of galleries marked "On homepage" (add, remove, reorder) | Yes: `ImageStrip.jsx`, `Gallery.featured` | M |
| Choose Selected Portfolio | Not possible: 4 hard-coded category tiles showing the newest gallery covers | Fake photos; no control | Homepage → Selected Portfolio: ordered categories, each with a chosen cover photo | Partly: `HomePortfolio.jsx`; categories become data | M (fix) / S (editor) |
| Manage Highlights | Full CRUD; the dashboard says "shown on the homepage"; nothing renders | Wasted effort; false promise | Retire (recommended, D-05), or re-mount as one optional homepage section | `HighlightsManager.jsx`, `HomeHighlights.jsx` | M (decide) |
| Feature a story on the homepage | Stories → "Feature on homepage" switch (exclusive) | Works, but lives in a different place from the other homepage controls | Same flag, also shown and editable from Homepage → Latest Story | Yes | S |
| Edit biography | About → Text. **Saving deletes the About photo from Cloudinary.** | Data loss | About → Biography → Save. The photo is untouched unless "Change photo" is used. | Yes: `About.jsx`, `PUT /api/about` (fix) | **M (critical)** |
| Edit headings / section titles | Not possible (hard-coded) | Developer dependency | Website Text, grouped by page (Home, Portfolio, Stories, About, Contact, Footer), with defaults = current copy | Partly: `Settings` model + Site Settings page | S |
| Edit contact details / socials | Site Settings (works); the email field doesn't change the form recipient | Misleading | Settings → Business details. The recipient is shown read-only ("Inquiries are delivered to …"), configured server-side. | Yes | M (clarify) |
| Write a story | Fixed template: title ≤50, desc1 50–500 required, desc2/3, **3 required images**, other photos | Can't place images between paragraphs; rigid limits | Stories → New → blocks (Text, Photo, Photos, Quote) → Preview (draft) → Publish | Partly: story page, model (additive `blocks`, `status`) | S (Phase 4) |
| Write an "Our Approach" article | Not possible | — | Same editor, "Collection: Our Approach" | Same as above | S |
| Manage sessions | Not possible (dead Services components only) | — | Sessions → list → edit (name, cover, summary, price from, duration, includes, preparation, extras, booking link) | New model; UI cloned from Highlights manager | S |
| Configure the calculator | Not possible | Pricing rules unknown | Within each session: base price + optional extras + checklist items. Estimator reads these. | New; depends on Sessions | C (blocked on data) |
| Read inquiries | Contacts inbox works (list, read, delete, mailto reply) | Submissions lost if email fails | Inquiries: same inbox + type (general / consultation / session) + selected session/estimate. Saved before sending. | Yes: `contacts/page.jsx`, `Contact` model | M (reliability) |
| Know whether a change is live | Mixed: toasts; some caches up to 60 min or indefinite | Doubt and repeated uploads | Every save shows "Live on your website" (or "Saved as draft") with a **View on site** link. Cache invalidation is correct. | Yes: toasts + tags | M |
| Remove fake seed content | Not possible from the UI except deleting galleries one by one | Fake photos on the homepage | One-off, approved cleanup (Phase 0/1). Seeding disabled against live DBs. | `scripts/seed-cleanup.js` (inspected) | M |

## B. Visitor workflows

| User task | Current experience | Problem | Proposed experience | Existing code reusable? | Priority |
|---|---|---|---|---|---|
| First impression (Home) | Real hero; strip and Selected Portfolio are **stock photos**; stats hard-coded; 6 sections | Undermines trust | Hero (one photograph + tagline) → curated strip → Selected Portfolio categories → featured Story → Sessions teaser → About teaser → contact/book | Yes: all sections exist (`components/Home/*`) | M (data) / S (redesign) |
| Browse portfolio | Category tiles (excluding `other`), tabs, filtered grid; Wedding visible; no Maternity | Requested categories not matched; real galleries hidden | Portfolio landing: requested categories + Strangers project. Category page lists its galleries. One-album galleries open directly. | Yes: `GalleriesListing.jsx`, `PublicAlbumList.jsx` | M |
| View a gallery | Masonry (3/2/1) + lightbox works; images are full originals (≈14.7 MB for 12 photos) | Slow on mobile; layout shift | Same layout, responsive Cloudinary sizes, reserved aspect ratios, lightbox with swipe, keyboard and zoom | Yes: `SingleGallery.jsx` | M (perf) |
| View Strangers | Dedicated page; shows cached mock portraits | Stale and fake | Dedicated portrait-first page fed by the Strangers gallery; invalidated on change | Yes: `StrangersGallery.jsx`, `/api/strangers` | M |
| Read a story | Fixed editorial template; ≈3 MB on mobile; no date on story page | Layout limits; weight | Block-rendered article (text, photos, captions, galleries); optimised images; date shown | Yes: `SinglePortfolioHero.jsx` sections become block renderers | S |
| Learn how sessions work | Hard-coded 3-step "How it works" on About | Not editable; not linked to sessions | Our Approach articles, linked from session pages ("How to prepare") | Story system | S |
| See sessions and prices | Not available | Must email to learn anything | Sessions page: editorial session cards → session detail (includes, duration, price from, preparation) | New | S |
| Estimate cost / preparation | Not available | — | "Plan your session" panel on the session page: pick extras → indicative total + checklist → Book / Inquire with selection attached | New | C |
| Book or inquire | "Book a Session" → contact form; recipient unverified; abuse possible | Unreliable lead capture | Book a Session → Sessions. Each session → Ponxia booking (embed or link) or the inquiry form prefilled with the session. General Contact stays for other inquiries. | Yes: `ContactForm.jsx`, `send-mail` (harden) | M (form) / S (Ponxia) |
| Navigate | 6 items + Book button; no dropdowns | Doesn't match the requested IA | Home · Portfolio ▾ · Stories ▾ · About · Contact + Book a Session | Yes: `Navbar.jsx` | S |
| Use on a phone | Responsive pass self-reported; images heavy | Slow | Verified 375/768 layouts; image budget met | Yes | M (perf) / S (QA) |
| Find contact details | Footer, Contact page, Home CTA (from Settings) | Production domain shows Dhaka details | Same; production moves to v2 | Yes | M (deploy) |
