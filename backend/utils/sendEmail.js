const nodemailer = require("nodemailer");

const sendEmail = async (to, subject, text) => {
  try {

    let transporter = nodemailer.createTransport({
      host: "sandbox.smtp.mailtrap.io",
      port: 2525,
      auth: {
        user: "ca225e94bc468f",
        pass: "5ee2ebd86533a8"
      }
    });

    await transporter.sendMail({
      from: '"Pizza App" <test@mail.com>',
      to,
      subject,
      text,
    });

    console.log("REAL EMAIL SENT ✅");

  } catch (error) {
    console.log("EMAIL ERROR ❌");
    console.log(error.message);
  }
};

module.exports = sendEmail;