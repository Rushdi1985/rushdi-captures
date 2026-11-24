import { connectToDb } from "@/libs/connectToDb";
import { handleValidationError } from "@/libs/validationError";
import Category from "@/models/Portfolio/CategoryModel";
import Gallery from "@/models/Gallery/GalleryModel";
import { previewModeBlock, requireAdmin } from "@/lib/server/auth";
import { loadCategories } from "@/lib/server/categoryStore";
import { revalidateContent } from "@/lib/server/revalidate";
import { ACCENTS, normaliseCategorySlug } from "@/lib/categories";
import { slugify } from "@/lib/text";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectToDb();
    const [categories, galleries] = await Promise.all([loadCategories(), Gallery.find({}).select("category").lean()]);
    const counts = {};
    for (const g of galleries) {
      const slug = normaliseCategorySlug(g.category);
      counts[slug] = (counts[slug] || 0) + 1;
    }
    const known = new Set(categories.map((c) => c.slug));
    const uncategorised = galleries.filter((g) => !known.has(normaliseCategorySlug(g.category))).length;
    return NextResponse.json({
      success: true,
      data: categories.map((c) => ({ ...c, galleryCount: counts[c.slug] || 0 })),
      uncategorised,
    });
  } catch (err) {
    return handleValidationError(err);
  }
}

/**
 * Save the full category list (name, intro, cover, order, flags). Galleries
 * reference categories by slug; a category that still has galleries cannot be
 * removed, and slugs never change once created, so nothing becomes orphaned.
 */
export async function PUT(request) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const body = await request.json();
    const input = Array.isArray(body.categories) ? body.categories : [];
    if (!input.length) return NextResponse.json({ error: "Keep at least one category." }, { status: 400 });

    const current = await loadCategories();
    const galleries = await Gallery.find({}).select("category").lean();
    const used = new Set(galleries.map((g) => normaliseCategorySlug(g.category)));

    const seen = new Set();
    const next = [];
    for (const [index, c] of input.entries()) {
      const name = String(c.name || "").trim().slice(0, 80);
      if (!name) return NextResponse.json({ error: "Every category needs a name." }, { status: 400 });
      const existing = current.find((x) => x.slug === c.slug);
      const slug = existing ? existing.slug : slugify(c.slug || name);
      if (!slug || seen.has(slug)) return NextResponse.json({ error: `Duplicate category: ${name}` }, { status: 400 });
      seen.add(slug);
      next.push({
        slug,
        name,
        subtitle: String(c.subtitle || "").slice(0, 120),
        intro: String(c.intro || "").slice(0, 1500),
        coverImage: typeof c.coverImage === "string" ? c.coverImage : "",
        order: index,
        showInMenu: c.showInMenu !== false,
        showOnHome: !!c.showOnHome,
        homeOrder: Number.isFinite(c.homeOrder) ? c.homeOrder : index,
        isProject: !!c.isProject,
        accent: ACCENTS.includes(c.accent) ? c.accent : "terracotta",
      });
    }
    const removedInUse = current.filter((c) => !seen.has(c.slug) && used.has(c.slug));
    if (removedInUse.length) {
      return NextResponse.json(
        { error: `“${removedInUse[0].name}” still has galleries. Move them to another category first.` },
        { status: 400 }
      );
    }

    await Category.deleteMany({ slug: { $nin: [...seen] } });
    for (const c of next) await Category.findOneAndUpdate({ slug: c.slug }, { $set: c }, { upsert: true });
    revalidateContent();
    return NextResponse.json({ success: true, data: await loadCategories() });
  } catch (err) {
    return handleValidationError(err);
  }
}
