import mongoose from "mongoose";

const heroSchema = new mongoose.Schema(
  {
    title: { type: String, max: 30 },
    subtitle: { type: String, max: 60 },
    photos: [
      {
        type: String,
        required: true,
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Hero = mongoose.models.Hero || mongoose.model("Hero", heroSchema);
export default Hero;
