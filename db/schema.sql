-- DDM HR Portal schema (PostgreSQL / Neon)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS admins (
  id serial PRIMARY KEY,
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  title text NOT NULL DEFAULT 'HR Director',
  password_hash text NOT NULL,
  photo_data bytea,
  photo_mime text,
  photo_updated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE admins ADD COLUMN IF NOT EXISTS photo_data bytea, ADD COLUMN IF NOT EXISTS photo_mime text, ADD COLUMN IF NOT EXISTS photo_updated_at timestamptz;

CREATE TABLE IF NOT EXISTS employees (
  id serial PRIMARY KEY,
  staff_id text UNIQUE NOT NULL,
  full_name text NOT NULL,
  email text, phone text, address text, marital_status text,
  id_type text, id_code text,
  status text NOT NULL DEFAULT 'Active' CHECK (status IN ('Active','On Leave','Resigned','Terminated')),
  job_title text, department text,
  photo_doc_id int,
  recruitment jsonb NOT NULL DEFAULT '{}',
  appointment jsonb NOT NULL DEFAULT '{}',
  payroll jsonb NOT NULL DEFAULT '{}',
  next_of_kin jsonb NOT NULL DEFAULT '{}',
  emergency jsonb NOT NULL DEFAULT '{}',
  exit_record jsonb NOT NULL DEFAULT '{}',
  leave_balance int NOT NULL DEFAULT 20,
  archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS documents (
  id serial PRIMARY KEY,
  employee_id int NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  category text NOT NULL,
  file_name text NOT NULL,
  mime_type text NOT NULL,
  size_bytes int NOT NULL,
  data bytea NOT NULL,
  uploaded_by text,
  uploaded_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS documents_emp_idx ON documents(employee_id, category);
ALTER TABLE employees DROP CONSTRAINT IF EXISTS employees_photo_fk;
ALTER TABLE employees ADD CONSTRAINT employees_photo_fk FOREIGN KEY (photo_doc_id) REFERENCES documents(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS qualifications (
  id serial PRIMARY KEY,
  employee_id int NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  title text NOT NULL, institution text, year int,
  verified boolean NOT NULL DEFAULT false,
  document_id int REFERENCES documents(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS trainings (
  id serial PRIMARY KEY,
  employee_id int NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  title text NOT NULL, provider text, completed_on date,
  document_id int REFERENCES documents(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS leave_records (
  id serial PRIMARY KEY,
  employee_id int NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  leave_type text NOT NULL CHECK (leave_type IN ('Annual','Medical','Compassionate','Maternity','Paternity','Study','Unpaid')),
  start_date date NOT NULL, end_date date NOT NULL, days int NOT NULL,
  status text NOT NULL DEFAULT 'Approved' CHECK (status IN ('Pending','Approved','Rejected')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id serial PRIMARY KEY,
  employee_id int NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  review_date date NOT NULL, rating text NOT NULL, reviewer text, comments text,
  document_id int REFERENCES documents(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS activity_log (
  id serial PRIMARY KEY,
  employee_id int REFERENCES employees(id) ON DELETE CASCADE,
  actor text, action text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS employees_search_idx ON employees (lower(full_name), lower(staff_id), lower(coalesce(id_code,'')));

-- Leave reminder emails
ALTER TABLE leave_records ADD COLUMN IF NOT EXISTS reminder_sent_at timestamptz, ADD COLUMN IF NOT EXISTS resume_sent_at timestamptz;
CREATE TABLE IF NOT EXISTS email_log (
  id serial PRIMARY KEY,
  leave_id int REFERENCES leave_records(id) ON DELETE SET NULL,
  employee_id int REFERENCES employees(id) ON DELETE CASCADE,
  kind text NOT NULL,
  recipient text,
  status text NOT NULL,
  error text,
  created_at timestamptz NOT NULL DEFAULT now()
);
