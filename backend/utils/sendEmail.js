const nodemailer = require("nodemailer");
require("dotenv").config();

const sendEmail = async (to, subject, text) => {
  try {
    
    let transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,        // 👈 apna gmail
        pass: process.env.EMAIL_PASS,     // 👈 app password
      },
    });

    await transporter.sendMail({
      from: "Pizza App",
      to,
      subject,
      text,
    });

    console.log("Email sent successfully ✅");
  } catch (error) {
    console.log("Email error ❌", error);
  }
};

module.exports = sendEmail;