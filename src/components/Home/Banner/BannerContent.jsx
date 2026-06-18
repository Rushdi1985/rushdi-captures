"use client";

import { garamond } from "@/constants/fonts";
import { motion } from "framer-motion";
import Link from "next/link";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: "easeOut" } },
};

const BannerContent = ({ title, subtitle }) => {
  const [firstWord, ...rest] = (title || "").trim().split(" ");
  const secondLine = rest.join(" ");

  return (
    <motion.div
      className="banner__content"
      variants={container}
      initial="hidden"
      animate="show"
    >
      <motion.p className="banner__eyebrow" variants={item}>
        <span className="banner__eyebrow-line" />
        Ottawa, Ontario
      </motion.p>

      <motion.h1 className={`banner__title ${garamond.className}`} variants={item}>
        <span className="banner__title-line">{firstWord}</span>
        {secondLine && (
          <span className="banner__title-line banner__title-italic">
            {secondLine}
          </span>
        )}
      </motion.h1>

      <motion.p className="banner__tagline" variants={item}>
        {subtitle}
      </motion.p>

      <motion.div className="banner__cta" variants={item}>
        <Link href="/galleries" className="banner__cta-primary">
          View Portfolio
        </Link>
        <Link href="/stories" className="banner__cta-secondary">
          Latest Story
        </Link>
      </motion.div>
    </motion.div>
  );
};

export default BannerContent;
