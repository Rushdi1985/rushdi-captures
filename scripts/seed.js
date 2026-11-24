/* eslint-disable no-console */
/**
 * Standalone database seed script.
 *
 *   node scripts/seed.js   (or: npm run seed)
 *
 * - Connects directly to MongoDB via mongoose (NOT a Next.js route).
 * - Inserts mock galleries / albums / images / stories tagged with "[MOCK]".
 * - Backfills category + coverImage on existing real documents.
 * - Seeds a Settings singleton if none exists.
 *
 * Every document this script creates is tagged so scripts/seed-cleanup.js can
 * remove exactly (and only) the mock data:
 *   Gallery    -> description ends with " [MOCK]"
 *   Album      -> description ends with " [MOCK]"
 *   ImageTable -> title === "[MOCK]"
 *   Story      -> location ends with " [MOCK]"
 *
 * NOTE: the model files in src/models are ES modules and the project is
 * CommonJS, so they cannot be require()'d here. We declare matching schemas
 * inline and register them under the same model names so mongoose resolves the
 * identical collections (galleries, albums, imagetables, stories, settings).
 * No application files are imported or modified.
 */

// Load .env.local first (as documented), fall back to .env. dotenv does not
// override already-set vars, so .env.local wins when both exist.
require("dotenv").config({ path: ".env.local" });
require("dotenv").config({ path: ".env" });

const mongoose = require("mongoose");

const SEED_TAG = "mock-seed-v1";
const MOCK = " [MOCK]"; // appended to descriptions / locations

// ---------------------------------------------------------------------------
// Schemas (mirrors of src/models/* — kept in sync, not imported)
// ---------------------------------------------------------------------------
const gallerySchema = new mongoose.Schema(
  {
    title: { type: String, maxLength: 300, required: true },
    description: { type: String, maxLength: 500, required: true },
    featured: { type: Boolean, default: false, required: true },
    category: {
      type: String,
      enum: [
        "portraits",
        "events",
        "landscape",
        "documentary",
        "wedding",
        "strangers",
        "other",
      ],
      default: "other",
      required: true,
    },
    coverImage: { type: String, default: "" },
    albumId: [{ type: mongoose.Schema.Types.ObjectId, ref: "Album" }],
  },
  { timestamps: true }
);

const albumSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, maxLength: 300 },
    description: { type: String, maxLength: 500 },
    featured: { type: Boolean, default: false, required: true },
    galleryId: { type: mongoose.Schema.Types.ObjectId, ref: "Gallery" },
    imageId: [{ type: mongoose.Schema.Types.ObjectId, ref: "ImageTable" }],
  },
  { timestamps: true }
);

const imageTableSchema = new mongoose.Schema(
  {
    title: { type: String },
    description: { type: String },
    image: { type: String, unique: true, required: true },
    featured: { type: Boolean, default: false, required: true },
    albumId: [{ type: mongoose.Types.ObjectId, ref: "Album" }],
  },
  { timestamps: true }
);

const storiesSchema = new mongoose.Schema(
  {
    title: { type: String, unique: true, maxLength: 50, required: true },
    slug: { type: String, unique: true },
    description1: { type: String, minLength: 50, maxLength: 500, required: true },
    description2: { type: String },
    description3: { type: String },
    location: { type: String, maxLength: 100, required: true },
    featured1: { type: String, required: true },
    featured2: { type: String, required: true },
    featured3: { type: String, required: true },
    otherPhotos: [{ type: String }],
    homeFeatured: { type: Boolean, default: false, required: true },
    category: {
      type: String,
      enum: ["wedding", "portrait", "event", "documentary", "nature", "other"],
      default: "other",
    },
  },
  { timestamps: true }
);

const settingsSchema = new mongoose.Schema(
  {
    phone: { type: String, default: "+1 613 220 1165" },
    email: { type: String, default: "rushdi.ashique@gmail.com" },
    location: { type: String, default: "Ottawa, Ontario, Canada" },
    instagram: { type: String, default: "" },
    facebook: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    seoTitle: { type: String, default: "Rushdi Ashique — Ottawa Photographer" },
    seoDesc: {
      type: String,
      default: "Professional photographer based in Ottawa, Ontario.",
    },
    bookingUrl: { type: String, default: "" },
    bookingActive: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Gallery =
  mongoose.models.Gallery || mongoose.model("Gallery", gallerySchema);
const Album = mongoose.models.Album || mongoose.model("Album", albumSchema);
const ImageTable =
  mongoose.models.ImageTable || mongoose.model("ImageTable", imageTableSchema);
const Stories =
  mongoose.models.Stories || mongoose.model("Stories", storiesSchema);
const Settings =
  mongoose.models.Settings || mongoose.model("Settings", settingsSchema);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const pic = (seed, w, h) => `https://picsum.photos/seed/${seed}/${w}/${h}`;

// Build N image URLs for a given prefix using a per-prefix size.
const SIZES = {
  p: [1200, 800], // portraits
  l: [1600, 900], // landscape
  e: [1200, 800], // events / concert
  w: [1200, 900], // wedding
  d: [1200, 800], // documentary
  s: [800, 1000], // strangers
};

// imagesFor("p", 1, 8) -> [p1..p8] urls
const imagesFor = (prefix, from, to) => {
  const [w, h] = SIZES[prefix];
  const urls = [];
  for (let n = from; n <= to; n++) urls.push(pic(`${prefix}${n}`, w, h));
  return urls;
};

// ---------------------------------------------------------------------------
// Gallery seed definitions
//   Each album: { title, featured, images: [urls], coverIndex }
//   coverIndex marks the featured image (cover) within the album.
// ---------------------------------------------------------------------------
const GALLERY_DEFS = [
  {
    category: "portraits",
    title: "Portraits & Families — Ottawa 2024",
    description:
      "Natural light portrait sessions across Ottawa's most iconic locations.",
    albums: [
      {
        title: "Spring Sessions",
        featured: true,
        images: imagesFor("p", 1, 8),
        coverIndex: 0, // p1
      },
      {
        title: "Family Collection",
        featured: false,
        images: imagesFor("p", 9, 14),
        coverIndex: -1,
      },
    ],
  },
  {
    category: "portraits",
    title: "Studio Portraits 2024",
    description:
      "Studio sessions with controlled lighting and creative direction.",
    albums: [
      {
        title: "Studio Portraits",
        featured: true,
        images: imagesFor("p", 15, 22),
        coverIndex: 0, // p15
      },
    ],
  },
  {
    category: "events",
    title: "Warfaze × Opartheeb — Ottawa 2023",
    description:
      "An unforgettable night where Bangladeshi rock history met Ottawa's sound.",
    albums: [
      {
        title: "Main Show",
        featured: true,
        images: imagesFor("e", 1, 10),
        coverIndex: 0, // e1
      },
      {
        title: "Behind the Scenes",
        featured: false,
        images: imagesFor("e", 11, 16),
        coverIndex: -1,
      },
    ],
  },
  {
    category: "events",
    title: "Ottawa Music Festival 2024",
    description: "Three days of live music, captured from floor to stage.",
    albums: [
      {
        title: "Day One",
        featured: true,
        images: imagesFor("e", 17, 24),
        coverIndex: 0, // e17
      },
    ],
  },
  {
    category: "landscape",
    title: "Ottawa River — Four Seasons",
    description: "The Ottawa River and its surroundings through the seasons.",
    albums: [
      {
        title: "Golden Hour Series",
        featured: true,
        images: imagesFor("l", 1, 8),
        coverIndex: 0, // l1
      },
    ],
  },
  {
    category: "landscape",
    title: "Gatineau Hills — Autumn 2024",
    description: "The Gatineau Hills ablaze with autumn colour.",
    albums: [
      {
        title: "Autumn Collection",
        featured: true,
        images: imagesFor("l", 9, 16),
        coverIndex: 0, // l9
      },
    ],
  },
  {
    category: "documentary",
    title: "Life in the Chittagong Hill Tracts",
    description:
      "A documentary journey through the landscapes and communities of Bangladesh.",
    albums: [
      {
        title: "Landscapes & Daily Life",
        featured: true,
        images: imagesFor("d", 1, 8),
        coverIndex: 0, // d1
      },
      {
        title: "Faces of CHT",
        featured: false,
        images: imagesFor("d", 9, 14),
        coverIndex: -1,
      },
    ],
  },
  {
    category: "wedding",
    title: "Lubaba & Richard — Wedding 2024",
    description: "A beautiful fusion of cultures, faith, and love in Ottawa.",
    albums: [
      {
        title: "Ceremony",
        featured: true,
        images: imagesFor("w", 1, 10),
        coverIndex: 0, // w1
      },
      {
        title: "Reception",
        featured: false,
        images: imagesFor("w", 11, 18),
        coverIndex: -1,
      },
    ],
  },
  {
    category: "wedding",
    title: "Sarah & James — Engagement Session",
    description: "A golden hour engagement session at Parliament Hill.",
    albums: [
      {
        title: "Parliament Hill",
        featured: true,
        images: imagesFor("w", 19, 26),
        coverIndex: 0, // w19
      },
    ],
  },
  {
    category: "strangers",
    title: "Strangers — Ottawa Street Portraits",
    description: "Candid encounters with strangers on the streets of Ottawa.",
    albums: [
      {
        title: "Street Series 2024",
        featured: true,
        images: imagesFor("s", 1, 12),
        coverIndex: 0, // s1
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Story seed definitions
// ---------------------------------------------------------------------------
const STORY_DEFS = [
  {
    title: "Lubaba & Richard — A Celebration of Love",
    slug: "lubaba-and-richard-a-celebration-of-love",
    category: "wedding",
    homeFeatured: true,
    description1:
      "A beautiful fusion of cultures, faith, and heartfelt emotion. Lubaba and Richard's wedding was a testament to the power of love across borders — every glance, every smile, every tear preserved with warmth and authenticity.",
    description2:
      "The light that evening was extraordinary — that particular quality of late summer gold that makes every frame feel like it was waiting to be taken. The Parliament Hill ceremony was followed by a reception that lasted well into the night.",
    description3:
      "What made this session extraordinary was not the locations — beautiful as they were — but the ease between these two people. In ten years of photography, some couples are simply meant to be documented.",
    featured1: pic("hero1", 1600, 900),
    featured2: pic("hero2", 1200, 800),
    featured3: pic("hero3", 1200, 800),
    otherPhotos: [4, 5, 6, 7, 8].map((n) => pic(`hero${n}`, 1200, 800)),
  },
  {
    title: "Warfaze x Opartheeb — A Night of Power and Legacy",
    slug: "warfaze-x-opartheeb-a-night-of-power-and-legacy",
    category: "event",
    homeFeatured: false,
    description1:
      "An unforgettable night where Bangladeshi rock history met Ottawa's homegrown sound. Legendary band Warfaze took to the stage with Opartheeb in a collaboration that had been years in the making.",
    description2:
      "Shooting a concert is about anticipating the moment — reading the performer's body, tracking the light, knowing when the shutter needs to fire. This show demanded every skill I had.",
    description3:
      "The images from that night feel electric even in still form. The radial stage lights, the drummer silhouetted against the crowd — these are photographs I am genuinely proud of.",
    featured1: pic("ev1", 1600, 900),
    featured2: pic("ev2", 1200, 800),
    featured3: pic("ev3", 1200, 800),
    otherPhotos: [4, 5, 6, 7, 8].map((n) => pic(`ev${n}`, 1200, 800)),
  },
  {
    title: "Moments That Speak — A Portrait Series",
    slug: "moments-that-speak",
    category: "portrait",
    homeFeatured: false,
    description1:
      "Tender anticipation and radiant beginnings — whether celebrating new life or a new chapter together, these sessions are about capturing the quieter moments of joy that define who we are.",
    description2:
      "A maternity session with two very opinionated dogs, an engagement shoot that turned into an impromptu dance session in the rain — the best portrait work happens when the camera disappears.",
    description3:
      "These portraits are proof that the most powerful photographs come from authentic connection, not direction.",
    featured1: pic("por1", 1600, 900),
    featured2: pic("por2", 1200, 800),
    featured3: pic("por3", 1200, 800),
    otherPhotos: [4, 5, 6, 7].map((n) => pic(`por${n}`, 1200, 800)),
  },
];

// ---------------------------------------------------------------------------
// Backfill keyword matchers
// ---------------------------------------------------------------------------
const has = (title, words) => {
  const t = (title || "").toLowerCase();
  return words.some((w) => t.includes(w));
};

const galleryCategoryFromTitle = (title) => {
  if (has(title, ["portrait", "family", "families"])) return "portraits";
  if (has(title, ["event", "concert", "music", "warfaze"])) return "events";
  if (has(title, ["nature", "landscape", "mountain", "river", "cht"]))
    return "landscape";
  if (has(title, ["documentary", "street", "travel"])) return "documentary";
  if (has(title, ["wedding", "engagement", "bride"])) return "wedding";
  if (has(title, ["stranger"])) return "strangers";
  return "other";
};

const storyCategoryFromTitle = (title) => {
  if (has(title, ["wedding", "celebration", "richard", "lubaba"]))
    return "wedding";
  if (has(title, ["portrait", "family", "families", "moment"]))
    return "portrait";
  if (has(title, ["warfaze", "concert", "music", "festival", "night"]))
    return "event";
  if (has(title, ["cht", "chittagong", "documentary", "life"]))
    return "documentary";
  if (has(title, ["nature", "landscape", "mountain"])) return "nature";
  return null; // no match -> leave unchanged
};

// ---------------------------------------------------------------------------
// Seed routines
// ---------------------------------------------------------------------------
async function seedGalleries(summary) {
  console.log("Seeding galleries...");

  for (const def of GALLERY_DEFS) {
    // 1. Gallery shell (cover filled in after we know the featured image URL)
    const gallery = await Gallery.create({
      title: def.title,
      description: def.description + MOCK,
      featured: false,
      category: def.category,
      coverImage: "",
      albumId: [],
    });
    summary.galleries++;

    const albumIds = [];
    let galleryCover = "";

    for (const albumDef of def.albums) {
      // 2. Album
      const album = await Album.create({
        title: albumDef.title,
        description: `${albumDef.title}${MOCK}`,
        featured: albumDef.featured,
        galleryId: gallery._id,
        imageId: [],
      });
      summary.albums++;
      albumIds.push(album._id);

      // 3. Images for this album
      const imageDocs = [];
      for (let i = 0; i < albumDef.images.length; i++) {
        const img = await ImageTable.create({
          title: "[MOCK]",
          description: SEED_TAG,
          image: albumDef.images[i],
          featured: i === albumDef.coverIndex,
          albumId: [album._id],
        });
        summary.images++;
        imageDocs.push(img);

        // Cover of a featured album's featured image becomes the gallery cover
        if (albumDef.featured && i === albumDef.coverIndex) {
          galleryCover = img.image;
        }
      }

      // 4. Link images back onto the album
      album.imageId = imageDocs.map((d) => d._id);
      await album.save();
    }

    // 5. Link albums + cover onto the gallery
    gallery.albumId = albumIds;
    gallery.coverImage = galleryCover;
    await gallery.save();

    console.log(`  ✓ ${def.title} (${def.category}) — cover ${galleryCover}`);
  }
}

async function seedStories(summary) {
  const existing = await Stories.countDocuments();
  if (existing >= 3) {
    console.log(
      `Seeding stories... skipped (DB already has ${existing} stories).`
    );
    summary.storiesSkipped = true;
    return;
  }

  console.log("Seeding stories...");
  for (const def of STORY_DEFS) {
    await Stories.create({
      title: def.title,
      slug: def.slug,
      category: def.category,
      homeFeatured: def.homeFeatured,
      description1: def.description1,
      description2: def.description2,
      description3: def.description3,
      location: `Ottawa, ON${MOCK}`,
      featured1: def.featured1,
      featured2: def.featured2,
      featured3: def.featured3,
      otherPhotos: def.otherPhotos,
    });
    summary.stories++;
    console.log(`  ✓ ${def.title} (${def.category})`);
  }
}

async function backfillGalleries(summary) {
  console.log("Backfilling existing gallery categories + covers...");

  // Category backfill — only galleries currently 'other'
  const others = await Gallery.find({ category: "other" });
  for (const g of others) {
    const cat = galleryCategoryFromTitle(g.title);
    if (cat !== "other") {
      g.category = cat;
      await g.save();
      summary.galleryCategoriesBackfilled++;
    }
  }

  // Cover backfill — any gallery with an empty coverImage
  const noCover = await Gallery.find({
    $or: [{ coverImage: "" }, { coverImage: { $exists: false } }, { coverImage: null }],
  });
  for (const g of noCover) {
    const populated = await Gallery.findById(g._id).populate({
      path: "albumId",
      match: { featured: true },
      options: { limit: 1 },
      populate: {
        path: "imageId",
        match: { featured: true },
        options: { limit: 1 },
      },
    });

    const album = populated?.albumId?.[0];
    const image = album?.imageId?.[0];
    if (image?.image) {
      g.coverImage = image.image;
      await g.save();
      summary.galleryCoversBackfilled++;
    }
  }
}

async function backfillStories(summary) {
  console.log("Backfilling existing story categories...");
  const others = await Stories.find({ category: "other" });
  for (const s of others) {
    const cat = storyCategoryFromTitle(s.title);
    if (cat) {
      s.category = cat;
      await s.save();
      summary.storyCategoriesBackfilled++;
    }
  }
}

async function seedSettings(summary) {
  console.log("Checking settings...");
  const existing = await Settings.findOne();
  if (existing) {
    summary.settings = "already existed";
    return;
  }
  await Settings.create({
    phone: "+1 613 220 1165",
    email: "rushdi.ashique@gmail.com",
    location: "Ottawa, Ontario, Canada",
    instagram: "https://instagram.com/rushdicaptures",
    facebook: "https://facebook.com/rushdicaptures",
    linkedin: "",
    seoTitle: "Rushdi Ashique — Ottawa Photographer",
    seoDesc:
      "Professional photographer based in Ottawa, Ontario. Portraits, events, nature, and documentary photography.",
    bookingUrl: "",
    bookingActive: false,
  });
  summary.settings = "created";
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  const { MONGODB_URI } = process.env;
  const dbName = process.env.MONGODB_DB_NAME || "photographyTestDb"; // matches connectToDb default

  if (!MONGODB_URI) {
    throw new Error(
      "MONGODB_URI is not defined. Add it to .env.local or .env before seeding."
    );
  }

  const summary = {
    galleries: 0,
    albums: 0,
    images: 0,
    stories: 0,
    storiesSkipped: false,
    galleryCategoriesBackfilled: 0,
    galleryCoversBackfilled: 0,
    storyCategoriesBackfilled: 0,
    settings: "unknown",
  };

  require("./_guard").requireDbConfirmation(dbName);
  console.log(`Connecting to MongoDB (db: ${dbName})...`);
  await mongoose.connect(MONGODB_URI, { dbName, bufferCommands: false });
  console.log("Connected.\n");

  try {
    await seedGalleries(summary);
    await seedStories(summary);
    await backfillGalleries(summary);
    await backfillStories(summary);
    await seedSettings(summary);
  } finally {
    await mongoose.disconnect();
    console.log("\nDisconnected.");
  }

  console.log("\n========== SEED SUMMARY ==========");
  console.log(
    `Created:    ${summary.galleries} galleries, ${summary.albums} albums, ${summary.images} images, ${summary.stories} stories` +
      (summary.storiesSkipped ? " (stories skipped — already had 3+)" : "")
  );
  console.log(
    `Backfilled: ${summary.galleryCategoriesBackfilled} gallery categories, ${summary.galleryCoversBackfilled} gallery covers, ${summary.storyCategoriesBackfilled} story categories`
  );
  console.log(`Settings:   ${summary.settings}`);
  console.log("==================================");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("\nSEED FAILED:", err);
    process.exit(1);
  });
