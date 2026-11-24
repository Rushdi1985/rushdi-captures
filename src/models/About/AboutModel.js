import mongoose from "mongoose";
import { previewModel } from "@/lib/server/previewModel";

const aboutSchema = new mongoose.Schema(
  {
    text: { type: String, default: "", maxLength: [8000, "Biography max length is 8000"] },
    shortBio: { type: String, default: "", maxLength: 400 },
    photos: { type: String, default: "" }, // the About portrait (single URL)
    photoAlt: { type: String, default: "", maxLength: 200 },
    process: [
      {
        _id: false,
        title: { type: String, maxLength: 80 },
        text: { type: String, maxLength: 400 },
      },
    ],
    color: { type: String },
  },
  { timestamps: true }
);

const About = mongoose.models.About || mongoose.model("About", aboutSchema);
export default previewModel("About", About);
