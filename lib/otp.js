import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';

export const OTP_TTL_MINUTES = 10;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_COOLDOWN_MS = 30 * 1000;

// 6-digit code from a cryptographically secure generator.
export const generateCode = () => String(randomInt(0, 1_000_000)).padStart(6, '0');

// Only an HMAC of the code is stored, never the code itself.
export const hashCode = (code, userId, secret) => createHmac('sha256', String(secret)).update(`${userId}:${code}`).digest('hex');

export function verifyCode(code, storedHash, userId, secret) {
  if (!/^\d{6}$/.test(String(code))) return false;
  const a = Buffer.from(hashCode(code, userId, secret), 'hex');
  const b = Buffer.from(String(storedHash), 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}

export function maskEmail(email) {
  const [name = '', domain = ''] = String(email).split('@');
  const shown = name.length <= 2 ? name[0] || '' : name.slice(0, 2);
  return `${shown}${'*'.repeat(Math.max(2, name.length - shown.length))}@${domain}`;
}
