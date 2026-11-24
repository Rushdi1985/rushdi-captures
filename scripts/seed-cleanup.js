/* eslint-disable no-console */
/**
 * Standalone cleanup script — removes ONLY mock data created by scripts/seed.js.
 *
 *   node scripts/seed-cleanup.js   (or: npm run seed:clean)
 *
 * Mock data is identified by the "[MOCK]" tag the seed script wrote:
 *   Gallery    -> description matches /\[MOCK\]/
 *   Album      -> belongs to a mock gallery (by galleryId)
 *   ImageTable -> title === "[MOCK]"
 *   Story      -> location matches /\[MOCK\]/
 *
 * Real data is never touched. Deletion runs in reverse dependency order
 * (images -> albums -> galleries) plus stories.
 *
 * Settings are intentionally left alone — the seed creates a single shared
 * settings doc only when none exists; it is not mock-only data.
 */

require("dotenv").config({ path: ".env.local" });
require("dotenv").config({ path: ".env" });

const mongoose = require("mongoose");

// Minimal schemas — only what cleanup needs, registered under the same model
// names so mongoose resolves the same collections as the application.
const Gallery =
  mongoose.models.Gallery ||
  mongoose.model(
    "Gallery",
    new mongoose.Schema({ description: String }, { strict: false })
  );
const Album =
  mongoose.models.Album ||
  mongoose.model(
    "Album",
    new mongoose.Schema(
      { galleryId: mongoose.Schema.Types.ObjectId },
      { strict: false }
    )
  );
const ImageTable =
  mongoose.models.ImageTable ||
  mongoose.model(
    "ImageTable",
    new mongoose.Schema({ title: String }, { strict: false })
  );
const Stories =
  mongoose.models.Stories ||
  mongoose.model(
    "Stories",
    new mongoose.Schema({ location: String }, { strict: false })
  );

async function main() {
  const { MONGODB_URI } = process.env;
  const dbName = process.env.MONGODB_DB_NAME || "photographyTestDb"; // matches connectToDb default

  if (!MONGODB_URI) {
    throw new Error(
      "MONGODB_URI is not defined. Add it to .env.local or .env before cleanup."
    );
  }

  require("./_guard").requireDbConfirmation(dbName);
  console.log(`Connecting to MongoDB (db: ${dbName})...`);
  await mongoose.connect(MONGODB_URI, { dbName, bufferCommands: false });
  console.log("Connected.\n");

  let imgResult = { deletedCount: 0 };
  let albResult = { deletedCount: 0 };
  let galResult = { deletedCount: 0 };
  let stoResult = { deletedCount: 0 };

  try {
    // Identify mock galleries
    const mockGalleries = await Gallery.find({ description: /\[MOCK\]/ });
    const mockGalleryIds = mockGalleries.map((g) => g._id);
    console.log(`Found ${mockGalleryIds.length} mock galleries.`);

    // Albums belonging to those galleries (so we don't rely on description alone)
    const mockAlbums = await Album.find({
      galleryId: { $in: mockGalleryIds },
    });
    const mockAlbumIds = mockAlbums.map((a) => a._id);
    console.log(`Found ${mockAlbumIds.length} mock albums.`);

    // Delete mock images. Catch both the title tag and any image still linked
    // to a mock album (belt-and-suspenders so no orphans are left behind).
    imgResult = await ImageTable.deleteMany({
      $or: [{ title: "[MOCK]" }, { albumId: { $in: mockAlbumIds } }],
    });

    // Delete mock albums
    albResult = await Album.deleteMany({ _id: { $in: mockAlbumIds } });

    // Delete mock galleries
    galResult = await Gallery.deleteMany({ description: /\[MOCK\]/ });

    // Delete mock stories
    stoResult = await Stories.deleteMany({ location: /\[MOCK\]/ });
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected.\n");
  }

  console.log("========== CLEANUP SUMMARY ==========");
  console.log(
    `Cleaned up: ${imgResult.deletedCount} images, ${albResult.deletedCount} albums, ${galResult.deletedCount} galleries, ${stoResult.deletedCount} stories`
  );
  console.log("=====================================");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("\nCLEANUP FAILED:", err);
    process.exit(1);
  });
