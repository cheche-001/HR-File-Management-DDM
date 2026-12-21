# DDM HR Department Portal

Internal HR records portal for **Diaspora Digital Media**. Admin-only: every page, upload and API route requires an HR administrator session.

**Stack:** Next.js 16 (App Router, server actions) · Tailwind CSS 4 · Neon Postgres (`@neondatabase/serverless`) · deployed on Vercel.

## Features
- Dashboard: KPI cards (total, active, on leave, exited) with headcount trend, recent staff, recent activity
- Employee directory with search (name, Staff ID, ID code, email) and status filters
- Employee dossier with all 17 required fields in 4 tabs plus an overview that mirrors the design mockup
- Uploads (passport photo, CV, ID card, qualification certs, appointment letter, payslips, review files, resignation letter, termination notice) with progress bar, 4 MB limit, preview/download and replace. Files are stored in Postgres (`documents.data`).
- Exit records: toggling Resignation or Termination sets status to Exited and archives the record
- Module views: Qualifications & Training, Payroll & Benefits, Leave Management, Performance Reviews, Exit Records
- Admin settings: add/remove administrators, change password
- Print dossier / Export PDF (browser "Save as PDF")

## Environment
| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon connection string |
| `AUTH_SECRET` | 32+ char random string used to sign admin sessions |
| `LOCAL_DATABASE_URL` | Optional. Plain Postgres URL for local dev without Neon |

## Database
```bash
psql "$DATABASE_URL" -f db/schema.sql
psql "$DATABASE_URL" -f db/seed.sql     # optional sample staff
# create an admin
psql "$DATABASE_URL" -c "INSERT INTO admins (email,name,title,password_hash) VALUES ('you@example.com','Your Name','HR Director', crypt('a-strong-password', gen_salt('bf',10)))"
```

## Develop
```bash
npm install
cp .env.example .env.local   # fill in values
npm run dev
```
