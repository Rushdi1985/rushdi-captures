"use client";

import { useMemo, useState } from "react";
import Button from "@/components/Site/Buttons/Button";
import InquiryForm from "@/components/Contact2/InquiryForm";
import { computeEstimate, estimateSummary, formatMoney } from "@/lib/estimate";
import styles from "./Estimator.module.css";

/**
 * Indicative estimate built only from the owner's configured prices. When no
 * price is configured this becomes a "Request a quote" panel.
 */
export default function Estimator({ session, note, quoteText, successMessage }) {
  const [sel, setSel] = useState({});
  const [showForm, setShowForm] = useState(false);
  const estimate = useMemo(() => computeEstimate(session, sel), [session, sel]);
  const currency = estimate.currency;

  if (!estimate.available) {
    return (
      <div className={styles.panel}>
        <h2 className={styles.title}>Request a quote</h2>
        <p className={styles.quote} style={{ marginTop: 13, fontSize: 20, color: "var(--text-soft)", fontFamily: "var(--font-sans)" }}>
          {quoteText}
        </p>
        {estimate.checklist.length > 0 && (
          <div className={styles.checklist}>
            <h3>How to prepare</h3>
            <ul>
              {estimate.checklist.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        )}
        {!showForm ? (
          <div className={styles.actions}>
            <Button variant="accent" arrow onClick={() => setShowForm(true)} aria-expanded={showForm}>
              Request a quote
            </Button>
          </div>
        ) : (
          <div className={styles.formWrap}>
            <InquiryForm initialType="session" session={session} successMessage={successMessage} />
          </div>
        )}
      </div>
    );
  }

  const toggle = (id) => setSel((s) => ({ ...s, [id]: s[id] ? 0 : 1 }));
  const step = (extra, d) =>
    setSel((s) => ({ ...s, [extra.id]: Math.max(0, Math.min(Number(extra.maxQty) || 10, (Number(s[extra.id]) || 0) + d)) }));

  return (
    <div className={styles.panel}>
      <h2 className={styles.title}>Build your estimate</h2>
      {session.extras?.length > 0 && (
        <ul className={styles.list} aria-label="Optional extras">
          {session.extras.map((x) => {
            const on = Number(sel[x.id]) > 0;
            const multi = Number(x.maxQty) > 1;
            return (
              <li key={x.id} className={`${styles.extra} ${on ? styles.extraOn : ""}`}>
                {multi ? (
                  <div>
                    <span className={styles.name} style={{ display: "block" }}>{x.name}</span>
                    {x.note && <span className={styles.note}>{x.note}</span>}
                    <span className={styles.price} style={{ display: "block", marginTop: 2 }}>{x.price != null && x.price !== "" ? `${formatMoney(Number(x.price), currency)} each` : "Priced on request"}</span>
                  </div>
                ) : (
                  <label className={styles.check}>
                    <input type="checkbox" checked={on} onChange={() => toggle(x.id)} />
                    <span>
                      <span className={styles.name}>{x.name}</span>
                      {x.note && <span className={styles.note}>{x.note}</span>}
                    </span>
                  </label>
                )}
                {multi ? (
                  <span className={styles.qty} role="group" aria-label={`${x.name} quantity`}>
                    <button type="button" onClick={() => step(x, -1)} aria-label={`Fewer ${x.name}`}>
                      −
                    </button>
                    <output aria-live="polite">{Number(sel[x.id]) || 0}</output>
                    <button type="button" onClick={() => step(x, 1)} aria-label={`More ${x.name}`}>
                      +
                    </button>
                  </span>
                ) : (
                  <span className={styles.price}>{x.price != null && x.price !== "" ? `+ ${formatMoney(Number(x.price), currency)}` : "On request"}</span>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <div className={styles.total} aria-live="polite">
        <span className={styles.totalLabel}>Estimated total</span>
        <span className={styles.totalValue}>{formatMoney(estimate.total, currency)}</span>
      </div>
      {estimate.items.some((i) => i.amount === null) && <p className={styles.disclaimer}>Some extras are priced on request and are not included above.</p>}
      <p className={styles.disclaimer}>{note}</p>
      {estimate.checklist.length > 0 && (
        <div className={styles.checklist}>
          <h3>Your preparation checklist</h3>
          <ul>
            {estimate.checklist.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      )}
      {!showForm ? (
        <div className={styles.actions}>
          <Button variant="accent" arrow onClick={() => setShowForm(true)}>
            Send this estimate
          </Button>
        </div>
      ) : (
        <div className={styles.formWrap}>
          <InquiryForm initialType="session" session={session} estimateSummary={estimateSummary(session, estimate)} successMessage={successMessage} />
        </div>
      )}
    </div>
  );
}
