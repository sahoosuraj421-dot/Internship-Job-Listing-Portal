// Decoupled notification service. Callers use queue* functions and never await them.
let transporter = null;

function getTransporter() {
  if (transporter !== null) return transporter;
  if (!process.env.SMTP_HOST) return (transporter = false); // mock mode
  transporter = require('nodemailer').createTransport({
    host: process.env.SMTP_HOST,
    port: +process.env.SMTP_PORT || 587,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  return transporter;
}

async function send({ to, subject, text }) {
  const t = getTransporter();
  if (!t) {
    console.log(`[MOCK EMAIL] to=${to} | ${subject}\n${text}`);
    return;
  }
  await t.sendMail({ from: process.env.MAIL_FROM, to, subject, text });
}

function queueApplicationEmail({ application, opportunity }) {
  setImmediate(async () => {
    try {
      await send({
        to: application.applicant.email,
        subject: `Application received: ${opportunity.title} at ${opportunity.companyName}`,
        text: `Hi ${application.applicant.fullName},\n\nWe received your application for ${opportunity.title} at ${opportunity.companyName} (Tracking ID: ${application._id}).\nStatus: ${application.status}\n\nGood luck!`,
      });
    } catch (err) {
      console.error('Email failed:', err.message);
    }
  });
}

function queueStatusUpdateEmail({ application, opportunity }) {
  if (!application?.applicant?.email || !opportunity) return;
  setImmediate(async () => {
    try {
      await send({
        to: application.applicant.email,
        subject: `Application status updated: ${opportunity.title} at ${opportunity.companyName}`,
        text: `Hi ${application.applicant.fullName},\n\nYour application (Tracking ID: ${application._id}) for ${opportunity.title} at ${opportunity.companyName} has been updated to: ${application.status}.\n\nBest regards,\nInternship & Job Listing Portal Team`,
      });
    } catch (err) {
      console.error('Status email failed:', err.message);
    }
  });
}

module.exports = { queueApplicationEmail, queueStatusUpdateEmail };
