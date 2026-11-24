import mongoose from "mongoose";
import slugify from "slugify";
import { previewModel } from "@/lib/server/previewModel";

// Stories and Our Approach articles share this model (`section`; the plan
// called it `collection`, but that is a reserved Mongoose path name).
// New articles are written as ordered `blocks`; legacy stories keep their
// description1–3 / featured1–3 fields and still render (no migration needed).
const blockSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["heading", "text", "photo", "photos", "quote"], required: true },
    text: { type: String, default: "", maxLength: 10000 },
    url: { type: String, default: "" },
    urls: [{ type: String }],
    caption: { type: String, default: "", maxLength: 500 },
    alt: { type: String, default: "", maxLength: 300 },
    size: { type: String, enum: ["content", "wide", "full"], default: "content" },
    attribution: { type: String, default: "", maxLength: 200 },
  },
  { _id: false }
);

const storiesSchema = new mongoose.Schema(
  {
    title: { type: String, unique: true, maxLength: [140, "Title max length is 140"], required: [true, "Title is required"], trim: true },
    slug: { type: String, unique: true },
    section: { type: String, enum: ["stories", "approach"], default: "stories" },
    status: { type: String, enum: ["draft", "published"], default: "published" },
    publishedAt: { type: Date, default: null },
    dek: { type: String, default: "", maxLength: 600 },
    coverImage: { type: String, default: "" },
    blocks: { type: [blockSchema], default: [] },
    relatedSession: { type: String, default: "" },

    // Legacy template fields (optional now; validated in the API instead)
    description1: { type: String, maxLength: 5000, default: "" },
    description2: { type: String, default: "" },
    description3: { type: String, default: "" },
    location: { type: String, maxLength: 140, default: "" },
    featured1: { type: String, default: "" },
    featured2: { type: String, default: "" },
    featured3: { type: String, default: "" },
    otherPhotos: [{ type: String }],

    homeFeatured: { type: Boolean, default: false },
    category: { type: String, default: "other" },
  },
  { timestamps: true }
);

storiesSchema.pre("save", function (next) {
  if (this.isModified("title") || !this.slug) {
    this.slug = slugify(this.title, { lower: true, strict: true, trim: true, replacement: "-" });
  }
  if (this.status === "published" && !this.publishedAt) this.publishedAt = this.createdAt || new Date();
  next();
});

storiesSchema.index({ createdAt: -1 });
storiesSchema.index({ section: 1, status: 1, publishedAt: -1 });

function storyBeforeSave(doc) {
  if (!doc.slug && doc.title) doc.slug = slugify(doc.title, { lower: true, strict: true, trim: true, replacement: "-" });
  if (doc.status === "published" && !doc.publishedAt) doc.publishedAt = doc.createdAt || new Date();
}

const Stories = mongoose.models.Stories || mongoose.model("Stories", storiesSchema);
export default previewModel("Stories", Stories, { beforeSave: storyBeforeSave });
