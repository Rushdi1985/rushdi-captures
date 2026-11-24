# Information Architecture

> **Recommended** structure for review. Navigation placement is **not** a confirmed client decision (D-08).
>
> Verified constraints:
> - Current routes live under `/galleries`.
> - `GalleriesListing.jsx` already sends single-album galleries straight to their photos.
> - Stories are addressed by slug.

## 1. Proposed primary navigation

```
[ Rushdi Ashique ]   Home   Portfolio ▾   Stories ▾   About   Contact        ( Book a Session )
                             │             │
                             │             ├─ All Stories
                             │             └─ Our Approach
                             ├─ Portraits & Families
                             ├─ Events & Concert
                             ├─ Nature & Documentary
                             ├─ Maternity & Newborn
                             ├─ ─────────────
                             └─ Strangers — Street Portraits   (featured project)
```

- **Five text items**, exactly as requested (STR-01).
- **Book a Session** is a visually distinct button, not a sixth nav item. It goes to `/sessions`, where each session carries its own booking path. This keeps the requested nav while giving the main business action permanent visibility.
- **Dropdowns** (STR-02):
  - Portfolio lists the categories from the dashboard plus the Strangers project.
  - Stories lists All Stories and Our Approach.
  - On mobile the dropdowns become accordion rows inside the existing hamburger menu.
  - The parent label is itself a link (Portfolio → `/portfolio`), so the dropdown is never the only way in.

### Alternatives considered

| Option | Pros | Cons | Verdict |
|---|---|---|---|
| **A (recommended):** 5 items + Book a Session button → `/sessions` | Matches the request; booking always visible; no clutter | Sessions has no nav label of its own (reachable via button, homepage, footer, session links) | Recommended |
| B: Sessions as a 6th item | Explicit | Violates the requested 5-item nav; crowds mobile | Not recommended |
| C: Sessions under About ▾ ("About · Sessions") | Keeps 5 items | Hides the commercial offer one click deeper; About is about the person | Possible fallback |
| D: Sessions under Contact ▾ ("Contact · Sessions & Booking") | Groups "how to work with me" | Unusual; Contact usually means the form | Possible fallback |
| Our Approach as its own item | Visible | 6+ items | Not recommended; lives under Stories and is linked from Sessions |
| Strangers as a top-level item (today) | Visible | Breaks the 5-item rule | Move into the Portfolio dropdown as a featured project; also feature it on the homepage |

## 2. Page hierarchy and URLs

```mermaid
flowchart TD
  H["Home /"] --> P["Portfolio /portfolio"]
  H --> ST["Stories /stories"]
  H --> A["About /about"]
  H --> C["Contact /contact"]
  H --> SE["Sessions /sessions"]
  P --> CAT["Category /portfolio/[category]"]
  CAT --> G["Gallery /portfolio/[category]/[gallery]"]
  G --> AL["Album (only if gallery has >1 album)"]
  P --> STR["Strangers /strangers (featured project)"]
  ST --> S1["Story /stories/[slug]"]
  ST --> AP["Our Approach /stories/approach"]
  AP --> AP1["Article /stories/[slug]"]
  SE --> SD["Session /sessions/[slug]"]
  SD --> EST["Plan your session (estimator panel)"]
  SD --> BK{"Book"}
  BK -->|Ponxia ready| PX["Ponxia booking page (embed or link)"]
  BK -->|fallback| INQ["/contact?session=[slug] (inquiry)"]
  S1 -. "related" .-> G
  AP1 -. "linked from" .-> SD
```

| Page | Proposed URL | Current URL | Notes |
|---|---|---|---|
| Home | `/` | `/` | — |
| Portfolio landing | `/portfolio` | `/galleries` | Should-have: new route + 301 from `/galleries` (D-21). Phase 1 keeps `/galleries` and only renames labels. |
| Category | `/portfolio/[category]` | `/galleries?category=x` | Clean URL, crawlable |
| Gallery | `/portfolio/[category]/[gallery-slug]` | `/galleries/[galleryId]` and `/galleries/[galleryId]/[albumId]` | Needs an additive `Gallery.slug`. Old ID URLs redirect. Album level only shown for multi-album galleries. |
| Strangers | `/strangers` | `/strangers` | Keep. Also reachable as `/portfolio/strangers` (redirect). |
| Stories | `/stories` | `/stories` | Lists collection `stories` only |
| Our Approach | `/stories/approach` | — | Lists collection `approach`. Article URLs share `/stories/[slug]` (one renderer). |
| Story / article | `/stories/[slug]` | `/stories/[slug]` | Keep |
| Sessions | `/sessions` | — | New |
| Session detail | `/sessions/[slug]` | — | New. Holds the estimator and booking. |
| About | `/about` | `/about` | — |
| Contact | `/contact` (`?session=` / `?type=`) | `/contact` | Prefill from the session or estimator |

## 3. Portfolio categories (D-06)

**Requested** (Confirmed): Portraits & Families · Events & Concert · Nature & Documentary · Maternity & Newborn · plus the **Strangers / Street Portraits** project.

**Current enum** (Verified, `src/models/Gallery/GalleryModel.js:20-33`): `portraits, events, landscape, documentary, wedding, strangers, other`.

| Requested | Maps from existing | Action |
|---|---|---|
| Portraits & Families | `portraits` | keep slug, label exists |
| Events & Concert | `events` | keep |
| Nature & Documentary | `landscape` + `documentary` | **Decision:** merge into one category (slug `nature-documentary`) with a data migration of 2 values, or keep two and relabel |
| Maternity & Newborn | — | add `maternity` |
| Strangers / Street Portraits | `strangers` | keep; presented as a featured project, not a regular tile |
| (Wedding) | `wedding` | Not requested → hide from navigation and portfolio (keep data) unless Rushdi wants it |
| (Other) | `other` | Never a public dead end. Galleries must have a visible category. Existing `other` galleries are assigned during cleanup. |

**Recommendation:** categories become a small owner-editable collection (name, slug, cover photo, order, show in menu, show on homepage). Galleries reference the category slug, and the existing string field stays, so there is no structural migration. This makes future additions (e.g. "Mini Sessions") a dashboard action instead of a code change. Phase 1 only extends the enum; the editable collection lands in Phase 2.

### Relationships

```mermaid
erDiagram
  Category ||--o{ Gallery : "slug"
  Gallery ||--o{ Album : "albums (hidden when 1)"
  Album ||--o{ Photo : "ordered"
  Story }o--o{ Photo : "blocks reference photo URLs / media"
  Session }o--o| Photo : "cover"
  Homepage ||--o{ Gallery : "strip (featured + order)"
  Homepage ||--o{ Category : "selected portfolio (showOnHome + order)"
  Homepage ||--o| Story : "latest story (homeFeatured)"
```

*Photo* = existing `ImageTable`. *Homepage* = the existing `Hero` singleton + flags on Gallery, Category and Story (see `CMS_SIMPLIFICATION_PLAN.md` §4).

## 4. Stories structure

- One content type (`Stories` model), two **collections**:
  - `stories`: editorial, documentary, Strangers essays, behind the scenes;
  - `approach`: Our Approach articles.
  - Additive field `collection`, default `stories` (D-09).
- `category` remains optional for stories (links a story to a portfolio category for "related work").
- Story listing pages filter by collection. The article page is shared.
- Status `draft | published`. Only published items are listed, included in the sitemap, or reachable without a session.
- Suggested starter Our Approach topics (content, not code): preparing for a maternity session, newborn session safety and timing, what to wear, how the set is designed, natural posing, what to expect on the day. Rushdi writes them; we don't invent them.

## 5. Sessions

- Collection `Session` (new): name, slug, cover photo, summary, description, optional "from" price, duration, includes[], preparation[], extras[], booking mode + destination, related category, related Our Approach article, order, visible.
- `/sessions` lists the visible sessions in owner-defined order. Maternity can be pinned first by order (SES-03). No wedding packages unless requested.
- `/sessions/[slug]` shows details → optional "Plan your session" estimator → Book.

## 6. Contact, consultation and booking roles (D-14)

| Visitor intent | Entry point | Destination | System of record |
|---|---|---|---|
| General question, event or press inquiry | Contact (nav), footer | `/contact` form (type: General) | `Contact` collection + email |
| "Not sure which session" / free consultation | Sessions page, Home CTA "Schedule a free consultation" | **If Ponxia ready:** the "Free Consultation" Ponxia booking page. **Else:** `/contact?type=consultation`. | Ponxia, or `Contact` |
| Book a specific session | Session detail | That session's Ponxia booking page (embed or link). **Fallback:** `/contact?session=slug` with the estimate attached. | Ponxia, or `Contact` |

There is one inbox per system: inquiries in the dashboard, bookings in Ponxia. The site never stores booking records (avoids duplication; see `PONXIA_BOOKING_INTEGRATION.md`).

## 7. Booking entry points

1. Header button **Book a Session** → `/sessions`.
2. Homepage Sessions teaser and closing CTA.
3. Each session detail page (primary).
4. End of each gallery and story: the existing "Schedule a free consultation" CTAs, re-pointed to consultation booking or inquiry.
5. Our Approach articles → related session.
6. Footer.

## 8. Footer

Brand + tagline · Portfolio categories (from data) · Stories / Our Approach · Sessions · Contact details (from Settings) · socials (hidden when empty, instead of today's generic fallbacks: `Footer.jsx:27-43`) · copyright · attribution.

## 9. Admin information architecture

See `CMS_SIMPLIFICATION_PLAN.md` §1. In short, the sidebar is: Overview · Homepage · Portfolio · Stories · Sessions · About · Inquiries · Settings.
