import mongoose from "mongoose";
import { previewModel } from "@/lib/server/previewModel";

const settingsSchema = new mongoose.Schema(
  {
    // Business details (display only — the inquiry recipient is server-configured)
    phone: { type: String, default: "+1 613 220 1165" },
    email: { type: String, default: "rushdi.ashique@gmail.com" },
    location: { type: String, default: "Ottawa, Ontario, Canada" },

    instagram: { type: String, default: "" },
    facebook: { type: String, default: "" },
    linkedin: { type: String, default: "" },

    seoTitle: { type: String, default: "Rushdi Ashique — Ottawa Photographer" },
    seoDesc: { type: String, default: "Professional photographer based in Ottawa, Ontario." },

    // Booking
    bookingUrl: { type: String, default: "" },
    bookingActive: { type: Boolean, default: false },
    consultationUrl: { type: String, default: "" },

    // Editable website copy (see src/lib/siteText.js)
    text: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, minimize: false }
);

const Settings = mongoose.models.Settings || mongoose.model("Settings", settingsSchema);
export default previewModel("Settings", Settings);
