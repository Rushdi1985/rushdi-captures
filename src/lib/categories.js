// Portfolio categories. The owner manages them in the dashboard
// (Category collection). Until he saves any, these defaults are used —
// computed at read time, never written automatically.
//
// Legacy slugs from the original enum are mapped, never deleted, so every
// existing gallery stays visible.

export const DEFAULT_CATEGORIES = [
  {
    slug: "portraits",
    name: "Portraits & Families",
    intro: "",
    order: 1,
    showInMenu: true,
    showOnHome: true,
    isProject: false,
    accent: "terracotta",
  },
  {
    slug: "maternity",
    name: "Maternity & Newborn",
    intro: "",
    order: 2,
    showInMenu: true,
    showOnHome: true,
    isProject: false,
    accent: "rose",
  },
  {
    slug: "events",
    name: "Events & Concert",
    intro: "",
    order: 3,
    showInMenu: true,
    showOnHome: true,
    isProject: false,
    accent: "plum",
  },
  {
    slug: "nature-documentary",
    name: "Nature & Documentary",
    intro: "",
    order: 4,
    showInMenu: true,
    showOnHome: true,
    isProject: false,
    accent: "forest",
  },
  {
    slug: "strangers",
    name: "Strangers",
    subtitle: "Street Portraits",
    intro: "",
    order: 5,
    showInMenu: true,
    showOnHome: true,
    isProject: true,
    accent: "ink",
  },
  {
    slug: "wedding",
    name: "Weddings & Engagements",
    intro: "",
    order: 6,
    showInMenu: false,
    showOnHome: false,
    isProject: false,
    accent: "ochre",
  },
];

/** Old enum values that map onto a current category. */
export const LEGACY_CATEGORY_MAP = {
  landscape: "nature-documentary",
  documentary: "nature-documentary",
  nature: "nature-documentary",
  portrait: "portraits",
  event: "events",
};

export const UNCATEGORISED = "other";

export const ACCENTS = ["terracotta", "rose", "plum", "forest", "ochre", "ink", "teal"];

export function normaliseCategorySlug(slug) {
  if (!slug) return UNCATEGORISED;
  const lower = String(slug).toLowerCase();
  return LEGACY_CATEGORY_MAP[lower] || lower;
}

/**
 * Resolve the effective category list: stored categories (if any) or defaults.
 * Stored categories always win; defaults fill nothing in once the owner saves.
 */
export function resolveCategories(stored) {
  const list = Array.isArray(stored) && stored.length ? stored : DEFAULT_CATEGORIES;
  return [...list]
    .map((c) => ({
      slug: c.slug,
      name: c.name,
      subtitle: c.subtitle || "",
      intro: c.intro || "",
      coverImage: c.coverImage || "",
      order: Number.isFinite(c.order) ? c.order : 99,
      showInMenu: c.showInMenu !== false,
      showOnHome: !!c.showOnHome,
      homeOrder: Number.isFinite(c.homeOrder) ? c.homeOrder : c.order ?? 99,
      isProject: !!c.isProject,
      accent: ACCENTS.includes(c.accent) ? c.accent : "terracotta",
    }))
    .sort((a, b) => a.order - b.order);
}

/** Which category a gallery belongs to after legacy mapping, given the known slugs. */
export function categoryForGallery(gallery, knownSlugs) {
  const slug = normaliseCategorySlug(gallery?.category);
  return knownSlugs.includes(slug) ? slug : UNCATEGORISED;
}
