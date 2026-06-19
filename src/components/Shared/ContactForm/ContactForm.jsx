"use client";
import { garamond } from "@/constants/fonts";
import useContactForm from "@/hooks/useContactForm";
import sendEmail from "@/libs/sendEmail";
import { useState } from "react";
import "./ContactForm.css";

const ContactForm = ({ settings = {} }) => {
  const location = settings.location || "Ottawa, Ontario, Canada";
  const phone = settings.phone || "+1 613 220 1165";
  const email = settings.email || "rushdi.ashique@gmail.com";
  const telHref = `tel:${phone.replace(/[^\d+]/g, "")}`;

  const { values, handleChange } = useContactForm();

  const [responseMessage, setResponseMessage] = useState({
    isSuccessful: false,
    message: "",
  });
  const [messageSending, setMessageSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setMessageSending(true);
      const res = await sendEmail({
        name: values.name,
        email: values.email,
        subject: values.subject,
        message: values.message,
      });
      if (res.status === 250) {
        setResponseMessage({
          isSuccessful: true,
          message: "Thank you for your message.",
        });
      }
    } catch (e) {
      setResponseMessage({
        isSuccessful: false,
        message: "Oops something went wrong. Please try again.",
      });
    }
    setMessageSending(false);
  };

  return (
    <>
      {/* SECTION A — page hero */}
      <section className="contact__hero">
        <span className="contact__hero-label">Get in Touch</span>
        <h1 className={`contact__hero-title ${garamond.className}`}>
          Let&apos;s Connect
        </h1>
        <p className="contact__hero-subtitle">Tell me about your vision</p>
      </section>

      {/* SECTION B — main content */}
      <section className="contact__main">
        <div className="contact__grid">
          {/* LEFT — contact info */}
          <div className="contact__info">
            <span className="contact__info-label">Contact Details</span>
            <span className="contact__divider" />

            <div className="contact__info-blocks">
              <div className="contact__info-block">
                <span className="contact__info-key">Location</span>
                <span className="contact__info-val">{location}</span>
              </div>
              <div className="contact__info-block">
                <span className="contact__info-key">Phone</span>
                <a className="contact__info-val" href={telHref}>
                  {phone}
                </a>
              </div>
              <div className="contact__info-block">
                <span className="contact__info-key">Email</span>
                <a className="contact__info-val" href={`mailto:${email}`}>
                  {email}
                </a>
              </div>
            </div>

            <div className="contact__social">
              <a
                className="contact__social-link"
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                ig
              </a>
              <a
                className="contact__social-link"
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                fb
              </a>
              <a
                className="contact__social-link"
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter"
              >
                tw
              </a>
            </div>

            <div className="contact__availability">
              Currently accepting bookings for 2026–2027
            </div>
          </div>

          {/* RIGHT — form */}
          <form className="contact__form" onSubmit={handleSubmit}>
            <input
              className="contact__input"
              required
              type="text"
              name="name"
              id="name"
              onChange={handleChange}
              value={values.name}
              placeholder="Name"
            />
            <input
              className="contact__input"
              required
              type="email"
              name="email"
              id="email"
              placeholder="Email"
              value={values.email}
              onChange={handleChange}
            />
            <input
              className="contact__input"
              required
              type="text"
              name="subject"
              id="subject"
              placeholder="Subject / Title"
              value={values.subject}
              onChange={handleChange}
            />
            <textarea
              className="contact__input contact__textarea"
              required
              name="message"
              id="message"
              onChange={handleChange}
              value={values.message}
              placeholder="Message"
              rows={5}
            />
            <button
              className="contact__submit"
              type="submit"
              disabled={messageSending}
            >
              {messageSending ? "Sending…" : "Submit"}
            </button>

            <p className="contactResponseNote">
              I typically respond within 24 hours.
            </p>

            {!!responseMessage.message && (
              <p
                className={
                  responseMessage.isSuccessful
                    ? "contact__msg contact__msg--success"
                    : "contact__msg contact__msg--error"
                }
              >
                {responseMessage.message}
              </p>
            )}
          </form>
        </div>
      </section>
    </>
  );
};

export default ContactForm;
