import { describe, it, expect } from "vitest";
import { addFiles, runQueue, retryFailed, summary, STATUS, needsResize } from "@/lib/uploadQueue";

const file = (name, size = 1000) => ({ name, size, lastModified: 1, type: "image/jpeg" });

function harness(uploadImpl, saveImpl) {
  let items = [];
  const saved = [];
  return {
    add(files) { items = addFiles(items, files); },
    get items() { return items; },
    saved,
    run: () =>
      runQueue({
        getItems: () => items,
        setItem: (key, patch) => { items = items.map((i) => (i.key === key ? { ...i, ...patch } : i)); },
        upload: uploadImpl,
        save: async (asset) => { const r = await (saveImpl ? saveImpl(asset) : asset); saved.push(r); return r; },
      }),
    retry: (key) => { items = retryFailed(items, key); },
  };
}

describe("upload queue", () => {
  it("keeps every file across multiple drops (old bug: earlier batches were lost)", async () => {
    const h = harness(async (f) => ({ url: `https://res.cloudinary.com/x/image/upload/${f.name}` }));
    h.add([file("a.jpg"), file("b.jpg")]);
    h.add([file("c.jpg")]);
    h.add([file("d.jpg"), file("e.jpg")]);
    expect(h.items).toHaveLength(5);
    await h.run();
    expect(summary(h.items)).toMatchObject({ total: 5, done: 5, failed: 0 });
    expect(h.saved.map((s) => s.url.split("/").pop()).sort()).toEqual(["a.jpg", "b.jpg", "c.jpg", "d.jpg", "e.jpg"]);
  });

  it("saves successful files even when one fails, and the failed one can be retried", async () => {
    let failOnce = true;
    const h = harness(async (f) => {
      if (f.name === "bad.jpg" && failOnce) { failOnce = false; throw new Error("Failed to fetch"); }
      return { url: `u/${f.name}` };
    });
    h.add([file("1.jpg"), file("bad.jpg"), file("3.jpg")]);
    await h.run();
    expect(summary(h.items)).toMatchObject({ done: 2, failed: 1 });
    expect(h.items.find((i) => i.name === "bad.jpg").error).toMatch(/Connection problem/);
    expect(h.saved).toHaveLength(2);
    h.retry();
    await h.run();
    expect(summary(h.items)).toMatchObject({ done: 3, failed: 0 });
    expect(h.saved).toHaveLength(3);
  });

  it("reports a database save failure instead of silently losing the photo", async () => {
    const h = harness(async (f) => ({ url: `u/${f.name}` }), async () => { throw new Error("Album not found"); });
    h.add([file("x.jpg")]);
    await h.run();
    expect(h.items[0].status).toBe(STATUS.failed);
    expect(h.items[0].error).toBe("Album not found");
  });

  it("does not queue the same pending file twice and flags oversized files for resizing", () => {
    const h = harness(async () => ({}));
    h.add([file("a.jpg")]);
    h.add([file("a.jpg")]);
    expect(h.items).toHaveLength(1);
    expect(needsResize({ size: 25 * 1024 * 1024 }, 10)).toBe(true);
    expect(needsResize({ size: 2 * 1024 * 1024 }, 10)).toBe(false);
  });
});
