"use client";

import { useEffect, useRef, useState } from "react";
import Button from "@/components/Site/Buttons/Button";
import { INQUIRY_TYPES, LIMITS, validateInquiry } from "@/lib/inquiry";
import styles from "./InquiryForm.module.css";

/**
 * Public inquiry form. Messages are delivered by the server to Rushdi's
 * configured address only; visitors cannot choose recipients.
 */
export default function InquiryForm({ initialType = "general", session, estimateSummary = "", successMessage, sessionsList = [] }) {
  const [values, setValues] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
    type: INQUIRY_TYPES[initialType] ? initialType : "general",
    sessionSlug: session?.slug || "",
  });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState("idle"); // idle | sending | sent | failed
  const [serverMessage, setServerMessage] = useState("");
  const startedAt = useRef(Date.now());
  const statusRef = useRef(null);

  useEffect(() => {
    if (state === "sent" || state === "failed") statusRef.current?.focus();
  }, [state]);

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload = {
      ...values,
      estimateSummary,
      company: form.get("company") || "",
      startedAt: startedAt.current,
    };
    const check = validateInquiry(payload);
    setErrors(check.errors);
    if (!check.ok) {
      const first = Object.keys(check.errors)[0];
      document.getElementById(`f-${first}`)?.focus();
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/send-mail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success !== false) {
        setServerMessage(data.preview ? data.message : "");
        setState("sent");
        setValues((v) => ({ ...v, message: "" }));
      } else {
        if (data.errors) setErrors(data.errors);
        setServerMessage(data.message || "Your message could not be sent.");
        setState("failed");
      }
    } catch {
      setServerMessage("You appear to be offline. Please try again in a moment.");
      setState("failed");
    }
  }

  if (state === "sent") {
    return (
      <div className={`${styles.status} ${styles.ok}`} role="status" tabIndex={-1} ref={statusRef}>
        {serverMessage || successMessage || "Thank you — your message has arrived."}
      </div>
    );
  }

  const fieldCls = (k) => `${k === "message" ? styles.textarea : styles.input} ${errors[k] ? styles.invalid : ""}`;
  const err = (k) =>
    errors[k] ? (
      <span id={`e-${k}`} className={styles.error}>
        {errors[k]}
      </span>
    ) : null;
  const aria = (k) => ({ "aria-invalid": !!errors[k] || undefined, "aria-describedby": errors[k] ? `e-${k}` : undefined });

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <fieldset className={styles.field} style={{ border: 0 }}>
        <legend className={styles.label}>I’d like to</legend>
        <div className={styles.types} style={{ marginTop: 8 }}>
          {Object.entries({ general: "Ask a question", consultation: "Book a free consultation", session: "Request a session" }).map(([k, label]) => (
            <label key={k} className={styles.type}>
              <input type="radio" name="type" value={k} checked={values.type === k} onChange={set("type")} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {values.type === "session" && sessionsList.length > 0 && (
        <div className={styles.field}>
          <label className={styles.label} htmlFor="f-sessionSlug">
            Session <span className={styles.optional}>(optional)</span>
          </label>
          <select id="f-sessionSlug" className={styles.select} value={values.sessionSlug} onChange={set("sessionSlug")}>
            <option value="">Not sure yet</option>
            {sessionsList.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="f-name">
            Name
          </label>
          <input id="f-name" className={fieldCls("name")} value={values.name} onChange={set("name")} autoComplete="name" maxLength={LIMITS.name} required {...aria("name")} />
          {err("name")}
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="f-email">
            Email
          </label>
          <input id="f-email" type="email" className={fieldCls("email")} value={values.email} onChange={set("email")} autoComplete="email" maxLength={LIMITS.email} required {...aria("email")} />
          {err("email")}
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="f-phone">
          Phone <span className={styles.optional}>(optional)</span>
        </label>
        <input id="f-phone" type="tel" className={fieldCls("phone")} value={values.phone} onChange={set("phone")} autoComplete="tel" maxLength={LIMITS.phone} {...aria("phone")} />
        {err("phone")}
      </div>

      {estimateSummary && (
        <div className={styles.field}>
          <span className={styles.label}>Your estimate</span>
          <p className={styles.summary}>{estimateSummary}</p>
        </div>
      )}

      <div className={styles.field}>
        <label className={styles.label} htmlFor="f-message">
          Message
        </label>
        <textarea
          id="f-message"
          className={fieldCls("message")}
          value={values.message}
          onChange={set("message")}
          maxLength={LIMITS.message}
          placeholder="Dates you have in mind, who will be photographed, anything I should know…"
          required
          {...aria("message")}
        />
        {err("message")}
      </div>

      <div className={styles.honey} aria-hidden="true">
        <label htmlFor="f-company">Company</label>
        <input id="f-company" name="company" tabIndex={-1} autoComplete="off" />
      </div>

      {state === "failed" && (
        <div className={`${styles.status} ${styles.fail}`} role="alert" tabIndex={-1} ref={statusRef}>
          {serverMessage}
        </div>
      )}

      <div>
        <Button type="submit" variant="accent" arrow disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Send message"}
        </Button>
      </div>
      <p className={styles.note}>Your details are only used to reply to you.</p>
    </form>
  );
}
