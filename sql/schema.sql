-- MGNREGS Community Portal: educational demo database
-- Never store Aadhaar numbers or bank credentials. Login OTPs are stored only as short-lived HMAC hashes.
CREATE TABLE IF NOT EXISTS users (
 id SERIAL PRIMARY KEY, full_name VARCHAR(100) NOT NULL, email VARCHAR(150) UNIQUE NOT NULL,
 mobile VARCHAR(15), job_card_number VARCHAR(50), password_hash VARCHAR(255) NOT NULL,
 role VARCHAR(20) NOT NULL DEFAULT 'worker', created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'worker';
ALTER TABLE users ADD COLUMN IF NOT EXISTS mobile VARCHAR(15);
ALTER TABLE users ADD COLUMN IF NOT EXISTS job_card_number VARCHAR(50);
CREATE TABLE IF NOT EXISTS work_applications (
 id SERIAL PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 applicant_name VARCHAR(100) NOT NULL, job_card_number VARCHAR(50) NOT NULL,
 district VARCHAR(100) NOT NULL, panchayat VARCHAR(100) NOT NULL,
 work_type VARCHAR(80) NOT NULL, requested_days INTEGER NOT NULL CHECK(requested_days BETWEEN 1 AND 125),
 preferred_start_date DATE, notes VARCHAR(500),
 status VARCHAR(20) NOT NULL DEFAULT 'Pending' CHECK(status IN ('Pending','Approved','Rejected','Completed')),
 admin_note VARCHAR(500), created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_work_applications_user ON work_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_work_applications_status ON work_applications(status);
CREATE TABLE IF NOT EXISTS contact_messages (
 id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL, email VARCHAR(150) NOT NULL,
 subject VARCHAR(150) NOT NULL, message VARCHAR(2000) NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS notifications (
 id SERIAL PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 application_id INTEGER REFERENCES work_applications(id) ON DELETE CASCADE,
 title VARCHAR(150) NOT NULL, message VARCHAR(500) NOT NULL,
 is_read BOOLEAN NOT NULL DEFAULT FALSE, created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read, created_at DESC);

-- Additional portfolio features: digital card, attendance, wage demo, grievances,
-- private document metadata and audit trail.
ALTER TABLE users ADD COLUMN IF NOT EXISTS card_token UUID UNIQUE;
CREATE TABLE IF NOT EXISTS grievances (
 id SERIAL PRIMARY KEY,
 user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 subject VARCHAR(150) NOT NULL,
 category VARCHAR(60) NOT NULL DEFAULT 'General',
 description VARCHAR(2000) NOT NULL,
 status VARCHAR(20) NOT NULL DEFAULT 'Open' CHECK(status IN ('Open','In Review','Resolved','Rejected')),
 admin_note VARCHAR(500),
 created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_grievances_user ON grievances(user_id,created_at DESC);
CREATE TABLE IF NOT EXISTS attendance (
 id SERIAL PRIMARY KEY,
 application_id INTEGER NOT NULL REFERENCES work_applications(id) ON DELETE CASCADE,
 work_date DATE NOT NULL,
 status VARCHAR(10) NOT NULL CHECK(status IN ('Present','Absent')),
 marked_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE(application_id,work_date)
);
CREATE TABLE IF NOT EXISTS wage_payments (
 id SERIAL PRIMARY KEY,
 user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 amount NUMERIC(12,2) NOT NULL CHECK(amount > 0),
 period VARCHAR(80) NOT NULL,
 status VARCHAR(20) NOT NULL DEFAULT 'Pending' CHECK(status IN ('Pending','Processed','On Hold')),
 reference_note VARCHAR(100),
 created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS user_documents (
 id SERIAL PRIMARY KEY,
 user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 stored_name VARCHAR(255) NOT NULL,
 original_name VARCHAR(255) NOT NULL,
 mime_type VARCHAR(100) NOT NULL,
 size_bytes INTEGER NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS audit_logs (
 id BIGSERIAL PRIMARY KEY,
 user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
 action VARCHAR(100) NOT NULL,
 details VARCHAR(500),
 created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC);
ALTER TABLE work_applications ADD COLUMN IF NOT EXISTS location_lat NUMERIC(10,7);
ALTER TABLE work_applications ADD COLUMN IF NOT EXISTS location_lng NUMERIC(10,7);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
 id SERIAL PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 token_hash VARCHAR(64) NOT NULL UNIQUE, expires_at TIMESTAMPTZ NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS feedback (
 id SERIAL PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 rating SMALLINT NOT NULL CHECK(rating BETWEEN 1 AND 5), message VARCHAR(1000),
 created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS application_status_history (
 id BIGSERIAL PRIMARY KEY,
 application_id INTEGER NOT NULL REFERENCES work_applications(id) ON DELETE CASCADE,
 status VARCHAR(20) NOT NULL CHECK(status IN ('Pending','Approved','Rejected','Completed')),
 note VARCHAR(500),
 changed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_app_status_history ON application_status_history(application_id,created_at);

INSERT INTO application_status_history(application_id,status,note) SELECT a.id,a.status,'Current status copied during demo portal upgrade' FROM work_applications a WHERE NOT EXISTS (SELECT 1 FROM application_status_history h WHERE h.application_id=a.id);
-- Normalize legacy default role values from earlier iterations of this demo.
ALTER TABLE users ALTER COLUMN role SET DEFAULT 'worker';
UPDATE users SET role='worker' WHERE role IS NULL OR role='user';

-- Email OTP (two-step login)
ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_enabled BOOLEAN NOT NULL DEFAULT FALSE;
CREATE TABLE IF NOT EXISTS login_otps (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code_hash VARCHAR(64) NOT NULL,
  attempts SMALLINT NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_login_otps_user ON login_otps(user_id, created_at DESC);

-- VB-G RAM G: raise the old 100-day limit on existing databases
ALTER TABLE work_applications DROP CONSTRAINT IF EXISTS work_applications_requested_days_check;
ALTER TABLE work_applications ADD CONSTRAINT work_applications_requested_days_check CHECK(requested_days BETWEEN 1 AND 125);
