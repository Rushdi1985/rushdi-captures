import styles from "./Section.module.css";

export function Container({ children, className = "", as: Tag = "div", ...rest }) {
  return (
    <Tag className={`${styles.container} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

export function Section({ children, tone, tight, className = "", id, style, labelledBy }) {
  return (
    <section
      id={id}
      style={style}
      aria-labelledby={labelledBy}
      className={[styles.section, tight ? styles.tight : "", tone ? styles[tone] : "", className].join(" ")}
    >
      {children}
    </section>
  );
}

export function Eyebrow({ children, color, as: Tag = "p" }) {
  if (!children) return null;
  return (
    <Tag className={styles.eyebrow} style={color ? { "--eyebrow": color } : undefined}>
      {children}
    </Tag>
  );
}

export function SectionHead({ eyebrow, title, intro, id, action, accent, as: Tag = "h2" }) {
  return (
    <div className={styles.head}>
      <div className={styles.headMain}>
        <Eyebrow color={accent}>{eyebrow}</Eyebrow>
        {title && (
          <Tag id={id} className={styles.title}>
            {title}
          </Tag>
        )}
        {intro && <p className={styles.intro}>{intro}</p>}
      </div>
      {action}
    </div>
  );
}

export { styles as sectionStyles };
