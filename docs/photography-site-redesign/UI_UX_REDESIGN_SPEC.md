# UI/UX Redesign Specification

> This is a design specification for review. It is not implemented, and no production components have been created.
>
> **About the judgements here:** design calls are recommendations. They are marked as such and are not engineering facts.
>
> **What was checked in the code (verified):**
> - **Palette tokens.** The light "Option A" palette exists as CSS tokens: `--rc-bg #EAE4DB`, `--rc-accent #9E7A42`, `--rc-dark #24201A` and others (`src/app/globals.css:13-23`).
> - **Leftover dark styling.** About five component rules still hard-code the old dark `#111010`.
> - **No spacing tokens.** Spacing is hand-set per component. Project notes mention Fibonacci tokens (`--s5…--s144`, `--phi`), but they do not exist in the code.
> - **Fonts.** These load through `next/font`: Cormorant Garamond, Open Sans, and Poppins (Poppins is unused). Several CSS rules name fonts that never load or never match.

---

## 1. Visual direction

**A quiet photographic publication: warm paper, ink-dark type, and photographs given room to breathe.**

Think of a printed monograph or a small-press magazine, not an agency landing page. Each design choice should pass one test: *does this make the photograph look better, or does it compete with it?*

- **Recommended: keep the light warm-stone base** (D-17).
  - This is the existing Option A, and it was a finalised decision in project notes.
  - Warm paper flatters skin tones and the soft light of maternity, newborn and family work, which are the client's commercial priority.
  - `CLAUDE.md` still describes a dark site. That document is out of date and should be updated, not followed.
- **Recommended: a dark "gallery mode" for immersion.**
  - Use near-black backgrounds only where the photograph should fill your attention: the lightbox, the Strangers project, and optionally full-bleed story images.
  - The page stays light, and dark appears only while you are looking at a photo.
  - This replaces the current scattered `#111010` blocks.

### What the current design does well (keep)
- Large Garamond display type with italic second lines (`Banner`, `HomePortfolio` titles).
- CSS-columns masonry that preserves aspect ratios (`SingleGallery.css:165`).
- An editorial story template with full-bleed images and pull quotes.
- Restrained framer-motion fade-ups.
- A breadcrumb trail on album pages.

### Current weaknesses
- Stock photos in the strip and the portfolio (a data problem, but it ruins the impression).
- The homepage has six sections. Stats ("10+ / 200+ / 12") and repeated calls to action read as template filler.
- Several fonts are mixed together, and some headings fall back to a generic sans-serif (see the audit).
- Two visual systems coexist: dark blocks on light pages.
- Tiny 8–9 px labels, admitted in `RESPONSIVE_CHECKLIST.md`, hurt readability and accessibility.
- Images load at full size. They sometimes "pop in" and shift the layout.
- The navigation has six items plus a button, with no hierarchy.
- Category labels mismatch the client's categories (Wedding is shown; Maternity is missing).

## 2. Reference analysis

These are inspiration, not templates.

| Reference | What we observed | Take | Leave |
|---|---|---|---|
| nicolaschevallierphotography.com: the supplied `/s-projects-side-by-side` page is a **"How I work" process page** | The menu has Portfolio (sub-items Portraits, Food, Products, Events, Music), How I work, Blog, About and Contact. The process is split into short H2 steps, each one to three sentences, with small photos between steps and a single "Contact me" ending. | A simple nav with a Portfolio dropdown, and the process-page pattern. That pattern is exactly the model for **Our Approach** and session preparation pages: short sections, photos between them, one call to action. | Small thumbnails with filename alt text, a keyword-stuffed footer, and a text-led hero. Rushdi's work deserves a photograph-led hero. |
| nicolaschevallierphotography.com homepage | The hero is led by text. It is followed by category "See more" links, value statements, client pain points, testimonials, a "Book a session" prompt and a contact form. | Speak to client worries (what to wear, feeling camera-shy) on session pages. Use testimonials sparingly. | A long marketing-style homepage stack. |
| linktr.ee/ottawaphotographer.creations | Sessions appear as text-only buttons with no prices, images or descriptions. Booking goes to an external booking service (usesession.com). Weddings and regular sessions are handled by email. | Confirms the market pattern of an external booking page per session, the same model we propose for Ponxia. | The lack of imagery and detail. Rushdi's sessions should be editorial cards. |
| creationsbehindthelens.com | Services are stacked sections (Wedding, Family, Maternity, Studio), each with a heading, a short paragraph, an "Info" button and a row of photos. There are no prices. | A photo row per session is a good editorial device. | No prices or inclusions. The brief asks for an optional "from" price, what is included and preparation. |
| "Supplied example showing editorial-style session cards" (mentioned in the brief) | **Not available to us.** It was not in the repo or the conversation. | — | Share it for the design phase (open question). |

## 3. Typography (D-16)

| Option | Fit for Rushdi's work | Readability | Range | Verdict |
|---|---|---|---|---|
| **Cormorant Garamond + Manrope** | Classical, tender, timeless. Suits maternity, newborn and portrait work, and is still dignified for documentary work. Continuous with the current brand: Garamond is already the display face. | Manrope is a clear modern sans for body, UI and prices. Cormorant needs large sizes (it is fragile below about 20 px). | Garamond: 300–700 plus italics. Manrope: 200–800. | **Recommended** |
| Instrument Serif + Plus Jakarta Sans | Fashion and editorial chic, contemporary. | Good | Instrument Serif has only a regular weight (plus italic), which limits the heading hierarchy. | Good alternative if a more "magazine" feel is wanted. |
| Syne + Inter | Expressive and geometric, which suits a studio or agency. | Inter is excellent. | Syne's personality competes with soft maternity imagery. | Not recommended for this brand. |

**System (recommended).** Load both families through `next/font` with `variable` so the CSS references them reliably. Remove Open Sans, Poppins, Space Mono and Khand.

| Role | Face | Size (desktop / mobile) | Weight / style | Notes |
|---|---|---|---|---|
| Hero display | Cormorant | 96–120 / 48–56 px | 300; italic for the second line | letter-spacing 0.01em |
| Section heading (H2) | Cormorant | 48–64 / 34–40 px | 400 | |
| Sub-heading (H3), card titles | Cormorant | 28–32 / 24 px | 500 | |
| Eyebrow / label | Manrope | 12 px (never below 11 px) | 600, uppercase, 0.16em tracking | replaces the 8–9 px labels |
| Body | Manrope | 17 / 16 px, line-height 1.7 | 400 | max 68ch |
| Story body | Manrope | 18 / 17 px, line-height 1.8 | 400 | drop cap optional (Cormorant) |
| Pull quote | Cormorant | 32–40 / 26 px | 400 italic | |
| Navigation | Manrope | 14 px | 500, 0.04em | |
| Buttons | Manrope | 14 px | 600, 0.08em, uppercase | |
| Captions | Manrope | 13 px | 400, muted | |
| Price | Manrope | 20 px | 600, tabular numerals | "From $X CAD" (only if the owner supplies a price) |

## 4. Colour strategy

Keep the existing tokens and rationalise them into roles.

| Role | Token | Value (existing) | Use |
|---|---|---|---|
| Page | `--rc-bg` | #EAE4DB | default background |
| Surface | `--rc-surface` | #DDD5CA | cards, alternate sections |
| Ink | `--rc-text` | #201C16 | headings, body (check AA on `--rc-bg`) |
| Muted ink | `--rc-muted` | rgba(32,26,18,.48) | **Raise for body text:** at 0.48 alpha it likely fails AA for small text. Use about 0.68 or more for captions and body. To verify in Phase 3. |
| Accent | `--rc-accent` | #9E7A42 | links, primary button, focus ring. Use sparingly. |
| Gallery mode | `--rc-darkest` | #2C2318 (or near-black) | lightbox, Strangers, immersive sections |
| On-dark text | — | #F4EFE8 | text on gallery mode |

Rules:
- No new colours without a role.
- Photographs are never placed on a saturated colour.
- Every interactive element gets a visible focus ring.

## 5. Layout principles

- **Containers.**
  - Text content max 68ch.
  - Standard grid max 1320 px with 40 px gutters on desktop and 20 px on mobile.
  - Full-bleed for hero, feature images and gallery mode.
- **Spacing scale.** Introduce real tokens: `--space-1…9` = 4, 8, 12, 20, 32, 52, 84, 136, 220 px, which is roughly Fibonacci and matches the 21/34/55 px values already hand-coded. Section padding is `--space-8` on desktop and `--space-7` on mobile.
- **Image aspect-ratio rules.**
  - Never crop inside galleries. Masonry preserves each photo's native ratio.
  - Covers and cards use a fixed ratio per context: category tiles 4:5 (portrait-friendly), strip 3:4, session cards 4:5, story cover 3:2.
  - The owner picks a focal point only if needed (Could-have).
- **Reserve space.** Every image gets an aspect ratio from stored dimensions (or Cloudinary metadata), so the layout never shifts (REL-08).
- **Rhythm.** Alternate a full-bleed image moment with a text moment. Avoid three dense grids in a row.

## 6. Homepage structure (recommended)

1. **Hero.**
   - One owner-chosen photograph, full-bleed. It uses `priority` loading with responsive sizes.
   - Headline (name) and the tagline: "Preserving the fleeting: Professional storytelling for life's most resonant moments." (CNT-01; set through the dashboard).
   - Two links: View Portfolio · Book a Session.
2. **Strip.** 4–6 galleries marked "On homepage", in the owner's order. Each shows its cover with the title on hover or focus.
3. **Selected Portfolio.** The categories marked "On homepage", in order, each with an owner-chosen cover. Strangers can appear as a wide "featured project" tile.
4. **Featured Story.** The story marked Featured, shown as a split layout (image and excerpt).
5. **Sessions teaser.** Two or three visible sessions (maternity first if the owner orders it so) plus "All sessions".
6. **About teaser.** Portrait and the first lines of the bio. The stats are removed, or made editable and optional.
7. **Closing CTA.** Book a session / Ask a question.

Every section hides itself cleanly when it has no content. Never show placeholders or stock images.

## 7. Portfolio layouts

- **Portfolio landing.**
  - A title, then a short owner-editable intro.
  - Category tiles at 4:5, in two columns on desktop with the first tile larger, and one column on mobile.
  - Strangers appears as a distinct full-width "Project" band in gallery-mode colours.
- **Category page.**
  - Intro text (editable).
  - The galleries in a masonry of covers with titles.
  - Single-album galleries open straight to their photos.
- **Gallery page.**
  - A title block (title, optional short description, location and date if provided).
  - Masonry: 3 columns on desktop, 2 on tablet, 1–2 on mobile.
  - No per-photo text unless the owner adds a caption.
  - A quiet "Next gallery" link and a consultation CTA at the end.
- **One system, small presentation variants** (owner-selectable per gallery; default Masonry):
  - *Masonry* (default; mixed orientations).
  - *Portrait column*: a single centred column of large vertical frames for maternity, newborn and portrait sets.
  - *Wide*: two columns of landscape frames for nature, documentary and events.

  This is one template with three CSS layouts, not a hard-coded page per gallery (brief §8.4).
- **Strangers project.**
  - Gallery-mode background and portrait-first framing.
  - A two-column masonry on desktop and a single column on mobile.
  - Faces stay large.
  - Optional one-line captions (a first name, a city), entered only if the owner wants them.
  - An optional short essay at the top, linked to a Strangers story.

### Lightbox behaviour
- Uses yet-another-react-lightbox, which is already installed (verified).
- Gallery-mode background. Swipe on touch. Arrow keys, Esc and Tab are trapped. Pinch and double-tap zoom. Counter "7 / 24". Optional caption.
- Loads a screen-sized image, not the original. Preloads only the next and previous images.
- The URL hash updates (`#photo-7`) so a photo can be shared (Could-have).
- Focus returns to the clicked thumbnail on close.

## 8. Story layouts

- **Cover.** Full-bleed cover photo, title (no 50-character cap for block stories), optional dek, then date · location · reading time.
- **Body.** The blocks render in order:
  - *Text*: paragraphs with light formatting (bold, italic, links, sub-heading).
  - *Photo*: one image at content width, wide, or full-bleed, with an optional caption.
  - *Photos*: 2–3 side by side or a small masonry, opening the lightbox.
  - *Quote*: a pull quote.
- **Typography.** Story body at 18 px Manrope, 68ch measure, with generous space around images.
- **End.** Related gallery, next story, and "Work with me" CTA.
- **Our Approach articles** use the same layout with a calmer header (no full-bleed cover required), a "Related session" card, and a booking CTA.
- **Existing stories** (3 on v2) keep rendering through the current template until they are converted (backward compatible).

## 9. Sessions presentation

- **`/sessions`.**
  - An intro line, then session cards in the owner's order.
  - Each card: cover photo (4:5), name (Cormorant 28 px), one-line summary, "From $X" (only if provided), duration, and "View session →".
  - Two columns on desktop and one on mobile. This is an editorial look (generous whitespace, a row of photos on hover), not a shop grid.
- **`/sessions/[slug]`.**
  - Hero photo and title.
  - Then, in order: what the session is (text) → what's included (list) → duration · from price → preparation guidance (short list plus a link to the Our Approach article) → optional extras → **Plan your session** panel (if enabled) → Book.
  - A row of 3–6 photos from the related category.
- **Plan your session panel** (if approved).
  - Choose extras with checkboxes or steppers. A live **indicative** total shows with the line "Estimate only. Final quote confirmed after consultation."
  - A generated checklist ("What to bring") is built from the session and the chosen extras.
  - Buttons: "Book this session" and "Ask about this".
  - The selection travels to the inquiry form as a summary. It is not sent to Ponxia (see the Ponxia doc).

## 10. Navigation behaviour

- **Desktop.**
  - Transparent over the hero, then solid `--rc-bg` with a hairline border after scrolling. This is the current behaviour, kept.
  - Dropdowns open on hover with an intent delay and also on click. They are keyboard reachable: Enter or Space opens, arrow keys move, Esc closes. They use proper `aria-expanded`.
- **Mobile (below 768 px).**
  - The existing hamburger becomes a full-height sheet.
  - Accordion rows for Portfolio and Stories.
  - The Book a Session button is pinned at the bottom of the sheet.
- **Active state.** A thin accent underline. Category pages highlight Portfolio.

## 11. Responsive rules

- **Breakpoints.** Keep the existing ones: 1024, 768, 480 and 375 px.
- **Touch targets.** At least 44 px.
- **Type.** Never below 11 px. Body text at least 16 px.
- **Columns.** Masonry runs 3 → 2 → 1 (Strangers 2 → 1). Category tiles run 2 → 1.
- **Hero.** 85 vh on desktop and 70 vh on mobile, with the focal point kept (`object-position` from the stored focal point, or centre).
- **Tables.** Session inclusions stay as lists on mobile.

## 12. Motion guidelines

- Keep framer-motion, which is already used. Animate opacity and transforms only.
- **Fade-up** (20 px, 0.6 s, ease-out) on section entry, once per page.
- **Image reveal.** A soft opacity fade once the image has decoded (no blur-up flash), plus a clip reveal only for the hero.
- **Hover.** Images scale to 1.02 over 0.4 s inside cards, and captions fade in.
- **Page transitions.** A 0.3 s opacity cross-fade at most.
- **Never animate** layout or gallery scrolling. Never animate on every scroll tick, and never use parallax on photographs.
- **Reduced motion.** `prefers-reduced-motion: reduce` turns off all transforms and keeps instant opacity.
- **Performance.** Motion must not delay the LCP image. The hero image renders immediately, and only the text animates.

## 13. Accessibility principles

- **Alt text.**
  - Default to the gallery title and position ("Mini Sessions, photo 3 of 12").
  - The owner can add per-photo alt text without it being required.
  - Do not use the image *title* as alt text, which today puts "[MOCK]" in the alt attribute.
- **Contrast.** Every text-on-background pair meets WCAG 2.1 AA. Fix `--rc-muted` for body text.
- **Keyboard.** Navigation, dropdowns, lightbox, estimator and forms all work by keyboard. A skip link goes to the content.
- **Forms.**
  - Visible labels, not placeholders only.
  - Error messages tied to their fields.
  - A success state announced through `aria-live`.
  - A honeypot field hidden accessibly.
- **Language and landmarks.** `lang="en-CA"`, landmarks, and a correct heading order (one H1 per page).
- **Reduced motion.** Respected (§12).
- **Embedded booking frame.** Give it an accessible title. The Ponxia embed supports `data-title`.

## 14. Loading and empty states

- **Loading images.** Show a reserved-ratio block in `--rc-surface`, then a fade-in. No spinners on public pages.
- **Empty sections.** Hide them on public pages. In the dashboard, show a friendly prompt with the next action ("No galleries on the homepage yet. Choose galleries").
- **Errors.** Public pages fall back silently. The admin shows clear, specific messages ("3 of 20 photos failed: file too large (max X MB). Retry").

## 15. Component reuse assessment

| Area | Existing | Reuse? |
|---|---|---|
| Public sections | `components/Home/*`, `Portfolio/*` (plain CSS per component) | Yes: restyle using tokens, no rewrite |
| Masonry | CSS columns in `SingleGallery`, `StrangersGallery` | Yes |
| Lightbox | yet-another-react-lightbox (+ Zoom, Thumbnails, Captions plugins installed) | Yes |
| Motion | framer-motion | Yes |
| Images | `next/image` + Cloudinary loader (homepage only) | Extend to all public images |
| Admin UI | MUI v5 + existing admin theme | Yes. The admin keeps its own look. |
| New public components needed | Dropdown nav, session card and detail, estimator panel, story block renderers, category landing | New, but each is small |
