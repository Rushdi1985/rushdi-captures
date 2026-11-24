import mongoose from "mongoose";
import { previewModel } from "@/lib/server/previewModel";

const reviewSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      maxLength: [150, "Title max length is 150"],
    },
    text: {
      type: String,
      required: [true, "Review text is required"],
      maxLength: [800, "Review max length is 800"],
    },
    order: {
      type: Number,
      default: 0,
    },
    authorName: {
      type: String,
      default: "",
      maxLength: [100, "Author name max 100 chars"],
    },
    authorRole: {
      type: String,
      default: "",
      maxLength: [100, "Role max 100 chars"],
      // e.g. "Wedding Client", "Portrait Session"
    },
    rating: {
      type: Number,
      default: 5,
      min: 1,
      max: 5,
    },
  },
  {
    timestamps: true,
  }
);

reviewSchema.index({ order: 1, createdAt: 1 });

const Review =
  mongoose.models.Review || mongoose.model("Review", reviewSchema);

export default previewModel("Review", Review);
