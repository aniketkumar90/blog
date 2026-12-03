let nodemailer;
try {
  nodemailer = require('nodemailer');
} catch {
  nodemailer = null;
}

const getTransporter = () => {
  const user = process.env.SMTP_USER || process.env.SMTP_EMAIL;
  const pass = process.env.SMTP_PASS || process.env.SMTP_PASSWORD || process.env.GMAIL_APP_PASSWORD;
  if (!nodemailer) return { transporter: null, reason: 'nodemailer_missing' };
  if (!user || !pass) return { transporter: null, reason: 'smtp_not_configured' };

  return {
    transporter: nodemailer.createTransport({
      service: process.env.SMTP_SERVICE || 'gmail',
      auth: { user, pass },
    }),
    reason: null,
  };
};

const sendLeadNotificationEmails = async (inquiry) => {
  const { transporter, reason } = getTransporter();
  const to = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.SMTP_USER || process.env.SMTP_EMAIL;
  if (!transporter || !to) {
    return { sent: false, reason: reason || 'notification_email_not_configured' };
  }

  const safe = (value) => String(value || 'Not provided').replace(/[<>]/g, '');
  const subject = `New demo request${inquiry?.name ? ` from ${safe(inquiry.name)}` : ''}`;
  const details = [
    `Name: ${safe(inquiry?.name)}`,
    `Work email: ${safe(inquiry?.email)}`,
    `Phone: ${safe(inquiry?.phone)}`,
    `Company: ${safe(inquiry?.companyName)}`,
    `Team size: ${safe(inquiry?.teamSize)}`,
    `Requirements: ${safe(inquiry?.requirements || inquiry?.message)}`,
  ].join('\n');

  try {
    await transporter.sendMail({
      from: `Digital Business Desk <${process.env.SMTP_USER || process.env.SMTP_EMAIL}>`,
      to,
      subject,
      text: details,
    });
    return { sent: true };
  } catch (error) {
    console.error('[EmailService] Lead notification failed:', error.message);
    return { sent: false, reason: 'send_failed' };
  }
};

module.exports = { sendLeadNotificationEmails, getTransporter };
