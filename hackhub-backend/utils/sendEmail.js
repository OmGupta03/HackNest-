const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER || 'noreply@hacknest.com',
    pass: process.env.EMAIL_PASS || 'pass',
  },
});

const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || '"HackNest" <noreply@hacknest.com>',
      to,
      subject,
      html,
    });
  } catch (err) {
    // deliberately don't throw — a failed email should never break the actual API action
    console.error('Email send failed:', err.message);
  }
};

module.exports = sendEmail;
