import { describe, it, expect, afterEach, vi } from "vitest";
import { SignJWT, jwtVerify } from "jose";

const ENV = { ...process.env };
afterEach(() => {
  process.env = { ...ENV };
  vi.resetModules();
});

describe("review preview safety", () => {
  it("preview sign-in tokens are rejected by a live-data deployment with the same TOKEN_SECRET", async () => {
    process.env.TOKEN_SECRET = "shared-secret";
    process.env.DATA_MODE = "fixtures";
    const { authKey } = await import("@/lib/authKey");
    const token = await new SignJWT({ email: "preview@rushdicaptures.local" }).setProtectedHeader({ alg: "HS256" }).sign(authKey());
    delete process.env.DATA_MODE;
    const liveKey = authKey();
    await expect(jwtVerify(token, liveKey)).rejects.toThrow();
  });

  it("a deployed review build refuses every write and allows the preview sign-in", async () => {
    process.env.DATA_MODE = "fixtures";
    process.env.REVIEW_DEMO = "1";
    process.env.NODE_ENV = "production";
    const auth = await import("@/lib/server/auth");
    expect(auth.isReviewDeployment()).toBe(true);
    expect(auth.previewModeBlock().status).toBe(409);
    expect(auth.previewLoginAllowed()).toBe(true);
  });

  it("preview sign-in is never available with real data", async () => {
    delete process.env.DATA_MODE;
    process.env.ALLOW_PREVIEW_LOGIN = "1";
    process.env.REVIEW_DEMO = "1";
    const auth = await import("@/lib/server/auth");
    expect(auth.previewLoginAllowed()).toBe(false);
  });

  it("the build uses real data by default and sample data only with SITE_MODE=review", async () => {
    delete process.env.SITE_MODE;
    expect((await import("../../next.config.js?default")).default.env).toEqual({});
    process.env.SITE_MODE = "review";
    expect((await import("../../next.config.js?review")).default.env).toMatchObject({ DATA_MODE: "fixtures", REVIEW_DEMO: "1" });
  });
});
