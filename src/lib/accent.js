// Map a category accent name to its CSS custom property.
const MAP = {
  terracotta: "var(--terracotta)",
  rose: "var(--rose)",
  plum: "var(--plum)",
  forest: "var(--forest)",
  ochre: "var(--ochre)",
  teal: "var(--sky)",
  sky: "var(--sky)",
  amber: "var(--amber)",
  ink: "var(--ochre)",
};

export const ACCENT_SWATCHES = {
  terracotta: "#b4532f",
  rose: "#b8646a",
  plum: "#5d3756",
  forest: "#2f5b4e",
  ochre: "#c4943a",
  ink: "#24201a",
  teal: "#3f6e8c",
};

export function accentVar(name) {
  return MAP[name] || "var(--amber)";
}
