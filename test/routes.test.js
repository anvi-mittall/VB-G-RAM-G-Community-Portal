// End-to-end route tests. Needs a throwaway database in TEST_DATABASE_URL.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import bcrypt from 'bcryptjs';
import { createPool } from '../lib/db.js';

const url = process.env.TEST_DATABASE_URL;
const options = { skip: url ? false : 'TEST_DATABASE_URL not set' };
const port = 3999, base = `http://localhost:${port}`, run = Date.now();
const workerEmail = `worker${run}@test.local`, adminEmail = `admin${run}@test.local`;
let server, pool;

// A tiny browser: keeps cookies and sends the CSRF token.
function client() {
  let cookie = '', token = '';
  const request = async (path, body) => {
    const res = await fetch(base + path, { method: body ? 'POST' : 'GET', redirect: 'manual', headers: { cookie }, body: body && new URLSearchParams(body) });
    cookie = res.headers.getSetCookie()[0]?.split(';')[0] || cookie;
    return { status: res.status, location: res.headers.get('location'), text: await res.text() };
  };
  return {
    get: request,
    rawPost: request,
    async post(path, body) {
      token = (await request('/contact')).text.match(/name="_csrf" value="([a-f0-9]+)"/)[1];
      return request(path, { ...body, _csrf: token });
    },
  };
}

before(async () => {
  if (!url) return;
  const env = { ...process.env, DATABASE_URL: url, DB_SSL: 'false', PORT: String(port), NODE_ENV: 'test', SESSION_SECRET: 'test-secret', FORCE_LOGIN_OTP: 'false', SMTP_HOST: '' };
  pool = createPool(env);
  await pool.query(readFileSync(new URL('../sql/schema.sql', import.meta.url), 'utf8'));
  await pool.query("INSERT INTO users(full_name,email,password_hash,role) VALUES('Test Admin',$1,$2,'admin')", [adminEmail, await bcrypt.hash('password123', 4)]);
  server = spawn(process.execPath, ['server.js'], { env, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    if (await fetch(base + '/health').then((r) => r.ok, () => false)) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('Server did not start');
});

after(async () => {
  server?.kill();
  if (!pool) return;
  await pool.query('DELETE FROM users WHERE email IN ($1,$2)', [workerEmail, adminEmail]);
  await pool.end();
});

test('POST without CSRF token is rejected', options, async () => {
  assert.equal((await client().rawPost('/login', { email: 'a@b.co', password: 'x' })).status, 403);
});

test('worker applies, admin approves, worker is notified', options, async () => {
  const worker = client(), admin = client();
  assert.equal((await worker.post('/register', { full_name: 'Test Worker', email: workerEmail, password: 'password123' })).location, '/dashboard');
  await worker.post('/apply', { applicant_name: 'Test Worker', job_card_number: 'T-1', district: 'Hisar', panchayat: 'Barwala', work_type: 'Water Conservation', requested_days: '10' });
  const { rows } = await pool.query('SELECT a.id FROM work_applications a JOIN users u ON u.id=a.user_id WHERE u.email=$1', [workerEmail]);
  assert.equal(rows.length, 1);
  assert.equal((await worker.get('/admin')).status, 403);

  assert.equal((await admin.post('/login', { email: adminEmail, password: 'password123' })).location, '/admin');
  await admin.post(`/admin/applications/${rows[0].id}/status`, { status: 'Approved' });
  assert.match((await worker.get('/notifications')).text, /Approved/);
});

test('worker changes password, then deletes the account', options, async () => {
  const worker = client();
  await worker.post('/login', { email: workerEmail, password: 'password123' });
  await worker.post('/profile/password', { current_password: 'password123', new_password: 'newpass123', confirm_password: 'newpass123' });
  assert.equal((await worker.post('/profile/delete', { confirm: 'DELETE', password: 'newpass123' })).location, '/');
  assert.equal((await pool.query('SELECT 1 FROM users WHERE email=$1', [workerEmail])).rowCount, 0);
});
