// Small in-memory throttle for public form submissions. Per server instance;
// combined with a honeypot and a minimum fill time this stops casual abuse
// without adding infrastructure.
const buckets = new Map();

export function rateLimit(key, { limit = 5, windowMs = 10 * 60 * 1000 } = {}) {
  const now = Date.now();
  const entry = buckets.get(key) || { count: 0, reset: now + windowMs };
  if (now > entry.reset) {
    entry.count = 0;
    entry.reset = now + windowMs;
  }
  entry.count += 1;
  buckets.set(key, entry);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (now > v.reset) buckets.delete(k);
  }
  return { allowed: entry.count <= limit, retryAfter: Math.ceil((entry.reset - now) / 1000) };
}

export function clientIp(request) {
  const fwd = request.headers.get("x-forwarded-for") || "";
  return fwd.split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
}

export function resetRateLimitsForTests() {
  buckets.clear();
}
