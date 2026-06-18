const nodemailer = require("nodemailer");

import { NextResponse } from "next/server";
import { connectToDb } from "@/libs/connectToDb";
import Contact from "@/models/Contact/ContactModel";

export async function POST(request) {
  try {
    const reqBody = await request.json();
    const { name, email, subject, message } = reqBody;

    const messageOption = {
      from: process.env.NODEMAILER_EMAIL,
      to: process.env.NODEMAILER_EMAIL,
      replyTo: email,
      cc: email,
      subject: subject,
      text: message,
      html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Query Response from Rushdi Ashique</title>
      </head>
      <body>
        <div style="font-family: Arial, sans-serif;">
        <h1>Hi ${name},</h1>
        <h2>Thank you for your inquiry!</h2>
        <p>I have received your query and will get back to you as soon as possible. In the meantime, here's a summary of your query:</p>
        
        <blockquote style="border-left: 4px solid #007bff; padding: 10px; background-color: #f5f5f5;">
            "${message}"
        </blockquote>
        
        <p>If you have any additional details or would like to provide more information, please feel free to reply to this email.</p>
        
        <p>Thank you for stopping by. I look forward to assisting you.</p>
        
        <p>Sincerely,<br>Rushdi Ashique<br>Mobile & WhatsApp: +1 613 220 1165<br><br><a href="https://www.rushdicaptures.com/">Rushdi-Captures</a></p>
        </div>
      </body>
      </html>
      `,
    };

    let transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.NODEMAILER_EMAIL,
        pass: process.env.NODEMAILER_PW,
      },
    });

    await transporter.sendMail(messageOption);

    // Save the submission to the DB. Log but don't fail the request — email already sent.
    try {
      await connectToDb();
      await Contact.create({ name, email, subject, message });
    } catch (dbErr) {
      console.warn("Contact save failed:", dbErr.message);
    }

    return new NextResponse(
      JSON.stringify({ success: true, message: "Message delivered" }),
      { status: 250, headers: { "content-type": "application/json" } }
    );
  } catch (error) {
    console.log("point 4 ..............error");
    return new NextResponse(
      JSON.stringify({ success: false, message: "Message delivery failed" }),
      { status: 401, headers: { "content-type": "application/json" } }
    );
  }
}
