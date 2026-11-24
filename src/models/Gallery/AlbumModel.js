import mongoose from "mongoose";
import { previewModel } from "@/lib/server/previewModel";

const albumSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Album name is required"], maxLength: 300, trim: true },
    description: { type: String, maxLength: 500, default: "" },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    galleryId: { type: mongoose.Schema.Types.ObjectId, ref: "Gallery" },
    imageId: [{ type: mongoose.Schema.Types.ObjectId, ref: "ImageTable" }],
  },
  { timestamps: true }
);

albumSchema.index({ galleryId: 1, order: 1, createdAt: 1 });

const Album = mongoose.models.Album || mongoose.model("Album", albumSchema);

export default previewModel("Album", Album);
