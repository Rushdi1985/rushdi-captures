import { garamond } from "@/constants/fonts";
import Link from "next/link";
import "./Footer.css";

const navigate = [
  { href: "/", text: "Home" },
  { href: "/galleries", text: "Portfolio" },
  { href: "/stories", text: "Stories" },
  { href: "/about", text: "About" },
  { href: "/contact", text: "Contact" },
];

const portfolio = [
  { href: "/galleries?category=portraits", text: "Portraits & Families" },
  { href: "/galleries?category=events", text: "Events & Concert" },
  { href: "/galleries?category=landscape", text: "Nature & Landscape" },
  { href: "/galleries?category=documentary", text: "Documentary" },
  { href: "/strangers", text: "Strangers" },
];

const Footer = ({ settings = {} }) => {
  const phone = settings.phone || "+1 613 220 1165";
  const email = settings.email || "rushdi.ashique@gmail.com";
  const location = settings.location || "Ottawa, ON";
  const telHref = `tel:${phone.replace(/[^\d+]/g, "")}`;

  const socials = [
    {
      href: settings.instagram || "https://www.instagram.com/",
      label: "ig",
      name: "Instagram",
    },
    {
      href: settings.facebook || "https://www.facebook.com/",
      label: "fb",
      name: "Facebook",
    },
    {
      href: settings.linkedin || "https://www.linkedin.com/",
      label: "in",
      name: "LinkedIn",
    },
  ];

  return (
    <footer className="footer">
      <div className="footer__grid">
        <div className="footer__col footer__brand">
          <p className={`footer__logo ${garamond.className}`}>Rushdi Ashique</p>
          <p className="footer__tagline">
            Photography &amp; visual storytelling based in Ottawa, Ontario,
            Canada.
          </p>
        </div>

        <div className="footer__col">
          <h4 className="footer__heading">Navigate</h4>
          <ul className="footer__links">
            {navigate.map(({ href, text }) => (
              <li key={text}>
                <Link href={href} className="footer__link">
                  {text}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__col">
          <h4 className="footer__heading">Portfolio</h4>
          <ul className="footer__links">
            {portfolio.map(({ href, text }) => (
              <li key={text}>
                <Link href={href} className="footer__link">
                  {text}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__col">
          <h4 className="footer__heading">Contact</h4>
          <ul className="footer__links">
            <li className="footer__item">{location}</li>
            <li>
              <a href={telHref} className="footer__link">
                {phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${email}`} className="footer__link">
                {email}
              </a>
            </li>
            <li>
              <Link href="/contact" className="footer__link footer__link--accent">
                Book a Session
              </Link>
            </li>
          </ul>
        </div>

        <div className="footer__social-row">
          <div className="footer__social">
            {socials.map(({ href, label, name }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={name}
                className="footer__social-circle"
              >
                {label}
              </a>
            ))}
          </div>
        </div>

        <div className="footer__bottom">
          <small className="footer__copy">
            © {new Date().getFullYear()} Rushdi Ashique. All rights reserved.
          </small>
          <a
            href="https://www.canopus-lab.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="footerAttribution"
          >
            Designed &amp; Developed by CANOPUS-LAB, LLC
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
