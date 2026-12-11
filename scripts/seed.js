// Adds demo accounts and sample data so the portal never looks empty: npm run seed
// Safe to run many times. It only adds what is missing.
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { createPool } from '../lib/db.js';

const PASSWORD = process.env.SEED_PASSWORD || 'Demo@12345';
const pool = createPool();
const day = (offset) => { const d = new Date(); d.setDate(d.getDate() + offset); return d.toISOString().slice(0, 10); };

async function upsertUser(name, email, role, mobile, job, hash) {
  const r = await pool.query(
    `INSERT INTO users(full_name,email,mobile,job_card_number,password_hash,role) VALUES($1,$2,$3,$4,$5,$6)
     ON CONFLICT (email) DO UPDATE SET full_name=EXCLUDED.full_name RETURNING id`, [name, email, mobile, job, hash, role]);
  return r.rows[0].id;
}

try {
  const hash = await bcrypt.hash(PASSWORD, 10);
  const admin = await upsertUser('Admin Demo', 'admin@mgnregs.demo', 'admin', '9000000001', null, hash);
  const officer = await upsertUser('Field Officer Demo', 'officer@mgnregs.demo', 'officer', '9000000002', null, hash);
  const workers = [
    ['Ramesh Kumar', 'worker@mgnregs.demo', '9876500001', 'HR-05-001-001234'],
    ['Sunita Devi', 'sunita@mgnregs.demo', '9876500002', 'PB-12-004-005678'],
    ['Mahesh Patel', 'mahesh@mgnregs.demo', '9876500003', 'RJ-08-011-009012'],
  ];
  const ids = [];
  for (const [n, e, m, j] of workers) ids.push(await upsertUser(n, e, 'worker', m, j, hash));

  const plan = [
    [0, 'Hisar', 'Barwala', 'Water Conservation', 30, 'Approved', 'Pond desilting near the village school.', 29.1492, 75.7217],
    [0, 'Hisar', 'Barwala', 'Tree Plantation', 15, 'Pending', 'Roadside plantation before monsoon.', 29.1530, 75.7300],
    [1, 'Sirsa', 'Dabwali', 'Rural Road Maintenance', 40, 'Approved', 'Link road repair between two hamlets.', 29.9500, 74.7300],
    [1, 'Sirsa', 'Dabwali', 'Land Development', 20, 'Completed', 'Levelling of community land.', 29.9560, 74.7400],
    [2, 'Jaipur', 'Chomu', 'Irrigation Work', 25, 'Pending', 'Cleaning of a small irrigation channel.', 27.1700, 75.7200],
    [2, 'Jaipur', 'Chomu', 'Village Asset Work', 10, 'Rejected', 'Duplicate request for the same site.', 27.1750, 75.7250],
  ];
  const appIds = [];
  for (const [w, district, panchayat, type, days, status, notes, lat, lng] of plan) {
    const uid = ids[w];
    const exists = await pool.query('SELECT id FROM work_applications WHERE user_id=$1 AND work_type=$2 AND panchayat=$3', [uid, type, panchayat]);
    let id = exists.rows[0]?.id;
    if (!id) {
      const r = await pool.query(
        `INSERT INTO work_applications(user_id,applicant_name,job_card_number,district,panchayat,work_type,requested_days,preferred_start_date,notes,status,admin_note,location_lat,location_lng)
         VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING id`,
        [uid, workers[w][0], workers[w][3], district, panchayat, type, days, day(3), notes, status,
          status === 'Rejected' ? 'Already covered by an earlier request.' : status === 'Pending' ? null : 'Approved after site check.', lat, lng]);
      id = r.rows[0].id;
      await pool.query("INSERT INTO application_status_history(application_id,status,note,changed_by) VALUES($1,'Pending','Application submitted',$2)", [id, uid]);
      if (status !== 'Pending') await pool.query('INSERT INTO application_status_history(application_id,status,note,changed_by) VALUES($1,$2,$3,$4)', [id, status, 'Reviewed by the field officer', admin]);
      await pool.query('INSERT INTO notifications(user_id,application_id,title,message,is_read) VALUES($1,$2,$3,$4,$5)',
        [uid, id, status === 'Pending' ? 'Work request submitted' : 'Application status updated', `Your work request #${id} is now ${status}.`, status === 'Pending']);
    }
    appIds.push({ id, status });
  }

  // 14 days of attendance for approved/completed requests
  for (const a of appIds.filter((x) => x.status === 'Approved' || x.status === 'Completed')) {
    for (let i = 1; i <= 14; i++) {
      const d = new Date(); d.setDate(d.getDate() - i);
      if (d.getDay() === 0) continue; // no Sunday work
      await pool.query('INSERT INTO attendance(application_id,work_date,status,marked_by) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING', [a.id, d.toISOString().slice(0, 10), i % 6 === 0 ? 'Absent' : 'Present', officer]);
    }
  }

  const payCount = await pool.query('SELECT COUNT(*)::int c FROM wage_payments');
  if (payCount.rows[0].c === 0) {
    const pay = [[0, 2400, 'Week 1', 'Processed', 'DEMO-REF-1001'], [0, 1800, 'Week 2', 'Pending', null], [1, 3300, 'Week 1', 'Processed', 'DEMO-REF-1002'], [1, 2700, 'Week 2', 'Processed', 'DEMO-REF-1003'], [2, 1500, 'Week 1', 'On Hold', 'Awaiting verification']];
    for (const [w, amount, period, status, ref] of pay) await pool.query('INSERT INTO wage_payments(user_id,amount,period,status,reference_note,created_by) VALUES($1,$2,$3,$4,$5,$6)', [ids[w], amount, period, status, ref, officer]);
  }
  const gCount = await pool.query('SELECT COUNT(*)::int c FROM grievances');
  if (gCount.rows[0].c === 0) {
    await pool.query("INSERT INTO grievances(user_id,subject,category,description,status,admin_note) VALUES($1,'Payment delayed','Payment','My week 2 wage payment is still pending.','In Review','Checking with the account section.'),($2,'Need shade at work site','Worksite','Please arrange drinking water and shade at the site.','Resolved','Arrangements made at the site.')", [ids[0], ids[1]]);
    await pool.query("INSERT INTO feedback(user_id,rating,message) VALUES($1,5,'Very easy to apply and track my request.'),($2,4,'Useful portal, would like more Hindi pages.')", [ids[0], ids[1]]);
    await pool.query("INSERT INTO contact_messages(name,email,subject,message) VALUES('Anita Sharma','anita@example.com','Question about job card','How can I get my digital job card?')");
  }
  console.log('Demo data is ready.\n');
  console.log('Log in with password:', PASSWORD);
  console.log('  Admin   : admin@mgnregs.demo');
  console.log('  Officer : officer@mgnregs.demo');
  console.log('  Worker  : worker@mgnregs.demo');
} catch (e) {
  console.error('Seeding failed:', e.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
