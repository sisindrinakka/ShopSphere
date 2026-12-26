import nodemailer from 'nodemailer'

export const getMailConfiguration = () => {
  const host = process.env.SMTP_HOST
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  const from = process.env.SMTP_FROM

  return {
    configured: Boolean(host && user && pass && from),
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    user,
    pass,
    from,
  }
}

export const sendPasswordResetEmail = async (email, otp) => {
  const mail = getMailConfiguration()

  if (!mail.configured) {
    return false
  }

  const transporter = nodemailer.createTransport({
    host: mail.host,
    port: mail.port,
    secure: mail.secure,
    auth: {
      user: mail.user,
      pass: mail.pass,
    },
  })

  await transporter.sendMail({
    from: mail.from,
    to: email,
    subject: 'Your ShopSphere password reset OTP',
    text: `Your ShopSphere password reset OTP is ${otp}. It expires in 5 minutes. Do not share this code.`,
  })

  return true
}
