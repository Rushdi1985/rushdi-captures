import mongoose from "mongoose";
import { previewModel } from "@/lib/server/previewModel";

const heroSchema = new mongoose.Schema(
  {
    title: { type: String, maxLength: 80, default: "" },
    subtitle: { type: String, maxLength: 300, default: "" }, // the tagline
    ctaText: { type: String, maxLength: 60, default: "" },
    ctaLink: { type: String, maxLength: 200, default: "" },
    // The single photo shown on the homepage. Legacy data used the last item
    // of `photos`; the reader falls back to that when this is empty.
    selectedPhoto: { type: String, default: "" },
    focalPoint: { type: String, default: "center 35%" },
    photos: [{ type: String }],
  },
  { timestamps: true }
);

const Hero = mongoose.models.Hero || mongoose.model("Hero", heroSchema);
export default previewModel("Hero", Hero);
