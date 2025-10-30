import mongoose from "mongoose";

const gallerySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      maxLength: [300, "Title max length is 300"],        
      required: true,
    },
    description: {
      type: String,
      maxLength: [500, "Description max length is 500"],        
      required: true,
    },
    featured: {
      type: Boolean,
      default: false,
      required: true,
    },
    albumId: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Album",
      },
    ],
  },
  {
    timestamps: true,
  }
);

gallerySchema.index({ createdAt: -1 });
gallerySchema.index({ featured: 1 });

const Gallery = mongoose.models.Gallery || mongoose.model("Gallery", gallerySchema);

export default Gallery;
