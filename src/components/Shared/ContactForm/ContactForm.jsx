"use client";
import useContactForm from "@/hooks/useContactForm";
import sendEmail from "@/libs/sendEmail";
import { useState } from "react";
import Button from "../Button/Button";
import Container from "../Container/Container";

import Title from "../Title/Title";
import "./ContactForm.css";
import Input from "./Input";
import Social from "./Social";

const ContactForm = () => {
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
    <Container className="contact__form__container">
      <Title
        text="LET’S MAKE SOMETHING AMAZING TOGETHER"
        className={"contact__form__title"}
      />
      <form className="contact__form" onSubmit={handleSubmit}>
        <Input
          required
          type="text"
          name="name"
          id="name"
          onChange={handleChange}
          value={values.name}
          placeholder={"Name"}
        />
        <Input
          required
          type="email"
          name="email"
          id="email"
          placeholder="Email"
          value={values.email}
          onChange={handleChange}
          // placeholder={"Email"}
        />
        <Input
          required
          type="text"
          name="subject"
          id="subject"
          placeholder="Subject / Title"
          value={values.subject}
          onChange={handleChange}
        />
        <Input
          required
          type="text"
          name="message"
          id="message"
          onChange={handleChange}
          value={values.message}
          isTextarea={true}
          placeholder={"Message"}
          rows={5}
        />
        <Button
          className={"contact__form__btn"}
          text={"Submit"}
          type="submit"
          disabled={messageSending}
        />
      </form>
      {!!responseMessage && <>{responseMessage.message}</>}
      {/* ---social */}
      <div className="contact__form__social">
        <Social />
      </div>
    </Container>
  );
};

export default ContactForm;
