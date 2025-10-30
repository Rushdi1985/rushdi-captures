import mongoose from "mongoose";

const imageTableSchema = new mongoose.Schema(
  {
    title: {
      type: String,
    },
    description: {
      type: String,
    },
    image: {
      type: String,
      unique: true,
      required: true,
    },
    featured: {
      type: Boolean,
      default: false,
      required: true,
    },
    albumId: [
      {
        type: mongoose.Types.ObjectId,
        ref: "Album",
      },
    ],
  },
  {
    timestamps: true,
  }
);

imageTableSchema.index({ albumId: 1, featured: -1, createdAt: -1 });

const ImageTable =
  mongoose.models.ImageTable || mongoose.model("ImageTable", imageTableSchema);

export default ImageTable;
