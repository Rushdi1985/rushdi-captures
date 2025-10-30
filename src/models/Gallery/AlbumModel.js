import mongoose from "mongoose";

const albumSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Album name is required"],
      maxLength: [300, "Album name max character length is 300"],
    },
    description: {
      type: String,
      maxLength: [500, "Description max character length is 500"],
    },
    featured: {
      type: Boolean,
      default: false,
      required: [true, "Featured is required"],
    },
    galleryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gallery",
    },
    imageId: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "ImageTable",
      },
    ],
  },
  {
    timestamps: true,
  }
);

albumSchema.index({ galleryId: 1, createdAt: -1 });
albumSchema.index({ featured: 1 });

const Album = mongoose.models.Album || mongoose.model("Album", albumSchema);

export default Album;
