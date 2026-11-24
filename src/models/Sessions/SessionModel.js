import mongoose from "mongoose";
import { previewModel } from "@/lib/server/previewModel";

const extraSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true, maxLength: 120 },
    price: { type: Number, default: null },
    note: { type: String, default: "", maxLength: 300 },
    maxQty: { type: Number, default: 1 },
    checklist: [{ type: String, maxLength: 200 }],
  },
  { _id: false }
);

const sessionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxLength: 120 },
    slug: { type: String, required: true, trim: true, lowercase: true, unique: true },
    coverImage: { type: String, default: "" },
    summary: { type: String, default: "", maxLength: 300 },
    description: { type: String, default: "", maxLength: 6000 },
    priceLabel: { type: String, default: "", maxLength: 80 }, // e.g. "From $350" — free text, optional
    duration: { type: String, default: "", maxLength: 80 },
    includes: [{ type: String, maxLength: 200 }],
    preparation: [{ type: String, maxLength: 200 }],
    extras: [extraSchema],
    estimator: {
      enabled: { type: Boolean, default: false },
      basePrice: { type: Number, default: null },
      currency: { type: String, default: "CAD" },
    },
    booking: {
      mode: { type: String, enum: ["inquiry", "ponxia", "external"], default: "inquiry" },
      url: { type: String, default: "" },
      embed: { type: Boolean, default: true },
    },
    relatedCategory: { type: String, default: "" },
    relatedArticle: { type: String, default: "" }, // story slug (Our Approach)
    order: { type: Number, default: 0 },
    visible: { type: Boolean, default: true },
    showOnHome: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Session = mongoose.models.Session || mongoose.model("Session", sessionSchema);
export default previewModel("Session", Session);
