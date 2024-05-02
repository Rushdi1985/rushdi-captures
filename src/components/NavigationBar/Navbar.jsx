"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { BiMenu } from "react-icons/bi";
import "./Navbar.css";

const Navbar = () => {
  const [isHidden, setIsHidden] = useState(false);
  const hiddenClass = !isHidden ? "hidden" : "";
  const pathname = usePathname();
  const navigationLinks = [
    { href: "/", text: "Home" },
    { href: "/about", text: "About" },
    { href: "/galleries", text: "Galleries" },
    // { href: "/portfolio", text: "Portfolio" },
    {
      href: "/stories",
      text: "Stories",
    },
    { href: "/contact", text: "Contact" },
    // { href: "/landing", text: "Landing" },
    // { href: "/services", text: "Services" },
  ];

  const [scrollPosition, setScrollPosition] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollPosition(window.scrollY);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const navbarStyle = {
    position: "sticky",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor:
      scrollPosition > 150 ? "rgba(0, 0, 0, 0.7)" : "transparent",
    // backdropFilter: "blur(1px)",
    backgroundClip: "padding-box",
    zIndex: 999,
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      const navContainer = document.querySelector(".nav__container");
      if (navContainer && !navContainer.contains(event.target)) {
        setIsHidden(false);
      }
    };
    window.addEventListener("click", handleClickOutside);

    return () => {
      window.removeEventListener("click", handleClickOutside);
    };
  }, []);

  return (
    <nav style={navbarStyle} className="nav__container">
      <Link href={"/"} className="logo">
        <Image
          src="/assets/logo_white.png"
          alt="logo"
          width={150}
          height={62}
        />
      </Link>
      <div className="list__main" onClick={() => setIsHidden((prev) => !prev)}>
        <ul className={"list__container extra " + hiddenClass}>
          {navigationLinks.map(({ href, text }) => {
            const isActive = href === pathname;
            return (
              <li key={text} className={isActive ? "active" : ""}>
                <Link href={href}>{text}</Link>
              </li>
            );
          })}
        </ul>
      </div>
      <BiMenu
        className="toggleIcon"
        size={30}
        color="#fff"
        onClick={() => setIsHidden((prev) => !prev)}
      />
    </nav>
  );
};

export default Navbar;
