import { connectToDb } from "@/libs/connectToDb";
import { handleValidationError } from "@/libs/validationError";
import Gallery from "@/models/Gallery/GalleryModel";
import Category from "@/models/Portfolio/CategoryModel";
import Hero from "@/models/Home/HeroModel";
import Stories from "@/models/Story/StoryModel";
import Session from "@/models/Sessions/SessionModel";
import { previewModeBlock, requireAdmin, isId } from "@/lib/server/auth";
import { loadCategories } from "@/lib/server/categoryStore";
import { revalidateContent } from "@/lib/server/revalidate";
import { isMockGallery } from "@/lib/placeholder";
import { isSafeHttpUrl } from "@/lib/text";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const ids = (list) => (Array.isArray(list) ? list.filter((id) => isId(id)).map(String) : []);

/** Current homepage selections for the Homepage editor. */
export async function GET(request) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  try {
    await connectToDb();
    const [hero, strip, categories, story, sessions] = await Promise.all([
      Hero.findOne({}, {}, { sort: { createdAt: -1 } }).lean(),
      Gallery.find({ featured: true }).sort({ homeOrder: 1, createdAt: -1 }).select("_id title").lean(),
      loadCategories(),
      Stories.findOne({ homeFeatured: true }).select("_id title").lean(),
      Session.find({ showOnHome: true }).sort({ order: 1 }).select("_id name").lean(),
    ]);
    return NextResponse.json({
      success: true,
      data: {
        hero: {
          title: hero?.title || "",
          subtitle: hero?.subtitle || "",
          selectedPhoto: hero?.selectedPhoto || hero?.photos?.[hero.photos.length - 1] || "",
          focalPoint: hero?.focalPoint || "center 35%",
        },
        strip: strip.map((g) => String(g._id)),
        categories: categories.filter((c) => c.showOnHome).sort((a, b) => a.homeOrder - b.homeOrder).map((c) => ({ slug: c.slug, coverImage: c.coverImage })),
        featuredStoryId: story ? String(story._id) : null,
        sessions: sessions.map((s) => String(s._id)),
      },
    });
  } catch (err) {
    return handleValidationError(err);
  }
}

/**
 * Save the whole homepage in one request. Each area maps to exactly one field
 * the public site reads (HOME-01):
 *   hero      -> Hero.title / subtitle / selectedPhoto
 *   strip     -> Gallery.featured + homeOrder
 *   categories-> Category.showOnHome + homeOrder + coverImage
 *   story     -> Stories.homeFeatured (exclusive)
 *   sessions  -> Session.showOnHome
 */
export async function PUT(request) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const body = await request.json();

    if (body.hero) {
      const h = body.hero;
      const update = {};
      if (typeof h.title === "string") update.title = h.title.trim().slice(0, 80);
      if (typeof h.subtitle === "string") update.subtitle = h.subtitle.trim().slice(0, 300);
      if (typeof h.focalPoint === "string") update.focalPoint = h.focalPoint.slice(0, 40);
      if (typeof h.selectedPhoto === "string") {
        if (h.selectedPhoto && !isSafeHttpUrl(h.selectedPhoto)) {
          return NextResponse.json({ error: "Invalid hero photo." }, { status: 400 });
        }
        update.selectedPhoto = h.selectedPhoto;
      }
      const hero = await Hero.findOne({}, {}, { sort: { createdAt: -1 } });
      if (hero) {
        if (update.selectedPhoto && !(hero.photos || []).includes(update.selectedPhoto)) {
          hero.photos = [...(hero.photos || []), update.selectedPhoto];
        }
        hero.set(update);
        await hero.save();
      } else {
        await Hero.create({ ...update, photos: update.selectedPhoto ? [update.selectedPhoto] : [] });
      }
    }

    if (Array.isArray(body.strip)) {
      const strip = ids(body.strip).slice(0, 12);
      const chosen = await Gallery.find({ _id: { $in: strip } }).lean();
      const sample = chosen.find(isMockGallery);
      if (sample) {
        return NextResponse.json({ error: `“${sample.title}” is sample data and can’t be shown on the homepage.` }, { status: 400 });
      }
      await Gallery.updateMany({ _id: { $nin: strip } }, { $set: { featured: false, homeOrder: null } });
      await Promise.all(strip.map((id, i) => Gallery.updateOne({ _id: id }, { $set: { featured: true, homeOrder: i } })));
    }

    if (Array.isArray(body.categories)) {
      // Persist the effective list first so defaults become editable records.
      const current = await loadCategories();
      const chosen = body.categories.filter((c) => c && typeof c.slug === "string");
      for (const c of current) {
        const index = chosen.findIndex((x) => x.slug === c.slug);
        const pick = index >= 0 ? chosen[index] : null;
        await Category.findOneAndUpdate(
          { slug: c.slug },
          {
            $set: {
              ...c,
              showOnHome: !!pick,
              homeOrder: pick ? index : c.homeOrder,
              coverImage: pick && typeof pick.coverImage === "string" ? pick.coverImage : c.coverImage,
            },
          },
          { upsert: true }
        );
      }
    }

    if (Object.prototype.hasOwnProperty.call(body, "featuredStoryId")) {
      await Stories.updateMany({}, { $set: { homeFeatured: false } });
      if (isId(body.featuredStoryId)) {
        await Stories.updateOne({ _id: body.featuredStoryId }, { $set: { homeFeatured: true } });
      }
    }

    if (Array.isArray(body.sessions)) {
      const list = ids(body.sessions);
      await Session.updateMany({ _id: { $nin: list } }, { $set: { showOnHome: false } });
      await Session.updateMany({ _id: { $in: list } }, { $set: { showOnHome: true } });
    }

    revalidateContent();
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleValidationError(err);
  }
}
