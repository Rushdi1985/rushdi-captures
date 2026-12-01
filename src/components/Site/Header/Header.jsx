"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useCallback } from "react";
import styles from "./Header.module.css";

function Caret() {
  return (
    <svg className={styles.caret} width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

const isExternal = (href) => /^https?:\/\//.test(href);

function NavAnchor({ href, children, ...rest }) {
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} {...rest}>
      {children}
    </Link>
  );
}

/**
 * Site header. `nav` is built on the server from the owner's categories:
 * [{ label, href, match?, exclude?, children?: [{ label, href, sub?, color? } | { divider }] }]
 */
export default function Header({ nav, bookingHref, bookingLabel = "Book a session", contact }) {
  const pathname = usePathname() || "/";
  const overlayCapable = pathname === "/" || pathname === "/strangers";
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [sheet, setSheet] = useState(false);
  const [sheetGroup, setSheetGroup] = useState(null);
  const navRef = useRef(null);
  const burgerRef = useRef(null);
  const closeTimer = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on navigation.
  useEffect(() => {
    setOpenMenu(null);
    setSheet(false);
  }, [pathname]);

  // Escape closes; clicks outside close dropdowns.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        if (sheet) {
          setSheet(false);
          burgerRef.current?.focus();
        }
      }
    };
    const onClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) setOpenMenu(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [sheet]);

  useEffect(() => {
    document.documentElement.style.overflow = sheet ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [sheet]);

  const isActive = useCallback(
    (item) => {
      const hit = (p) => (p === "/" ? pathname === "/" : pathname === p || pathname.startsWith(`${p}/`));
      if (item.exclude?.some((p) => pathname === p)) return false;
      return (item.match || [item.href]).some(hit);
    },
    [pathname]
  );

  const enter = (key) => {
    clearTimeout(closeTimer.current);
    setOpenMenu(key);
  };
  const leave = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenMenu(null), 160);
  };

  const overlay = overlayCapable && !scrolled && !sheet;
  const headerCls = [styles.header, overlay ? styles.overlay : styles.solid].join(" ");

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className={headerCls} data-overlay={overlay ? "true" : "false"}>
        <div className={styles.inner}>
          <Link href="/" className={styles.brand} aria-label="Rushdi Ashique Photography — home">
            <span className={styles.brandName}>Rushdi Ashique</span>
            <span className={styles.brandTag}>Photography</span>
          </Link>

          <nav className={styles.nav} aria-label="Main" ref={navRef}>
            <ul className={styles.list}>
              {nav.map((item) => {
                const active = isActive(item);
                if (!item.children?.length) {
                  return (
                    <li key={item.label} className={styles.item}>
                      <Link
                        href={item.href}
                        className={`${styles.link} ${active ? styles.active : ""}`}
                        aria-current={pathname === item.href ? "page" : undefined}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                }
                const open = openMenu === item.label;
                const menuId = `menu-${item.label.toLowerCase()}`;
                return (
                  <li
                    key={item.label}
                    className={`${styles.item} ${open ? styles.open : ""}`}
                    onMouseEnter={() => enter(item.label)}
                    onMouseLeave={leave}
                  >
                    <button
                      type="button"
                      className={`${styles.link} ${active ? styles.active : ""}`}
                      aria-expanded={open}
                      aria-controls={menuId}
                      onClick={() => setOpenMenu(open ? null : item.label)}
                    >
                      {item.label}
                      <Caret />
                    </button>
                    <div className={styles.menu} id={menuId} onFocus={() => enter(item.label)}>
                      <ul>
                        {item.children.map((child, i) =>
                          child.divider ? (
                            <li key={`d${i}`} className={styles.menuDivider} aria-hidden="true" />
                          ) : (
                            <li key={child.href}>
                              <NavAnchor
                                href={child.href}
                                className={styles.menuLink}
                                tabIndex={open ? 0 : -1}
                                aria-current={pathname === child.href ? "page" : undefined}
                              >
                                <span className={styles.dot} style={{ "--dot": child.color }} aria-hidden="true" />
                                <span>
                                  {child.label}
                                  {child.sub && <span className={styles.menuSub}>{child.sub}</span>}
                                </span>
                              </NavAnchor>
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  </li>
                );
              })}
            </ul>
            <NavAnchor href={bookingHref} className={styles.cta}>
              {bookingLabel}
            </NavAnchor>
            <button
              ref={burgerRef}
              type="button"
              className={styles.burger}
              aria-label="Open menu"
              aria-expanded={sheet}
              aria-controls="mobile-menu"
              onClick={() => setSheet(true)}
            >
              <span />
            </button>
          </nav>
        </div>
      </header>

      {sheet && (
        <div className={styles.sheet} id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu">
          <div className={styles.sheetTop}>
            <Link href="/" className={styles.brand} onClick={() => setSheet(false)}>
              <span className={styles.brandName}>Rushdi Ashique</span>
              <span className={styles.brandTag}>Photography</span>
            </Link>
            <button type="button" className={styles.close} aria-label="Close menu" onClick={() => setSheet(false)} autoFocus>
              ×
            </button>
          </div>
          <ul className={styles.sheetList}>
            {nav.map((item) => (
              <li key={item.label} className={styles.sheetItem}>
                {item.children?.length ? (
                  <>
                    <button
                      type="button"
                      className={`${styles.sheetLink} ${isActive(item) ? styles.sheetActive : ""}`}
                      aria-expanded={sheetGroup === item.label}
                      onClick={() => setSheetGroup(sheetGroup === item.label ? null : item.label)}
                    >
                      {item.label}
                      <span aria-hidden="true">{sheetGroup === item.label ? "–" : "+"}</span>
                    </button>
                    {sheetGroup === item.label && (
                      <div className={styles.sheetSub}>
                        {item.children
                          .filter((c) => !c.divider)
                          .map((child) => (
                            <NavAnchor key={child.href} href={child.href} onClick={() => setSheet(false)}>
                              <span className={styles.dot} style={{ "--dot": child.color }} aria-hidden="true" />
                              {child.label}
                            </NavAnchor>
                          ))}
                      </div>
                    )}
                  </>
                ) : (
                  <Link
                    href={item.href}
                    className={`${styles.sheetLink} ${isActive(item) ? styles.sheetActive : ""}`}
                    onClick={() => setSheet(false)}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <div className={styles.sheetCta}>
            <NavAnchor href={bookingHref} className={styles.cta} onClick={() => setSheet(false)}>
              {bookingLabel}
            </NavAnchor>
          </div>
          {contact && (
            <div className={styles.sheetContact}>
              {contact.location && <span>{contact.location}</span>}
              {contact.email && <a href={`mailto:${contact.email}`}>{contact.email}</a>}
              {contact.phone && <a href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`}>{contact.phone}</a>}
            </div>
          )}
        </div>
      )}
    </>
  );
}
