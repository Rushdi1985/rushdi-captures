import mongoose from "mongoose";
import { previewModel } from "@/lib/server/previewModel";

// Additive evolution of the original schema. Existing documents stay valid:
// - `category` is a free slug validated by the API against Category data
//   (legacy enum values such as "landscape" are mapped at read time).
// - `description` is optional (it used to be mandatory).
// - `featured` now means "Show on homepage" and is read by the homepage.
const gallerySchema = new mongoose.Schema(
  {
    title: { type: String, maxLength: [300, "Title max length is 300"], required: true, trim: true },
    description: { type: String, maxLength: [2000, "Description max length is 2000"], default: "" },
    featured: { type: Boolean, default: false },
    homeOrder: { type: Number, default: null },
    category: { type: String, default: "other", trim: true, lowercase: true },
    coverImage: { type: String, default: "" },
    slug: { type: String, trim: true, lowercase: true },
    order: { type: Number, default: 0 },
    layout: { type: String, enum: ["masonry", "portrait", "wide"], default: "masonry" },
    albumId: [{ type: mongoose.Schema.Types.ObjectId, ref: "Album" }],
  },
  { timestamps: true }
);

gallerySchema.index({ createdAt: -1 });
gallerySchema.index({ featured: 1, homeOrder: 1 });
gallerySchema.index({ category: 1, order: 1 });
gallerySchema.index({ slug: 1 }, { unique: true, partialFilterExpression: { slug: { $type: "string" } } });

const Gallery = mongoose.models.Gallery || mongoose.model("Gallery", gallerySchema);

export default previewModel("Gallery", Gallery);
