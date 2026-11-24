import mongoose from "mongoose";
import { previewModel } from "@/lib/server/previewModel";

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, default: "" },
    subject: { type: String, default: "", trim: true },
    message: { type: String, required: true },
    type: { type: String, enum: ["general", "consultation", "session"], default: "general" },
    sessionSlug: { type: String, default: "" },
    estimateSummary: { type: String, default: "" },
    emailStatus: { type: String, enum: ["pending", "sent", "failed", "skipped"], default: "pending" },
    read: { type: Boolean, default: false },
    repliedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

contactSchema.index({ createdAt: -1 });
contactSchema.index({ read: 1 });

const Contact = mongoose.models.Contact || mongoose.model("Contact", contactSchema);
export default previewModel("Contact", Contact);
