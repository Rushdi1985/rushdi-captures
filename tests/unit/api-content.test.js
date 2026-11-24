import { describe, it, expect, vi, beforeEach } from "vitest";
import { createModel } from "@/lib/server/memoryModel";

vi.mock("next/cache", () => ({ revalidateTag: vi.fn(), revalidatePath: vi.fn() }));
vi.mock("@/libs/connectToDb", () => ({ connectToDb: vi.fn(async () => ({})) }));
const auth = { ok: true };
vi.mock("@/libs/authUser", () => ({ default: vi.fn(async () => (auth.ok ? { payload: { email: "owner@x.com" } } : false)) }));
const cloudinaryDestroy = vi.fn();
vi.mock("cloudinary", () => ({ default: { v2: { config: vi.fn(), api: { delete_resources: cloudinaryDestroy }, utils: {} } } }));

const db = {};
const reset = () => {
  db.Gallery = createModel();
  db.Album = createModel();
  db.ImageTable = createModel();
  db.Category = createModel();
  db.Stories = createModel();
  db.Hero = createModel();
  db.Session = createModel();
};
reset();
vi.mock("@/models/Gallery/GalleryModel", () => ({ default: new Proxy({}, { get: (_, k) => db.Gallery[k] }) }));
vi.mock("@/models/Gallery/AlbumModel", () => ({ default: new Proxy({}, { get: (_, k) => db.Album[k] }) }));
vi.mock("@/models/Gallery/ImageTable", () => ({ default: new Proxy({}, { get: (_, k) => db.ImageTable[k] }) }));
vi.mock("@/models/Portfolio/CategoryModel", () => ({ default: new Proxy({}, { get: (_, k) => db.Category[k] }) }));
vi.mock("@/models/Story/StoryModel", () => ({ default: new Proxy({}, { get: (_, k) => db.Stories[k] }) }));
vi.mock("@/models/Home/HeroModel", () => ({ default: new Proxy({}, { get: (_, k) => db.Hero[k] }) }));
vi.mock("@/models/Sessions/SessionModel", () => ({ default: new Proxy({}, { get: (_, k) => db.Session[k] }) }));

const req = (url, body, method = "POST") =>
  new Request(`http://localhost${url}`, { method, body: body ? JSON.stringify(body) : undefined, headers: { "content-type": "application/json" } });
const json = (res) => res.json();
const CL = (n) => `https://res.cloudinary.com/demo/image/upload/v1/${n}.jpg`;

async function makeGallery(extra = {}) {
  const g = await db.Gallery.create({ title: "Mini Sessions", category: "portraits", coverImage: "", featured: false, ...extra });
  const a = await db.Album.create({ title: "Photos", galleryId: g._id, imageId: [] });
  g.albumId = [a._id];
  return { g, a };
}

describe("photo upload persistence", () => {
  beforeEach(() => { reset(); cloudinaryDestroy.mockClear(); });

  it("saves each uploaded file individually, orders them, auto-sets a cover and is idempotent on retry", async () => {
    const { a } = await makeGallery();
    const { POST } = await import("@/app/api/gallery/album/[imageTable]/route.js");
    const params = { params: { imageTable: String(a._id) } };
    for (const n of ["one", "two", "three"]) {
      const res = await POST(req("/x", { photo: { url: CL(n), width: 2000, height: 1300, publicId: n } }), params);
      expect(res.status).toBe(200);
    }
    // Retry of an already-saved file must not duplicate it.
    await POST(req("/x", { photo: { url: CL("two") } }), params);
    expect(db.ImageTable.docs).toHaveLength(3);
    expect(db.ImageTable.docs.map((p) => p.order)).toEqual([0, 1, 2]);
    expect(db.ImageTable.docs.filter((p) => p.featured).map((p) => p.image)).toEqual([CL("one")]);
    expect(db.ImageTable.docs[0].width).toBe(2000);
  });

  it("removing a photo deletes only the record (file kept), and clears a cover that used it", async () => {
    const { g, a } = await makeGallery({ coverImage: CL("one") });
    const p = await db.ImageTable.create({ image: CL("one"), albumId: [a._id], featured: true, order: 0 });
    await db.ImageTable.create({ image: CL("two"), albumId: [a._id], featured: false, order: 1 });
    const { DELETE } = await import("@/app/api/gallery/album/[imageTable]/route.js");
    const res = await DELETE(req(`/x?id=${p._id}`, null, "DELETE"));
    expect(res.status).toBe(200);
    expect(cloudinaryDestroy).not.toHaveBeenCalled();
    expect(db.ImageTable.docs.map((x) => x.image)).toEqual([CL("two")]);
    expect(db.ImageTable.docs[0].featured).toBe(true);
    expect(db.Gallery.docs.find((x) => x._id === g._id).coverImage).toBe("");
  });

  it("reorders, replaces in place, and sets the gallery cover explicitly", async () => {
    const { g, a } = await makeGallery({ coverImage: CL("b") });
    const p1 = await db.ImageTable.create({ image: CL("a"), albumId: [a._id], order: 0 });
    const p2 = await db.ImageTable.create({ image: CL("b"), albumId: [a._id], order: 1, caption: "keep me" });
    const route = await import("@/app/api/gallery/album/[imageTable]/route.js");
    const params = { params: { imageTable: String(a._id) } };
    await route.PATCH(req("/x", { order: [p2._id, p1._id] }, "PATCH"), params);
    expect(db.ImageTable.docs.find((x) => x._id === p2._id).order).toBe(0);
    await route.PATCH(req("/x", { id: String(p2._id), replaceWith: { url: CL("b2"), width: 10, height: 20 } }, "PATCH"), params);
    const replaced = db.ImageTable.docs.find((x) => x._id === p2._id);
    expect(replaced.image).toBe(CL("b2"));
    expect(replaced.caption).toBe("keep me");
    expect(replaced.order).toBe(0);
    expect(db.Gallery.docs[0].coverImage).toBe(CL("b2"));
    await route.PUT(req(`/x?id=${p1._id}`, null, "PUT"));
    expect(db.Gallery.docs.find((x) => x._id === g._id).coverImage).toBe(CL("a"));
    expect(cloudinaryDestroy).not.toHaveBeenCalled();
  });
});

describe("gallery visibility and covers", () => {
  beforeEach(() => reset());

  it("requires a real category on creation (no hidden 'other' default) and creates a default album", async () => {
    const { POST } = await import("@/app/api/gallery/route.js");
    expect((await POST(req("/api/gallery", { title: "New" }))).status).toBe(400);
    expect((await POST(req("/api/gallery", { title: "New", category: "other" }))).status).toBe(400);
    const res = await POST(req("/api/gallery", { title: "New work", category: "maternity" }));
    expect(res.status).toBe(200);
    expect(db.Gallery.docs[0]).toMatchObject({ category: "maternity", slug: "new-work" });
    expect(db.Album.docs).toHaveLength(1);
    // legacy enum names are accepted and normalised
    await POST(req("/api/gallery", { title: "River", category: "landscape" }));
    expect(db.Gallery.docs[1].category).toBe("nature-documentary");
  });

  it("editing a gallery does not freeze its cover (old bug)", async () => {
    const { g } = await makeGallery({ coverImage: "" });
    const { PUT } = await import("@/app/api/gallery/route.js");
    await PUT(req(`/api/gallery?updateId=${g._id}`, { title: "Mini Sessions", category: "events" }, "PUT"));
    expect(db.Gallery.docs[0].coverImage).toBe("");
    expect(db.Gallery.docs[0].category).toBe("events");
  });
});

describe("homepage selection", () => {
  beforeEach(() => reset());

  it("stores the strip order on galleries and refuses sample data", async () => {
    const real1 = await db.Gallery.create({ title: "A", featured: false });
    const real2 = await db.Gallery.create({ title: "B", featured: true, homeOrder: 0 });
    const mock = await db.Gallery.create({ title: "Seed", description: "x [MOCK]" });
    const { PUT } = await import("@/app/api/homepage/route.js");
    const bad = await PUT(req("/api/homepage", { strip: [String(mock._id)] }, "PUT"));
    expect(bad.status).toBe(400);
    const ok = await PUT(req("/api/homepage", { strip: [String(real1._id)] }, "PUT"));
    expect(ok.status).toBe(200);
    expect(db.Gallery.docs.find((x) => x._id === real1._id)).toMatchObject({ featured: true, homeOrder: 0 });
    expect(db.Gallery.docs.find((x) => x._id === real2._id)).toMatchObject({ featured: false, homeOrder: null });
  });

  it("featured story is exclusive", async () => {
    const s1 = await db.Stories.create({ title: "One", homeFeatured: true });
    const s2 = await db.Stories.create({ title: "Two", homeFeatured: false });
    const { PUT } = await import("@/app/api/homepage/route.js");
    await PUT(req("/api/homepage", { featuredStoryId: String(s2._id) }, "PUT"));
    expect(db.Stories.docs.find((x) => x._id === s1._id).homeFeatured).toBe(false);
    expect(db.Stories.docs.find((x) => x._id === s2._id).homeFeatured).toBe(true);
  });
});

describe("stories: drafts", () => {
  beforeEach(() => reset());
  it("public listing excludes drafts; the signed-in owner sees them", async () => {
    await db.Stories.create({ title: "Live", status: "published" });
    await db.Stories.create({ title: "Draft", status: "draft" });
    const { GET } = await import("@/app/api/story/route.js");
    auth.ok = false;
    const pub = await json(await GET(req("/api/story", null, "GET")));
    expect(pub.data.map((s) => s.title)).toEqual(["Live"]);
    auth.ok = true;
    const admin = await json(await GET(req("/api/story", null, "GET")));
    expect(admin.data).toHaveLength(2);
  });
});
