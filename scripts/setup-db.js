// Creates all tables: npm run db:setup  (safe to run many times)
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createPool } from '../lib/db.js';

const sql = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../sql/schema.sql'), 'utf8');
const pool = createPool();
try {
  await pool.query(sql);
  console.log('Database schema is ready.');
} catch (e) {
  console.error('Database setup failed:', e.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
