import mongoose from "mongoose";
import { previewModel } from "@/lib/server/previewModel";

// One photograph inside an album. Metadata fields are additive and optional,
// so legacy photos (URL only) keep working.
const imageTableSchema = new mongoose.Schema(
  {
    title: { type: String, default: "" },
    description: { type: String, default: "" },
    image: { type: String, unique: true, required: true },
    publicId: { type: String, default: "" },
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    bytes: { type: Number, default: null },
    alt: { type: String, default: "", maxLength: 300 },
    caption: { type: String, default: "", maxLength: 500 },
    order: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
    albumId: [{ type: mongoose.Types.ObjectId, ref: "Album" }],
  },
  { timestamps: true }
);

imageTableSchema.index({ albumId: 1, order: 1, createdAt: 1 });

const ImageTable = mongoose.models.ImageTable || mongoose.model("ImageTable", imageTableSchema);

export default previewModel("ImageTable", ImageTable);
