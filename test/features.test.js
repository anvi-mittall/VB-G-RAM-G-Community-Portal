import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateWages } from '../public/js/wage.js';
import { createRateLimiter } from '../lib/rateLimit.js';

test('wage calculator multiplies days by daily wage', () => {
  const r = calculateWages({ days: 10, dailyWage: 300 });
  assert.equal(r.ok, true); assert.equal(r.gross, 3000); assert.equal(r.net, 3000);
});
test('wage calculator applies deduction', () => assert.equal(calculateWages({ days: 5, dailyWage: 200, deduction: 100 }).net, 900));
test('wage calculator rejects bad input', () => {
  assert.equal(calculateWages({ days: 0, dailyWage: 300 }).ok, false);
  assert.equal(calculateWages({ days: 126, dailyWage: 300 }).ok, false);
  assert.equal(calculateWages({ days: 5, dailyWage: -1 }).ok, false);
  assert.equal(calculateWages({ days: 1, dailyWage: 100, deduction: 500 }).ok, false);
});
test('rate limiter blocks after max attempts and resets after the window', () => {
  let t = 0;
  const limiter = createRateLimiter({ windowMs: 1000, max: 3, now: () => t });
  assert.equal(limiter.check('ip').allowed, true);
  assert.equal(limiter.check('ip').allowed, true);
  assert.equal(limiter.check('ip').allowed, true);
  const blocked = limiter.check('ip');
  assert.equal(blocked.allowed, false); assert.ok(blocked.retryAfterMs > 0);
  assert.equal(limiter.check('other').allowed, true);
  t = 1500;
  assert.equal(limiter.check('ip').allowed, true);
});

import { generateCode, hashCode, verifyCode, maskEmail } from '../lib/otp.js';
test('otp codes are six digits and verify correctly', () => {
  const code = generateCode();
  assert.match(code, /^\d{6}$/);
  const h = hashCode(code, 7, 'secret');
  assert.equal(verifyCode(code, h, 7, 'secret'), true);
  assert.equal(verifyCode('000000' === code ? '111111' : '000000', h, 7, 'secret'), false);
  assert.equal(verifyCode(code, h, 8, 'secret'), false);
  assert.equal(verifyCode(code, h, 7, 'other-secret'), false);
  assert.equal(verifyCode('12ab56', h, 7, 'secret'), false);
});
test('email masking hides most of the name', () => {
  assert.equal(maskEmail('ramesh.kumar@gmail.com'), 'ra**********@gmail.com');
  assert.match(maskEmail('a@x.com'), /^a\*\*@x\.com$/);
});

import fs from 'node:fs';
import { workTypes, SKILLS, workTypeNames } from '../lib/workTypes.js';
test('work types: unique names, valid skills, every image file exists', () => {
  assert.equal(workTypeNames.size, workTypes.length);
  for (const s of SKILLS) assert.ok(workTypes.some((w) => w.skill === s.key), `no work for ${s.key}`);
  for (const w of workTypes) {
    assert.ok(SKILLS.some((s) => s.key === w.skill), `bad skill on ${w.name}`);
    assert.ok(w.tasks.length >= 2 && w.description.length > 20);
    assert.ok(fs.existsSync(new URL('../public' + w.image, import.meta.url)), `missing image ${w.image}`);
  }
});
