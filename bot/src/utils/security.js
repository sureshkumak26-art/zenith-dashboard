import crypto from 'node:crypto';
import { env } from '../config/env.js';

export function generateOrderId() { return `BD-${Date.now()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`; }
export function generatePaymentId() { return `PAY-${crypto.randomUUID()}`; }
export function secureCustomId(action, paymentId) {
  const nonce = crypto.randomBytes(6).toString('hex');
  const mac = crypto.createHmac('sha256', env.paymentTokenSecret).update(`${action}:${paymentId}:${nonce}`).digest('hex').slice(0, 16);
  return `pay:${action}:${paymentId}:${nonce}:${mac}`;
}
export function parseSecureCustomId(customId) {
  const [, action, paymentId, nonce, mac] = customId.split(':');
  if (!action || !paymentId || !nonce || !mac) return null;
  const expected = crypto.createHmac('sha256', env.paymentTokenSecret).update(`${action}:${paymentId}:${nonce}`).digest('hex').slice(0, 16);
  return crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expected)) ? { action, paymentId } : null;
}
export function encryptedPaymentToken(data) {
  return crypto.createHmac('sha512', env.paymentTokenSecret).update(JSON.stringify(data)).digest('hex');
}
export function validateAmount(amount) {
  if (!Number.isFinite(amount) || amount < 1 || amount > 1000000) return 'Amount must be between 1 and 1,000,000 BDT.';
  return null;
}
