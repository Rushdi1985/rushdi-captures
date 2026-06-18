import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema(
  {
    // Contact
    phone: { type: String, default: "+1 613 220 1165" },
    email: { type: String, default: "rushdi.ashique@gmail.com" },
    location: { type: String, default: "Ottawa, Ontario, Canada" },

    // Social
    instagram: { type: String, default: "" },
    facebook: { type: String, default: "" },
    linkedin: { type: String, default: "" },

    // SEO defaults
    seoTitle: { type: String, default: "Rushdi Ashique — Ottawa Photographer" },
    seoDesc: {
      type: String,
      default: "Professional photographer based in Ottawa, Ontario.",
    },

    // Booking
    bookingUrl: { type: String, default: "" },
    bookingActive: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Singleton — always use upsert, never create a second doc
const Settings =
  mongoose.models.Settings || mongoose.model("Settings", settingsSchema);
export default Settings;
