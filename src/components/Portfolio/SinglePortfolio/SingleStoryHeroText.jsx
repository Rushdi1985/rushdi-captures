"use client";

import { garamond } from "@/constants/fonts";
import { motion } from "framer-motion";

const SingleStoryHeroText = ({ location, title }) => {
  return (
    <motion.div
      className="story__hero-content"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
    >
      {location && <address className="story__hero-location">{location}</address>}
      <h1 className={`story__hero-title ${garamond.className}`}>{title}</h1>
    </motion.div>
  );
};

export default SingleStoryHeroText;
