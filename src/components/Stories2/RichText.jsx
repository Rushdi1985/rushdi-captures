import { parseInline, paragraphs } from "@/lib/text";

/** Render owner-written text safely: paragraphs + **bold**, *italic*, [links](https://…). No HTML. */
export function Inline({ text }) {
  return parseInline(text).map((t, i) => {
    if (t.type === "bold") return <strong key={i}>{t.value}</strong>;
    if (t.type === "italic") return <em key={i}>{t.value}</em>;
    if (t.type === "link") {
      const external = /^https?:\/\//.test(t.href);
      return (
        <a key={i} href={t.href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {t.value}
        </a>
      );
    }
    return t.value;
  });
}

export default function RichText({ text, className }) {
  return paragraphs(text).map((p, i) => (
    <p key={i} className={className}>
      {p.split("\n").map((line, j, all) => (
        <span key={j}>
          <Inline text={line} />
          {j < all.length - 1 && <br />}
        </span>
      ))}
    </p>
  ));
}
