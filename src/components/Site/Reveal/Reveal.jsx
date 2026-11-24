// Gentle fade-up as content enters the viewport. Rendered on the server as a
// plain element (content is fully visible without JavaScript); the hidden
// starting state only applies once JS is running and the visitor has not asked
// for reduced motion. See RevealObserver + globals.css (.reveal).
export default function Reveal({ children, as: Tag = "div", delay = 0, className = "", style, id }) {
  return (
    <Tag
      id={id}
      className={`reveal ${className}`}
      style={delay ? { ...style, "--reveal-delay": `${delay}s` } : style}
    >
      {children}
    </Tag>
  );
}
