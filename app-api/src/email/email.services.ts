import nodemailer, { type Transporter } from 'nodemailer';

interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

let cachedTransporter: Transporter | null = null;
let warned = false;

function getTransporter(): Transporter | null {
  if (cachedTransporter) return cachedTransporter;
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !port || !user || !pass) {
    if (!warned) {
      console.warn(
        '[email] SMTP_* env vars not configured — emails will be logged to console only',
      );
      warned = true;
    }
    return null;
  }
  cachedTransporter = nodemailer.createTransport({
    host,
    port: Number(port),
    secure: Number(port) === 465,
    auth: { user, pass },
  });
  return cachedTransporter;
}

export const emailService = {
  async send(message: EmailMessage): Promise<void> {
    const transporter = getTransporter();
    const from = process.env.SMTP_FROM ?? 'TagShop Video <no-reply@tagshop.local>';
    if (!transporter) {
      console.log('\n────── EMAIL (dev) ──────');
      console.log(`To:      ${message.to}`);
      console.log(`Subject: ${message.subject}`);
      console.log(message.text);
      console.log('─────────────────────────\n');
      return;
    }
    await transporter.sendMail({
      from,
      to: message.to,
      subject: message.subject,
      text: message.text,
      ...(message.html ? { html: message.html } : {}),
    });
  },
};
