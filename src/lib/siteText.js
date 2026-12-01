// Every heading and short piece of copy on the public site, with defaults.
// The owner edits these in Dashboard → Settings → Website text (and inline on
// the Homepage screen). Defaults marked "review" are neutral placeholders that
// Rushdi should replace with his own words — nothing here invents facts.

export const TEXT_GROUPS = [
  {
    key: "home",
    label: "Homepage",
    fields: [
      { key: "heroEyebrow", label: "Small line above the name", default: "Photographer · Ottawa, Canada" },
      { key: "heroPrimaryCta", label: "Hero main button", default: "View the portfolio" },
      { key: "heroSecondaryCta", label: "Hero second button", default: "Book a session" },
      { key: "stripTitle", label: "Photo strip heading", default: "Recent work" },
      { key: "portfolioEyebrow", label: "Selected Portfolio — small label", default: "Portfolio" },
      { key: "portfolioTitle", label: "Selected Portfolio — heading", default: "Selected work" },
      { key: "portfolioIntro", label: "Selected Portfolio — intro", default: "", review: true, multiline: true },
      { key: "strangersEyebrow", label: "Strangers feature — small label", default: "Ongoing project" },
      { key: "strangersCta", label: "Strangers feature — button", default: "Enter the project" },
      { key: "storyEyebrow", label: "Featured story — small label", default: "From the journal" },
      { key: "sessionsEyebrow", label: "Sessions — small label", default: "Sessions" },
      { key: "sessionsTitle", label: "Sessions — heading", default: "Photography sessions" },
      { key: "sessionsIntro", label: "Sessions — intro", default: "", review: true, multiline: true },
      { key: "approachEyebrow", label: "Our Approach — small label", default: "Our approach" },
      { key: "approachTitle", label: "Our Approach — heading", default: "How a session comes together" },
      { key: "ctaTitle", label: "Closing invitation — heading", default: "Your next favorite photo starts here." },
      { key: "ctaText", label: "Closing invitation — text", default: "Tell me about the moment you want to keep.", multiline: true },
      { key: "ctaButton", label: "Closing invitation — button", default: "Schedule a free consultation" },
    ],
  },
  {
    key: "portfolio",
    label: "Portfolio",
    fields: [
      { key: "title", label: "Page heading", default: "Portfolio" },
      { key: "intro", label: "Page intro", default: "", review: true, multiline: true },
      { key: "moreTitle", label: "Uncategorised work heading", default: "More work" },
    ],
  },
  {
    key: "stories",
    label: "Stories",
    fields: [
      { key: "title", label: "Stories page heading", default: "Stories" },
      { key: "intro", label: "Stories page intro", default: "", review: true, multiline: true },
      { key: "approachTitle", label: "Our Approach page heading", default: "Our Approach" },
      { key: "approachIntro", label: "Our Approach page intro", default: "", review: true, multiline: true },
    ],
  },
  {
    key: "sessions",
    label: "Sessions",
    fields: [
      { key: "title", label: "Page heading", default: "Sessions" },
      { key: "intro", label: "Page intro", default: "", review: true, multiline: true },
      { key: "estimateNote", label: "Estimate disclaimer", default: "This is an estimate only. Your final quote is confirmed after a short consultation.", multiline: true },
      { key: "quoteText", label: "Text when no price is listed", default: "Pricing is tailored to each session — request a quote and I’ll reply personally.", multiline: true },
    ],
  },
  {
    key: "about",
    label: "About",
    fields: [
      { key: "eyebrow", label: "Small label", default: "About" },
      { key: "title", label: "Page heading", default: "Rushdi Ashique" },
      { key: "processTitle", label: "Process heading", default: "Working together" },
    ],
  },
  {
    key: "contact",
    label: "Contact",
    fields: [
      { key: "title", label: "Page heading", default: "Let’s talk" },
      { key: "intro", label: "Page intro", default: "Tell me a little about what you have in mind. I usually reply within a day.", multiline: true },
      { key: "successMessage", label: "Message after sending", default: "Thank you — your message has arrived. I’ll be in touch soon." },
    ],
  },
  {
    key: "footer",
    label: "Footer",
    fields: [
      { key: "tagline", label: "Footer line", default: "Photography and visual storytelling from Ottawa, Ontario." },
    ],
  },
];

export const DEFAULT_TAGLINE =
  "Preserving the fleeting: Professional storytelling for life’s most resonant moments.";

export function defaultText() {
  const out = {};
  for (const group of TEXT_GROUPS) {
    out[group.key] = {};
    for (const field of group.fields) out[group.key][field.key] = field.default;
  }
  return out;
}

/** Merge stored text over defaults. Empty strings fall back to defaults only for non-optional fields. */
export function resolveText(stored = {}) {
  const base = defaultText();
  for (const group of TEXT_GROUPS) {
    for (const field of group.fields) {
      const value = stored?.[group.key]?.[field.key];
      if (typeof value === "string") {
        base[group.key][field.key] = value.trim() || (field.review ? "" : field.default);
      }
    }
  }
  return base;
}

/** Only keep known keys (and strings) when saving. */
export function sanitizeText(input = {}) {
  const out = {};
  for (const group of TEXT_GROUPS) {
    out[group.key] = {};
    for (const field of group.fields) {
      const value = input?.[group.key]?.[field.key];
      if (typeof value === "string") out[group.key][field.key] = value.slice(0, 600);
    }
  }
  return out;
}
