"use client";

import { garamond } from "@/constants/fonts";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

const PortfolioGrid = ({ cards }) => {
  return (
    <div className="portfolio__grid">
      {cards.map((card, index) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: "easeOut", delay: index * 0.1 }}
        >
          <Link href={card.href} className="hp__card">
            <div className="hp__card-image">
              {card.image ? (
                <Image
                  src={card.image}
                  alt={card.title}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="hp__card-img"
                  style={{ objectFit: "cover" }}
                />
              ) : (
                <span className="hp__card-placeholder" />
              )}
            </div>
            <div className="hp__card-info">
              <p className="hp__card-label">{card.label}</p>
              <h3 className={`hp__card-title ${garamond.className}`}>
                {card.title}
              </h3>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
};

export default PortfolioGrid;
