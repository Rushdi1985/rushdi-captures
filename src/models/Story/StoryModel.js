import mongoose from "mongoose";
import slugify from "slugify";

const storiesSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      unique: true,
      maxLength: [50, "Title max length is 50"],
      required: [true, "Title is required"],
    },
    slug: {
      type: String,
      unique: true,
    },
    description1: {
      type: String,
      minLength: [50, "Description min length is 50"],
      maxLength: [500, "Description max length is 500"],
      required: [true, "Description is required"],
    },
    description2: {
      type: String,
    },
    description3: {
      type: String,
    },
    location: {
      type: String,
      maxLength: [100, "Location max length is 100"],
      required: [true, "Location is required"],
    },
    featured1: {
      type: String,
      required: [true, "Featured1 is required"],
    },
    featured2: {
      type: String,
      required: [true, "Featured2 is required"],
    },
    featured3: {
      type: String,
      required: [true, "Featured3 is required"],
    },
    otherPhotos: [
      {
        type: String,
      },
    ],
    homeFeatured: {
      type: Boolean,
      default: false,
      required: [true, "Home Featured is required"],
    },
    category: {
      type: String,
      enum: [
        "portraits",
        "events",
        "landscape",
        "documentary",
        "wedding",
        "strangers",
        "other",
      ],
      default: "other",
    },
  },
  {
    timestamps: true,
  }
);

storiesSchema.pre("save", function (next) {

  this.slug = slugify(this.title, {
    lower: true,
    strict: true,
    trim: true,
    replacement: "-",
 
  });
 

  next();
});

storiesSchema.index({ createdAt: -1 });

const Stories =
  mongoose.models.Stories || mongoose.model("Stories", storiesSchema);
export default Stories;
