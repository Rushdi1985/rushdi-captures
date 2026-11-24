// JWT signing key. In preview/review mode (sample data) tokens are signed with
// a DIFFERENT key derived from TOKEN_SECRET, so a preview sign-in can never be
// accepted by a deployment that uses real data — even if both share the same
// TOKEN_SECRET.
export function authKey() {
  const base = process.env.TOKEN_SECRET || "";
  const material = process.env.DATA_MODE === "fixtures" ? `${base}::rc-review-preview-only` : base;
  return new TextEncoder().encode(material);
}
