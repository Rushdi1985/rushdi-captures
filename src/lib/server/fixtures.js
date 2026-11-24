// DEVELOPMENT FIXTURES — used only when DATA_MODE=fixtures (local preview,
// automated tests). Never written to any database and never used in production.
//
// Photos are real, already-public Cloudinary images from rushdicaptures.com,
// referenced read-only. Titles marked "(sample)" and all sample copy are
// placeholders for layout review, not client content. No prices here are real.

const C = "https://res.cloudinary.com/dvm47puto/image/upload";
const IMG = {
  hero: `${C}/v1793244096/fq70yf2xrfdwui7yvhpc.jpg`,
  about: `${C}/v1714096812/h82w15pwfbxoevoygrwz.jpg`,
  m1: `${C}/v1760669088/hnnymafo2w8xu85xuz9h.jpg`,
  m2: `${C}/v1760669089/afrzedcirhfbznnapldh.jpg`,
  m3: `${C}/v1760669090/zmxqxoqgfmaozdmfmswe.jpg`,
  m4: `${C}/v1760667880/tgk8n05gvlk8uwtkmykd.jpg`,
  m5: `${C}/v1760668276/di6sbezbepiz8p9c0nno.jpg`,
  c1: `${C}/v1714361149/e3rs8ncucetd6wtvc9mw.jpg`,
  c2: `${C}/v1714361152/lhqzlw5fhsb3khsvwie1.jpg`,
};

const L = { width: 2500, height: 1667 };
const P = { width: 1667, height: 2500 };
const D = (iso) => new Date(iso).toISOString();

let n = 0;
const photo = (album, url, dims = L, extra = {}) => ({
  _id: `p${(++n).toString().padStart(4, "0")}`,
  image: url,
  albumId: [album],
  order: n,
  featured: false,
  createdAt: D("2025-01-01"),
  ...dims,
  ...extra,
});

// Each gallery gets distinct photo records (same files reused for layout review).
const g = (id, title, category, createdAt, extra = {}) => ({
  _id: id,
  title,
  description: "",
  category,
  featured: false,
  homeOrder: null,
  coverImage: "",
  layout: "masonry",
  createdAt: D(createdAt),
  ...extra,
});

const galleries = [
  g("g1", "Mini Sessions", "other", "2023-11-17", { description: "Review preview: sample description. Real gallery text is written in the dashboard.", category: "portraits", featured: true, homeOrder: 0 }),
  g("g2", "Maternity (sample)", "maternity", "2025-05-10", { featured: true, homeOrder: 1, layout: "portrait" }),
  g("g3", "Concert night (sample)", "events", "2024-12-01", { featured: true, homeOrder: 2 }),
  g("g4", "Life in Chittagong Hill Tracts-Bangladesh", "documentary", "2023-11-17", { featured: true, homeOrder: 3, layout: "wide" }),
  g("g5", "Strangers — street portraits (sample)", "strangers", "2025-03-01", { layout: "portrait" }),
  g("g6", "Wedding-Couple-Engagements", "other", "2025-10-17"),
  // Seed/sample data — must never appear publicly:
  g("gmock", "Ottawa River — Four Seasons", "landscape", "2026-06-19", { description: "Seed sample [MOCK]", featured: true, homeOrder: 0 }),
];

const albums = [
  { _id: "a1", galleryId: "g1", title: "Summer Minis", order: 0, createdAt: D("2023-11-17") },
  { _id: "a1b", galleryId: "g1", title: "Cherry Blossom Couple Photo Shoot", order: 1, createdAt: D("2024-04-29") },
  { _id: "a2", galleryId: "g2", title: "Photos", order: 0, createdAt: D("2025-05-10") },
  { _id: "a3", galleryId: "g3", title: "Photos", order: 0, createdAt: D("2024-12-01") },
  { _id: "a4", galleryId: "g4", title: "Photos", order: 0, createdAt: D("2023-11-17") },
  { _id: "a5", galleryId: "g5", title: "Photos", order: 0, createdAt: D("2025-03-01") },
  { _id: "a6", galleryId: "g6", title: "Photos", order: 0, createdAt: D("2025-10-17") },
  { _id: "amock", galleryId: "gmock", title: "Golden Hour Series", description: "Golden Hour Series [MOCK]", order: 0 },
];

const photos = [
  photo("a1", IMG.m1, L, { featured: true }),
  photo("a1", IMG.m3, P),
  photo("a1", IMG.m4, L),
  photo("a1", IMG.m2, L),
  photo("a1b", IMG.c1, L, { featured: true }),
  photo("a1b", IMG.c2, L),
  photo("a2", IMG.m3, P, { featured: true }),
  photo("a2", IMG.m2, L),
  photo("a2", IMG.m5, L),
  photo("a3", IMG.hero, { width: 1024, height: 682 }, { featured: true }),
  photo("a3", IMG.m4, L),
  photo("a4", IMG.m5, L, { featured: true }),
  photo("a4", IMG.m1, L),
  photo("a4", IMG.c1, L),
  photo("a5", IMG.about, { width: 1200, height: 1600 }, { featured: true }),
  photo("a5", IMG.m3, P),
  photo("a5", IMG.c2, L),
  photo("a5", IMG.m2, L),
  photo("a6", IMG.c2, L, { featured: true }),
  photo("a6", IMG.c1, L),
  { _id: "pmock", image: "https://picsum.photos/seed/l1/1600/900", title: "[MOCK]", albumId: ["amock"], featured: true },
];
// Photo URLs must be unique per record in the real schema; samples add a hash.
photos.forEach((p, i) => {
  if (!p.image.includes("picsum")) p.image = `${p.image}#f${i}`;
});

const stories = [
  {
    _id: "s1",
    title: "Moments That Speak",
    slug: "moments-that-speak",
    section: "stories",
    status: "published",
    createdAt: D("2023-11-20"),
    publishedAt: D("2023-11-20"),
    location: "Ottawa",
    homeFeatured: true,
    // Legacy-format story (description1–3 / featured1–3): rendered through blocks.
    description1:
      "Review preview: sample text. This shows how an existing story looks in the new editorial layout; the real story text appears once the live content is connected.",
    description2:
      "A second paragraph sits between photographs. The owner can now insert photographs anywhere between paragraphs using the new story editor.",
    description3: "A closing paragraph.",
    featured1: IMG.m1,
    featured2: IMG.m4,
    featured3: IMG.m2,
    otherPhotos: [IMG.m3, IMG.m5],
  },
  {
    _id: "s2",
    title: "A block-based story (sample)",
    slug: "block-based-story-sample",
    section: "stories",
    status: "published",
    createdAt: D("2025-04-02"),
    publishedAt: D("2025-04-02"),
    location: "Ottawa",
    dek: "Sample: a story written with the new editor — headings, paragraphs, photographs and quotes in any order.",
    coverImage: IMG.c1,
    blocks: [
      { type: "text", text: "This **sample** shows the editorial reading layout. Paragraphs support *italic*, **bold** and [links](/portfolio)." },
      { type: "photo", url: IMG.c2, size: "wide", caption: "A wide photograph with a caption." },
      { type: "heading", text: "A sub-heading" },
      { type: "text", text: "Another paragraph follows the heading, then a pair of photographs." },
      { type: "photos", urls: [IMG.m3, IMG.m2], size: "wide", caption: "Two photographs side by side." },
      { type: "quote", text: "A pull quote can break up a long passage.", attribution: "Sample" },
      { type: "photo", url: IMG.m5, size: "full", caption: "" },
      { type: "text", text: "The closing paragraph." },
    ],
  },
  {
    _id: "s3",
    title: "Unpublished draft (sample)",
    slug: "unpublished-draft-sample",
    section: "stories",
    status: "draft",
    createdAt: D("2025-06-01"),
    blocks: [{ type: "text", text: "Drafts are never shown publicly." }],
  },
  {
    _id: "s4",
    title: "Preparing for a maternity session (sample)",
    slug: "preparing-for-a-maternity-session-sample",
    section: "approach",
    status: "published",
    createdAt: D("2025-05-20"),
    publishedAt: D("2025-05-20"),
    dek: "Placeholder Our Approach article — Rushdi will write the real guidance.",
    coverImage: IMG.m3,
    blocks: [
      { type: "text", text: "Sample text for layout review. Our Approach articles use the same editor as stories." },
      { type: "heading", text: "A section heading" },
      { type: "text", text: "Short sections with photographs between them keep guidance easy to read on a phone." },
      { type: "photo", url: IMG.m2, size: "content", caption: "" },
    ],
  },
  {
    _id: "s5",
    title: "How a session is planned (sample)",
    slug: "how-a-session-is-planned-sample",
    section: "approach",
    status: "published",
    createdAt: D("2025-05-21"),
    publishedAt: D("2025-05-21"),
    dek: "Placeholder Our Approach article.",
    coverImage: IMG.c2,
    blocks: [{ type: "text", text: "Sample text." }],
  },
  { _id: "smock", title: "Seed story", slug: "seed-story", status: "published", location: "Ottawa, ON [MOCK]", featured1: "https://picsum.photos/seed/x/10/10", createdAt: D("2026-06-19") },
];

const sessions = [
  {
    _id: "x1",
    name: "Maternity session (sample)",
    slug: "maternity-session-sample",
    coverImage: IMG.m3,
    summary: "Sample summary — session details are written by Rushdi in the dashboard.",
    description: "Sample description.\n\nSession descriptions support paragraphs.",
    priceLabel: "",
    duration: "",
    includes: ["Sample inclusion one", "Sample inclusion two"],
    preparation: ["Sample preparation note"],
    extras: [],
    estimator: { enabled: false, basePrice: null, currency: "CAD" },
    booking: { mode: "inquiry", url: "", embed: true },
    relatedCategory: "maternity",
    relatedArticle: "preparing-for-a-maternity-session-sample",
    order: 0,
    visible: true,
    showOnHome: true,
    isFixture: true,
  },
  {
    _id: "x2",
    name: "Pricing estimator example (sample)",
    slug: "estimator-test-session-sample",
    coverImage: IMG.c1,
    summary: "Example numbers to show how the estimator works — not real prices.",
    description: "Review preview: every amount on this page is an invented example to show how the estimator behaves. Rushdi sets real prices (or leaves them empty for “Request a quote”) in the dashboard.",
    priceLabel: "Example: from $100",
    duration: "About 1 hour (example)",
    includes: ["Test inclusion"],
    preparation: ["Bring a test item"],
    extras: [
      { id: "extra-a", name: "Test extra A", price: 25, maxQty: 1, checklist: ["Checklist item from extra A"] },
      { id: "extra-b", name: "Test extra B (per unit)", price: 10, maxQty: 5, checklist: [] },
      { id: "extra-c", name: "Test extra C (price on request)", price: null, maxQty: 1, checklist: [] },
    ],
    estimator: { enabled: true, basePrice: 100, currency: "CAD" },
    booking: { mode: "inquiry", url: "", embed: true },
    relatedCategory: "portraits",
    order: 1,
    visible: true,
    showOnHome: true,
    isFixture: true,
  },
  {
    _id: "x3",
    name: "Family session (sample)",
    slug: "family-session-sample",
    coverImage: IMG.c2,
    summary: "Sample summary.",
    description: "Sample description.",
    includes: [],
    preparation: [],
    extras: [],
    estimator: { enabled: false },
    booking: { mode: "inquiry" },
    relatedCategory: "portraits",
    order: 2,
    visible: true,
    showOnHome: true,
    isFixture: true,
  },
];

export const FIXTURES = {
  galleries,
  albums,
  photos,
  hero: {
    title: "Rushdi Ashique",
    subtitle: "Preserving the fleeting: Professional storytelling for life’s most resonant moments.",
    selectedPhoto: IMG.hero,
    focalPoint: "center 40%",
    photos: [IMG.hero],
  },
  about: {
    text:
      "Sample biography — in normal mode this is the biography Rushdi writes in Dashboard → About.\n\nThe About page supports several paragraphs and keeps the portrait unchanged when the text is edited.",
    shortBio: "Sample short biography used on the homepage.",
    photos: IMG.about,
    photoAlt: "Portrait of Rushdi Ashique",
    process: [
      { title: "Conversation", text: "Sample step text." },
      { title: "Planning", text: "Sample step text." },
      { title: "The session", text: "Sample step text." },
    ],
  },
  stories,
  settings: {
    phone: "+1 613 220 1165",
    email: "rushdi.ashique@gmail.com",
    location: "Ottawa, Ontario, Canada",
    instagram: "",
    facebook: "",
    bookingActive: true,
    text: {},
  },
  sessions,
  categories: [],
  reviews: [],
  highlights: [],
  users: [{ _id: "u-preview", username: "Preview", email: "preview@rushdicaptures.local", isAdmin: true }],
  contacts: [
    {
      _id: "c-sample-1",
      name: "Sample Visitor",
      email: "visitor@example.com",
      phone: "",
      type: "session",
      sessionSlug: "family-session-sample",
      subject: "Session request",
      message: "Sample inquiry — shows how messages appear in the dashboard.",
      estimateSummary: "",
      read: false,
      emailStatus: "sent",
      createdAt: D("2026-11-20"),
    },
    {
      _id: "c-sample-2",
      name: "Second Sample",
      email: "second@example.com",
      type: "consultation",
      subject: "Free consultation",
      message: "Sample message asking about a consultation.",
      read: true,
      emailStatus: "failed",
      createdAt: D("2026-11-12"),
    },
  ],
};
