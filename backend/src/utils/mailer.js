const nodemailer = require("nodemailer");

let transporterPromise = null;
const smtpHost = process.env.SMTP_HOST;
const smtpPort = Number.parseInt(process.env.SMTP_PORT || "587", 10);
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;
const smtpFromEmail = process.env.SMTP_FROM_EMAIL;
const smtpFromName = process.env.SMTP_FROM_NAME || "App";

function canSendMail() {
  return Boolean(smtpHost);
}

async function getTransporter() {
  if (!transporterPromise) {
    transporterPromise = Promise.resolve(
      nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth:
          smtpUser || smtpPass
            ? {
                user: smtpUser,
                pass: smtpPass,
              }
            : undefined,
      })
    );
  }

  return transporterPromise;
}

async function sendMail(input) {
  if (!canSendMail()) {
    console.warn("SMTP is not configured. Skipping outgoing email:", input.subject);
    return { skipped: true };
  }

  const transporter = await getTransporter();

  await transporter.sendMail({
    from: `"${input.fromName || smtpFromName}" <${input.fromEmail || smtpFromEmail}>`,
    to: input.to,
    subject: input.subject,
    html: input.html,
    text: input.text,
    replyTo: input.replyTo,
  });

  return { skipped: false };
}

module.exports = { sendMail };
