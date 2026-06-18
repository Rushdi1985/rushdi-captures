import ContactForm from "@/components/Shared/ContactForm/ContactForm";
import { getSettings } from "@/service/settingsService";
import React from "react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: { absolute: "Contact | Rushdi Ashique — Ottawa Photographer" },
  description:
    "Book a photography session or free consultation with Rushdi Ashique in Ottawa, Ontario. Portraits, events, nature, and documentary photography.",
};

const ContactPage = async () => {
  const settingsResult = await getSettings();
  const settings = settingsResult?.data || {};

  return <ContactForm settings={settings} />;
};

export default ContactPage;
