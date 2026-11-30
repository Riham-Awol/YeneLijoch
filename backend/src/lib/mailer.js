import nodemailer from 'nodemailer';
import { env, isTest } from '../config/env.js';
import { logger } from '../config/logger.js';

/*
 * Real SMTP when SMTP_HOST is set (required in production).
 * Development without SMTP: the full email is written to the server log so the flow can be tested locally.
 * Tests: emails are captured in memory (see getOutbox()).
 */
const outbox = [];
export const getOutbox = () => outbox;
export const clearOutbox = () => outbox.splice(0, outbox.length);

let transport;
function getTransport() {
  if (transport) return transport;
  if (env.SMTP_HOST) {
    transport = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    });
  }
  return transport;
}

export async function sendMail({ to, subject, text }) {
  if (isTest) {
    outbox.push({ to, subject, text });
    return;
  }
  const t = getTransport();
  if (!t) {
    logger.warn({ to, subject }, `SMTP not configured — development email follows:\n\n${text}\n`);
    return;
  }
  await t.sendMail({ from: env.MAIL_FROM, to, subject, text });
}
