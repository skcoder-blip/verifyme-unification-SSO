import nodemailer from 'nodemailer';
import config from '../../../../config/config';
import SMTPTransport from 'nodemailer/lib/smtp-transport';

const transporter = nodemailer.createTransport({
  name: config.MAIL_HOST,
  host: config.MAIL_HOST,
  port: config.MAIL_PORT,
  auth: { user: config.FROM_EMAIL, pass: config.MAIL_PASS },
  secure: false,
  secureConnection: false,
  tls: { ciphers: 'SSLv3' },
} as unknown as SMTPTransport.Options);

interface Params {
  to: string;
  subject: string;
  html: string;
}

const sendMail = async ({ to, subject, html }: Params) =>
  await transporter.sendMail({
    from: `${config.FROM_EMAIL}`,
    to,
    subject: subject,
    html: html,
  });

export { sendMail };
