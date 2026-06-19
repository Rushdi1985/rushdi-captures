# Responsive Audit — Public Site

Full responsive pass across all public components. Breakpoints standardized to:

| Token | Width | Target |
|---|---|---|
| `--bp-tablet` | 1024px | Tablet landscape |
| `--bp-mobile` | 768px | Tablet portrait / large phone |
| `--bp-small` | 480px | Phone landscape |
| `--bp-tiny` | 375px | Small phone |

## Pages / components verified

- [x] **Homepage** — all 6 sections stack correctly at 768px
  - [x] Banner — 70vh / H1 48px (38px @480), tagline 12px, CTAs stack, padding 21px
  - [x] ImageStrip — horizontal scroll-snap, 160px tall, scrollbar hidden on mobile
  - [x] HomePortfolio — 4→2 col @1024, header stacks @768, 1 col @480
  - [x] LatestSeries — 2-col → 1-col @768, image 280px
  - [x] HomeAbout — 2-col → 1-col @768, photo below text (order), stats gap 16px
  - [x] HomeContact — padding 55px 21px, title 36px @768
- [x] **/galleries** — category grid collapses (2col @1024/768, 1col @480, hero span reset), tabs scroll horizontally with hidden scrollbar, header stacks
- [x] **/galleries/[id]** (album list) — album grid 3→2→1, dark header stacks, breadcrumb 8px
- [x] **/galleries/[id]/[albumId]** (single gallery) — masonry 3→2→1 (900/500), stats bar wraps, nav center hidden @600, CTA stacks
- [x] **/stories** — masonry 3→2→1 (900/600), featured card stacks @768 (min-height 280, title 28px)
- [x] **/stories/[slug]** — hero 380px / meta wraps, opening 17px, pull-quote re-anchored to top border, body grid 1-col, gallery 1-col, end strip stacks @600, next-story + more-stories stack
- [x] **/about** — bio split stacks @768 (photo above text), how-it-works 1-col, stats gap/size @480, hero title 44→38px
- [x] **/contact** — 2-col → 1-col @768, info/form separated by border, hero 42px
- [x] **/strangers** — masonry 2→1 @600, hero padding/title @768, back button 8px @21px left
- [x] **404** — readable on all sizes (title 38px, padding 34px 21px @768)
- [x] **Navbar hamburger** — 3-bar icon animates to X, renders <768px, toggles `open` state, closes on link click / Escape / outside click, fixed menu z-index 99 with blur backdrop
- [x] **Footer** — 4-col → 2-col @1024/768 → 1-col @480, bottom row stacks & centers @480
- [x] No horizontal scroll at 375px — `box-sizing: border-box` global + `overflow-x: hidden` on body; no active fixed pixel widths >400px (only commented-out legacy values in SwiperSliderCard)

## Notes

- **Micro-labels (8–9px):** Decorative all-caps tracking labels (breadcrumbs, eyebrows,
  category numbers, back buttons) are kept at the explicit per-section design sizes
  (some intentionally 8px on mobile). These are non-essential editorial accents, not
  primary readable copy. Body text, nav links, form fields and titles all sit well
  above the 11px floor on mobile.
- **next.config.js:** Cloudinary custom loader (`f_auto,q_auto,w_auto`) — no fixed
  image widths forced; `next/image` scales fluidly.
- `npm run build` intentionally **not** run as part of this pass.
