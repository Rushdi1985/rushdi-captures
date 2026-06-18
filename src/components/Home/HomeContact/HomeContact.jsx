"use client";

import { garamond } from "@/constants/fonts";
import { motion } from "framer-motion";
import Link from "next/link";
import "./HomeContact.css";

const HomeContact = ({ settings = {} }) => {
  const location = settings.location || "Ottawa, ON";
  const email = settings.email || "rushdi.ashique@gmail.com";
  const phone = settings.phone || "+1 613 220 1165";

  return (
    <section className="homecontact__section">
      <motion.div
        className="homecontact__inner"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      >
        <p className="homecontact__label">Let&apos;s Work Together</p>
        <h2 className={`homecontact__title ${garamond.className}`}>
          <span>Ready to preserve</span>
          <span className="homecontact__title-italic">your moment?</span>
        </h2>
        <p className="homecontact__subtitle">
          {location} · {email} · {phone}
        </p>
        <Link href="/contact" className="homecontact__btn">
          Schedule a Free Consultation
        </Link>
      </motion.div>
    </section>
  );
};

export default HomeContact;
