"use client";

import { useState } from "react";
import Button from "@/components/Site/Buttons/Button";
import styles from "./Booking.module.css";

/**
 * Ponxia booking (embed or link) with a plain inquiry fallback. Ponxia remains
 * the system of record; this site never stores appointments or payments.
 */
export default function Booking({ booking, sessionName }) {
  const [loaded, setLoaded] = useState(false);
  if (booking.mode === "ponxia-embed") {
    return (
      <div className={styles.wrap}>
        <div className={styles.frame}>
          {!loaded && <p className={styles.loading}>Loading the booking calendar…</p>}
          <iframe
            src={booking.embedUrl}
            title={`Book ${sessionName} — scheduling by Ponxia`}
            loading="lazy"
            onLoad={() => setLoaded(true)}
            className={styles.iframe}
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
        <p className={styles.fallback}>
          Calendar not showing?{" "}
          <a href={booking.url} target="_blank" rel="noopener noreferrer">
            Open the booking page
          </a>{" "}
          or <a href={`/contact?type=session`}>send a message</a>.
        </p>
      </div>
    );
  }
  if (booking.mode === "ponxia-link" || booking.mode === "external") {
    return (
      <div className={styles.actions}>
        <Button href={booking.url} variant="accent" arrow>
          Choose a date
        </Button>
        <Button href="/contact?type=session" variant="outline">
          Ask a question first
        </Button>
      </div>
    );
  }
  return null;
}
