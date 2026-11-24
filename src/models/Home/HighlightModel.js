import mongoose from "mongoose";
import { previewModel } from "@/lib/server/previewModel";

const highlightSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      maxLength: [150, "Title max length is 150"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      maxLength: [600, "Description max length is 600"],
    },
    image: {
      type: String,
      required: [true, "Image is required"],
    },
    ctaText: {
      type: String,
      default: "Read More",
      maxLength: [60, "CTA text max length is 60"],
    },
    ctaLink: {
      type: String,
      default: "/about",
      maxLength: [200, "CTA link max length is 200"],
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

highlightSchema.index({ order: 1, createdAt: 1 });

const Highlight =
  mongoose.models.Highlight || mongoose.model("Highlight", highlightSchema);

export default previewModel("Highlight", Highlight);
