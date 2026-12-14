import nodemailer from 'nodemailer'

let transport

function getTransport() {
  if (transport) return transport
  transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT || 587) === 465,
    auth: process.env.SMTP_USER && process.env.SMTP_PASS ? {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    } : undefined,
  })
  return transport
}

export async function sendEmail({ to, subject, html, text }) {
  const missing = !process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS || process.env.SMTP_PASS === 'replace-me'
  if (missing) {
    console.log('[email fallback]', { to, subject, html, text })
    return { provider: 'fallback-log', accepted: [to], preview: html, textPreview: text }
  }

  const result = await getTransport().sendMail({
    from: process.env.EMAIL_FROM || 'CarbonX <no-reply@carbonx.app>',
    to,
    subject,
    html,
    text,
  })

  return { provider: 'smtp', accepted: result.accepted, rejected: result.rejected, messageId: result.messageId }
}
