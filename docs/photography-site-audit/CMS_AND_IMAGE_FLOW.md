# CMS and Image Flow

Everything here was observed in source ([CODE]) unless marked [RUNTIME]. The diagrams show only what exists.

---

## 1. Image upload process

```mermaid
sequenceDiagram
  participant A as Admin browser
  participant DZ as DropZone (react-dropzone)
  participant CL as Cloudinary (unsigned preset)
  participant API as Next API route
  participant DB as MongoDB
  A->>DZ: drop/select files (≤5 MB each, others silently rejected)
  DZ-->>A: previews (local blob URLs only, nothing uploaded)
  Note over DZ: parent receives ONLY the latest drop batch
  A->>A: click "Add New" / "Save"
  loop each file, sequentially
    A->>CL: POST /v1_1/{cloud}/auto/upload (file, upload_preset)
    CL-->>A: secure_url
  end
  Note over A,CL: any failure throws, earlier uploads stay orphaned in Cloudinary
  A->>API: JSON { image: [urls], title?, description?, featured? }
  API->>API: AuthUser(cookie "token")
  API->>DB: insert ImageTable docs, $push ids onto Album.imageId
  API->>API: revalidateTag(imageTable, album, gallery)
  API-->>A: 200 then router.refresh()
```

- Uploader: `src/components/Shared/ImageUpload/ImageUpload.jsx`. It uses `NEXT_PUBLIC_CLOUD_NAME` and `NEXT_PUBLIC_UPLOAD_PRESET`, uploads to `/auto/upload` and returns `secure_url`.
- DropZone: `src/components/Shared/DropZone/DropZone.jsx` (accept `image/*`, `maxSize` 5 MB, `multiple` prop).
- The same DropZone + uploader pair is used by Hero, Highlights, About, gallery cover, album photos, story images and story "other photos".
- Storage: only the Cloudinary **URL string** is stored. There is no public_id, width, height, alt or order field.
- Deletion: `src/libs/deleteFromCloudinary.js` derives the public_id from the last URL segment. That fails for foldered assets, and it does not invalidate the CDN.

## 2. Image storage and relationships

```mermaid
flowchart LR
  G["Gallery<br/>category, coverImage, featured"] -- albumId[] --> AL["Album<br/>featured"]
  AL -- imageId[] --> IM["ImageTable<br/>image URL unique, featured"]
  IM -- albumId[] --> AL
  AL -- galleryId --> G
  H["Hero.photos[]"]:::single
  AB["About.photos (1 URL)"]:::single
  HL["Highlight.image"]:::single
  ST["Stories.featured1..3 + otherPhotos[]"]:::single
  classDef single fill:#eee,stroke:#999
```

- **Images are not reusable entities.** Each feature stores its own URL strings. The only shared library is the Gallery→Album→ImageTable tree. A photo used in a story or highlight is a separate upload, and nothing references it across features.
- `ImageTable.albumId` is an array, but one image always belongs to one album. `ImageTable.image` is globally unique.

## 3. Gallery assignment and covers

- A photo always lives in **exactly one album of exactly one gallery**. To add photos, the client must first create a gallery (title and description required) and an album (title required).
- **Category** sits on the Gallery (default `other`). The public Portfolio overview and tabs **exclude `other`** (`GalleriesListing.jsx:38,60-68`).
- **Cover resolution** (`src/app/api/gallery/route.js:65-107`):

```mermaid
flowchart TD
  A["Gallery.coverImage set?"] -- yes --> C[use coverImage]
  A -- no --> B["first Album with featured=true"] --> D["its ImageTable with featured=true"] --> E[use that image URL]
  B -- none --> F[blank tile]
  D -- none --> F
```

  The admin edit dialog re-saves the computed cover into `coverImage`, which freezes it (Issue 2a).
- Album card image = that album's featured image (`api/gallery/album/route.js:78-89`). New photos are not auto-featured.

## 4. Highlights

Admin CRUD (`HighlightsManager.jsx` → `api/home/highlights`) on the `Highlight` collection (title, description, image required; CTA text/link; order). **The public component `HomeHighlights.jsx` is not mounted anywhere.** Highlights currently have no effect on the website, although the dashboard says "Featured work shown on the homepage".

## 5. Homepage image selection

```mermaid
flowchart LR
  subgraph Homepage
    B[Banner]:::ok
    S[ImageStrip]:::bad
    P[Selected Portfolio]:::bad
    L[Latest Story]:::ok
    AB[About teaser]:::ok
  end
  HERO[("Hero.photos (last)")] --> B
  GAL[("Galleries, createdAt desc")] -- first 5 --> S
  GAL -- "newest per hard-coded category" --> P
  STO[("Stories homeFeatured=true")] --> L
  ABOUT[("About.photos")] --> AB
  FEAT["Gallery.featured toggle"] -. not read .-> S
  HLT[("Highlights")] -. "not rendered" .-> NONE["no public section"]
  classDef ok fill:#e8f5e9,stroke:#4caf50
  classDef bad fill:#ffebee,stroke:#e53935
```

[RUNTIME] With the seed data present, all 9 strip and portfolio images resolve to `picsum.photos` URLs.

## 6. Preview, publishing and caching

- **No draft or preview model.** Every create or update is live as soon as the API call succeeds.
- Public pages export `dynamic = "force-dynamic"`, but in the installed Next 14.2.35 this does **not** bypass the fetch Data Cache. Freshness comes from each fetch's options plus `revalidateTag`:

| Service fetch | File | Cache option | Invalidated by | Assessment |
|---|---|---|---|---|
| `getHeroImage` | `service/homeService.js:4-17` | 3600 s, tag `hero` | Hero PATCH | OK |
| `getGalleries` | `service/storiesData.js:36-55` | 3600 s, tag `gallery` | gallery POST/PUT/DELETE, album PUT/DELETE, image POST/PUT/DELETE | **Album POST does not revalidate `gallery`** |
| `getAlbum` | `service/albumService.js:4-21` | 3600 s, tag `album` | album and image mutations | OK |
| `getImages` | `service/albumService.js:23-39` | 3600 s, tag `imageTable` | image mutations | OK |
| `getStrangersImages` | `service/albumService.js:41-47` | **none → cached indefinitely, no tag** | **nothing** | **Defect** |
| `getStories` | `service/homeService.js:33-58` | tag `story`, no TTL | story mutations | OK |
| `singleStory` | `service/storiesData.js:18-35` | 3600 s, tag `story` | story mutations | OK |
| `getFeaturedPortfolio` | `service/homeService.js:74-91` | 1 s, tag `story` | story mutations | OK |
| `getAbout` | `service/aboutService.js` | 1 s, tag `about` | About PUT | OK |
| `getHighlights` / `getHomeReviews` | `service/homeService.js:112-146` | 60 s + tags | their mutations | OK |
| `getSettings` | `service/settingsService.js` | 60 s, tag `settings` | **nothing** (PUT has no revalidate) | up to 60 s stale |

- Admin pages call the same services. Mutations then call `router.refresh()`.
- Whether Vercel's Data Cache survives redeploys, which would decide whether a redeploy clears the stale `/strangers` data, is **[UNVERIFIED]**.

## 7. Article / story management

- Model `src/models/Story/StoryModel.js` holds:
  - title (unique, ≤50) and slug (auto from title on `save`);
  - `description1` (50–500, required), `description2`, `description3`;
  - location (required);
  - `featured1`, `featured2`, `featured3` (all required);
  - `otherPhotos[]`;
  - `homeFeatured` (exclusive: `updateMany({}, {$set:{homeFeatured:false}})` before setting);
  - `category`.
- Layout is fixed in `SinglePortfolioHero.jsx`. There is no rich text and no per-paragraph image placement.
- Admin: `app/(admin)/dashboard/stories/add/page.jsx` (create, and edit via `?edit=slug`), board, and per-photo removal through `api/story/deleteOtherImages`.

## 8. Current limitations (consolidated)

1. Photos must sit inside Gallery → Album. The gallery description is mandatory. The uploader is 3 levels deep.
2. Images are plain URLs with no metadata (dimensions, alt, order, public_id) and no cross-feature reuse.
3. Homepage selection is implicit (newest), and the existing `featured` control is ignored.
4. Highlights have no public surface.
5. There is no ordering anywhere except Highlights and Reviews.
6. There is no draft or preview, and `/strangers` and settings have cache-invalidation gaps.
7. DropZone and uploader reliability defects (Issue 1 b–e). About save deletes its photo.
8. Public pages deliver original-size images outside `next/image`.
9. Most text (headings, section titles, stats, process steps) is hard-coded.
10. Story layout is a rigid template.
