import Link from "next/link";
import styles from "./Buttons.module.css";

export function Arrow({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/** Link-styled button. External https links open in a new tab. */
export default function Button({ href, children, variant = "solid", size, arrow = false, className = "", ...rest }) {
  const cls = [styles.btn, styles[variant], size === "small" ? styles.small : "", className].join(" ");
  const content = (
    <>
      <span>{children}</span>
      {arrow && <Arrow />}
    </>
  );
  if (!href) {
    return (
      <button className={cls} {...rest}>
        {content}
      </button>
    );
  }
  if (/^https?:\/\//.test(href)) {
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer" {...rest}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {content}
    </Link>
  );
}
