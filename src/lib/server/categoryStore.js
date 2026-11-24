import Category from "@/models/Portfolio/CategoryModel";
import { resolveCategories } from "@/lib/categories";

/** Effective categories: stored ones, or defaults when none saved yet. */
export async function loadCategories() {
  const stored = await Category.find({}).sort({ order: 1 }).lean();
  return resolveCategories(stored);
}

export async function knownCategorySlugs() {
  return (await loadCategories()).map((c) => c.slug);
}
