import mongoose from "mongoose";

const seriesSchema = new mongoose.Schema(
  {
    title: { type: String, maxlength: 100 },
    text: { type: String, maxlength: 100 },
    photos: [
      {
        type: String,
        max: 2,
        min: 2,
      },
    ],
    otherPhotos: [
      {
        type: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Series = mongoose.models.Series || mongoose.model("Series", seriesSchema);
export default Series;
