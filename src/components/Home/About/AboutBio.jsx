"use client";

import { garamond } from "@/constants/fonts";
import { motion } from "framer-motion";
import Link from "next/link";

const STATS = [
  { number: "10+", label: "Years" },
  { number: "200+", label: "Stories" },
  { number: "12", label: "Countries" },
];

const AboutBio = ({ text }) => {
  return (
    <motion.div
      className="about__bio-content"
      initial={{ opacity: 0, x: 30 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8 }}
      viewport={{ once: true }}
    >
      <span className="about__bio-label">My Story</span>
      <span className="about__bio-divider" />
      <p className="about__bio-text">{text}</p>

      <div className="about__bio-stats">
        {STATS.map((stat) => (
          <div className="about__bio-stat" key={stat.label}>
            <span className={`about__bio-stat-num ${garamond.className}`}>
              {stat.number}
            </span>
            <span className="about__bio-stat-label">{stat.label}</span>
          </div>
        ))}
      </div>

      <Link href="/contact" className="about__bio-cta">
        Work With Me <span>&rarr;</span>
      </Link>
    </motion.div>
  );
};

export default AboutBio;
