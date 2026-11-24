import mongoose from "mongoose";
import { previewModel } from "@/lib/server/previewModel";

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxLength: 80 },
    slug: { type: String, required: true, trim: true, lowercase: true, unique: true, maxLength: 80 },
    subtitle: { type: String, default: "", maxLength: 120 },
    intro: { type: String, default: "", maxLength: 1500 },
    coverImage: { type: String, default: "" },
    order: { type: Number, default: 0 },
    showInMenu: { type: Boolean, default: true },
    showOnHome: { type: Boolean, default: false },
    homeOrder: { type: Number, default: 0 },
    isProject: { type: Boolean, default: false },
    accent: { type: String, default: "terracotta" },
  },
  { timestamps: true }
);

const Category = mongoose.models.Category || mongoose.model("Category", categorySchema);
export default previewModel("Category", Category);
