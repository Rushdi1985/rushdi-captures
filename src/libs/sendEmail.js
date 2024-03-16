import axios from "axios";

const sendEmail = async ({ name, email, subject, message }) => {
  try {
    console.log({ name, email, subject, message });
    const response = await axios({
      method: "POST",
      url: "/api/send-mail",
      data: {
        name,
        email,
        subject,
        message,
      },
    });

    return response;
  } catch (error) {
    console.log({ error });
  }
};

export default sendEmail;
