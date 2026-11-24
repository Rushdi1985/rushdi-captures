// Indicative pricing estimator. Prices come only from the owner's session
// configuration in the dashboard; when no base price is configured the UI
// shows a "Request a quote" experience instead of a number.

const toMoney = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
};

export function estimatorEnabled(session) {
  return !!session?.estimator?.enabled && toMoney(session?.estimator?.basePrice) !== null;
}

/**
 * @param {object} session  Session with estimator { enabled, basePrice, currency } and extras [{ id, name, price, perUnit, maxQty, checklist[] }]
 * @param {object} selections  { [extraId]: quantity (number) | true }
 */
export function computeEstimate(session, selections = {}) {
  const items = [];
  const checklist = [...(session?.preparation || [])].filter(Boolean);
  if (!estimatorEnabled(session)) {
    return { available: false, total: null, items, checklist, currency: session?.estimator?.currency || "CAD" };
  }
  const base = toMoney(session.estimator.basePrice);
  items.push({ label: session.name || "Session", amount: base });
  let total = base;

  for (const extra of session.extras || []) {
    const selected = selections?.[extra.id ?? extra._id ?? extra.name];
    if (!selected) continue;
    const qty =
      typeof selected === "number"
        ? Math.max(0, Math.min(Math.floor(selected), Number(extra.maxQty) || 10))
        : 1;
    if (qty <= 0) continue;
    const price = toMoney(extra.price);
    if (price !== null) {
      const amount = Math.round(price * qty * 100) / 100;
      items.push({ label: qty > 1 ? `${extra.name} × ${qty}` : extra.name, amount });
      total += amount;
    } else {
      items.push({ label: extra.name, amount: null });
    }
    for (const line of extra.checklist || []) if (line && !checklist.includes(line)) checklist.push(line);
  }

  return {
    available: true,
    total: Math.round(total * 100) / 100,
    items,
    checklist,
    currency: session.estimator.currency || "CAD",
  };
}

export function formatMoney(amount, currency = "CAD") {
  if (amount === null || amount === undefined) return "";
  try {
    return new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `$${amount}`;
  }
}

/** Plain-text summary carried into an inquiry (never trusted for pricing server-side). */
export function estimateSummary(session, estimate) {
  if (!estimate?.available) return "";
  const lines = estimate.items.map(
    (i) => `${i.label}${i.amount !== null ? ` — ${formatMoney(i.amount, estimate.currency)}` : ""}`
  );
  lines.push(`Estimated total: ${formatMoney(estimate.total, estimate.currency)}`);
  return `${session?.name || "Session"}\n${lines.join("\n")}`;
}
