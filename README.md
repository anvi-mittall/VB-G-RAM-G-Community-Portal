# VB-G RAM G Community Portal

A full-stack web portal where rural workers can request work, track applications, view attendance and wages, raise grievances and carry a QR-verified digital job card. Officers and admins review requests, mark attendance and release payments.

> **Educational demo.** This is a student project, not an official government website. Do not enter real Aadhaar, bank details or OTPs from other services.

**Stack:** Node.js · Express · EJS · PostgreSQL · OAuth 2.0 (Google) · Email OTP · PDFKit · Nodemailer · PWA

## Features

**Accounts and security**
- CSRF token on every POST form; change password (logs out other devices) and delete account for workers
- Register / log in with email and password (bcrypt, cost 12) or **Continue with Google** (OAuth 2.0 with state check)
- **Two-step login with a 6-digit email OTP** (optional per user, or forced with `FORCE_LOGIN_OTP=true`)
- Password reset by an expiring, hashed link; rate limiting on login, register, forgot-password and OTP endpoints
- Role-based access: **worker**, **officer**, **admin**; sessions stored in PostgreSQL; audit log of important actions

**For workers**
- Request work (with map location), track status history, download a PDF receipt
- Digital job card with QR code, and a **camera QR scanner** (`/scan-card`) that verifies a card in the browser
- Attendance **calendar**, wage / payment records with printable summary, wage calculator
- Grievance centre, document upload (PDF/JPG/PNG, max 3 MB), notifications, feedback

**For staff**
- Search, filter and paginate applications, update status with notes (worker is notified by in-app message and email)
- Mark attendance, record payments, analytics charts, CSV export, audit logs

**Experience**
- Scheme Information page for the VB-G RAM G Act, 2025 (125-day guarantee)
- Illustrated home page, animated counters, image slider, FAQ help centre
- Help chatbot (English / Hindi / Hinglish), read-aloud, Hindi language switch, dark mode
- Installable PWA with offline fallback, fully responsive

## Run it locally

Requirements: Node.js 18+ and PostgreSQL.

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
cd YOUR_REPO
npm install
cp .env.example .env          # set SESSION_SECRET and your DB_* values
createdb mgnregs_portal       # or create the database in pgAdmin
npm run setup                 # creates tables AND adds demo data
npm start                     # http://localhost:3000
```

`npm run setup` = `npm run db:setup` (tables) + `npm run seed` (demo data). Both are safe to run again.

### Demo accounts (after `npm run seed`)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@mgnregs.demo` | `Demo@12345` |
| Officer | `officer@mgnregs.demo` | `Demo@12345` |
| Worker | `worker@mgnregs.demo` | `Demo@12345` |

Also `sunita@mgnregs.demo` and `mahesh@mgnregs.demo` (workers).

### Try the OTP feature
1. Log in as the worker, open **Profile → Two-step login → Turn on**.
2. Log out and log in again. You are taken to **Verify your login**.
3. With SMTP configured the code arrives by email. Without SMTP, `DEMO_SHOW_OTP=true` shows it on the page (demo only) and the server console also prints it in development.

### Password reset without email
On your own computer only, set `DEMO_SHOW_RESET_LINK=true` to open the reset page directly. Never enable it on a shared or live site.

## Environment variables

See [`.env.example`](.env.example). Main ones: `SESSION_SECRET`, `DB_*` or `DATABASE_URL`, `SMTP_*` + `MAIL_FROM` (emails and OTP), `GOOGLE_*` (Google login), `FORCE_LOGIN_OTP`, `DEMO_SHOW_OTP`.

Google login: in Google Cloud Console create an OAuth client (Web application) and add `http://localhost:3000/auth/google/callback` as an authorised redirect URI.

## Deploy (Render, free tier)

1. Push this project to GitHub.
2. On [render.com](https://render.com) choose **New + → Blueprint** and select the repository. `render.yaml` creates the web service and a PostgreSQL database.
3. The build runs `npm install && npm run setup`, so tables and demo data are created automatically.
4. Optional: add `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `GOOGLE_CALLBACK_URL` (`https://<your-app>.onrender.com/auth/google/callback`) in the Render dashboard, and SMTP values if you want real emails.
5. Before sharing a real site, **remove `DEMO_SHOW_OTP`** and configure SMTP.

Free plans change over time and can sleep when idle, so check Render's current limits.

## Run with Docker

```bash
docker compose up --build
```

Open http://localhost:3000 and log in with `worker@mgnregs.demo` / `Demo@12345`. For local demo only.

## Tests

```bash
npm test
```

This runs the unit tests. To also run the end-to-end route tests, point to a separate, empty test database (never your real one):

```bash
TEST_DATABASE_URL=postgres://postgres:PASSWORD@localhost:5432/mgnregs_test npm test
```

GitHub Actions runs all tests on every push and pull request.

## Project structure

```
server.js            Express app: routes, auth, sessions, middleware
lib/                 database pool, OTP logic, rate limiter, work types
scripts/             database setup and demo data
sql/schema.sql       all tables (safe to re-run)
views/               EJS templates
public/              styles, scripts and images
test/                unit and route tests
docs/                screenshots
Dockerfile           container build
docker-compose.yml   app + PostgreSQL
render.yaml          Render blueprint
```

## Security

- CSRF token on every POST request.
- Passwords hashed with bcrypt; parameterised SQL queries; escaped EJS output; Helmet security headers.
- Login OTPs stored only as HMAC hashes, with expiry, attempt limit and resend cooldown.
- Password reset tokens stored as SHA-256 hashes and expire in 30 minutes.
- Uploaded files are kept outside `public/` and served only to their owner or staff.

**Known limits:** the rate limiter is in-memory (single server only), and email addresses are not verified at registration.

## Disclaimer

This is an educational project and not an official Government of India website. Scheme names and details are used only to demonstrate a realistic use case.