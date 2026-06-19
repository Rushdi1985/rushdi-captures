"use client";

import { garamond } from "@/constants/fonts";
import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import "./Navbar.css";

const navigationLinks = [
  { href: "/", text: "Home" },
  { href: "/galleries", text: "Portfolio" },
  { href: "/strangers", text: "Strangers" },
  { href: "/stories", text: "Stories" },
  { href: "/about", text: "About" },
  { href: "/contact", text: "Contact" },
];

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 80);
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      const navContainer = document.querySelector(".nav__container");
      if (navContainer && !navContainer.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav className={`nav__container ${scrolled ? "nav--scrolled" : ""}`}>
      <Link
        href="/"
        className={`nav__logo ${garamond.className}`}
        onClick={() => setMenuOpen(false)}
      >
        Rushdi Ashique
      </Link>

      <motion.div
        className={`nav__menu ${menuOpen ? "nav__menu--open" : ""}`}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <ul className="nav__links">
          {navigationLinks.map(({ href, text }) => (
            <li key={text}>
              <Link
                href={href}
                className={`nav__link ${isActive(href) ? "nav__link--active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                {text}
              </Link>
            </li>
          ))}
        </ul>

        <Link href="/contact" className="nav__book" onClick={() => setMenuOpen(false)}>
          Book a Session
        </Link>
      </motion.div>

      <button
        type="button"
        className={`hamburger ${menuOpen ? "hamburgerOpen" : ""}`}
        aria-label="Toggle menu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        <span></span>
        <span></span>
        <span></span>
      </button>
    </nav>
  );
};

export default Navbar;
