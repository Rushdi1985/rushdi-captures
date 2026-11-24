import AuthUser from "@/libs/authUser";
import { NextResponse } from "next/server";

/** Returns the verified JWT payload, or a 401 response to return directly. */
export async function requireAdmin(request) {
  const auth = await AuthUser(request);
  if (!auth?.payload?.email) {
    return { error: NextResponse.json({ error: "Please sign in again." }, { status: 401 }) };
  }
  return { user: auth.payload };
}

export function isFixtureMode() {
  return process.env.DATA_MODE === "fixtures";
}

/**
 * Write guard. Returns a response to send back when writes must not happen:
 *  - local development (`next dev`) refuses writes unless ALLOW_DEV_WRITES=true
 *    is set in .env.local — protects the live database if a local .env still
 *    points at it.
 * Preview mode (DATA_MODE=fixtures) writes to in-memory data only and is allowed.
 */
export function isReviewDeployment() {
  return isFixtureMode() && process.env.REVIEW_DEMO === "1" && process.env.NODE_ENV === "production";
}

/** Preview sign-in: only ever with sample data (local preview or review deployment). */
export function previewLoginAllowed() {
  if (!isFixtureMode()) return false;
  return process.env.NODE_ENV !== "production" || process.env.REVIEW_DEMO === "1" || process.env.ALLOW_PREVIEW_LOGIN === "1";
}

export function previewModeBlock() {
  if (isReviewDeployment()) {
    return NextResponse.json(
      { error: "Review preview: changes aren’t saved. This dashboard shows sample data so you can explore every screen safely." },
      { status: 409 }
    );
  }
  if (isFixtureMode()) return null;
  if (process.env.NODE_ENV === "development" && process.env.ALLOW_DEV_WRITES !== "true") {
    return NextResponse.json(
      {
        error:
          "Saving is disabled in local development. Point .env.local at a development database and set ALLOW_DEV_WRITES=true, or run the preview (npm run dev:preview).",
      },
      { status: 409 }
    );
  }
  return null;
}

/** ObjectId check that also accepts preview-mode fixture ids (e.g. "g1"). */
export function isId(value) {
  if (typeof value !== "string" && typeof value !== "object") return false;
  const s = String(value ?? "");
  if (/^[a-f0-9]{24}$/i.test(s)) return true;
  return isFixtureMode() && /^[A-Za-z0-9_-]{1,40}$/.test(s);
}

/** True when local development must not touch real data/services. */
export function isDevLocked() {
  return !isFixtureMode() && process.env.NODE_ENV === "development" && process.env.ALLOW_DEV_WRITES !== "true";
}
