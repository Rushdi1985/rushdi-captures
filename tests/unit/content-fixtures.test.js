import { describe, it, expect, beforeAll } from "vitest";

beforeAll(() => { process.env.DATA_MODE = "fixtures"; });

describe("public content layer (fixture mode)", () => {
  it("never exposes sample/seed data on the homepage, portfolio or stories", async () => {
    const c = await import("@/lib/server/content");
    const home = await c.getHomepage();
    const all = JSON.stringify(home);
    expect(all).not.toContain("picsum.photos");
    expect(all).not.toContain("[MOCK]");
    expect(home.strip.map((g) => g.title)).toEqual([
      "Mini Sessions", "Maternity (sample)", "Concert night (sample)", "Life in Chittagong Hill Tracts-Bangladesh",
    ]);
    const stories = await c.listStories("stories");
    expect(stories.map((s) => s.slug)).not.toContain("unpublished-draft-sample");
    expect(stories.map((s) => s.slug)).not.toContain("seed-story");
  });

  it("maps legacy categories and keeps uncategorised galleries visible", async () => {
    const c = await import("@/lib/server/content");
    const p = await c.getPortfolio();
    const nature = p.categories.find((x) => x.slug === "nature-documentary");
    expect(nature.galleries.map((g) => g.title)).toContain("Life in Chittagong Hill Tracts-Bangladesh");
    expect(p.uncategorised.map((g) => g.title)).toEqual(["Wedding-Couple-Engagements"]);
    const more = await c.getCategoryPage("other");
    expect(more.galleries).toHaveLength(1);
  });

  it("renders legacy stories as blocks and hides drafts unless previewing", async () => {
    const c = await import("@/lib/server/content");
    const legacy = await c.getStory("moments-that-speak");
    expect(legacy.blocks.map((b) => b.type)).toEqual(["text", "photo", "text", "photos", "text"]);
    expect(await c.getStory("unpublished-draft-sample")).toBeNull();
    expect((await c.getStory("unpublished-draft-sample", { preview: true })).status).toBe("draft");
  });

  it("resolves galleries by slug with photo dimensions for layout stability", async () => {
    const c = await import("@/lib/server/content");
    const { gallery } = await c.getGallery("portraits", "mini-sessions");
    expect(gallery.albums).toHaveLength(2);
    expect(gallery.albums[0].photos[0]).toMatchObject({ width: 2500, height: 1667 });
    expect(gallery.href).toBe("/portfolio/portraits/mini-sessions");
  });
});
