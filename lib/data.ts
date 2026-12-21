import "server-only";
import { sql } from "./db";
import type { DocMeta, Employee } from "./types";

export async function getEmployee(id: number) {
  const rows = (await sql`SELECT * FROM employees WHERE id = ${id}`) as Employee[];
  return rows[0] ?? null;
}

export async function listEmployees(opts: { q?: string; status?: string; limit?: number } = {}) {
  const q = opts.q?.trim() ? `%${opts.q.trim().toLowerCase()}%` : null;
  const status = opts.status && opts.status !== "All" ? opts.status : null;
  const limit = opts.limit ?? 500;
  return (await sql`
    SELECT * FROM employees
    WHERE (${q}::text IS NULL OR lower(full_name) LIKE ${q} OR lower(staff_id) LIKE ${q}
           OR lower(coalesce(id_code,'')) LIKE ${q} OR lower(coalesce(email,'')) LIKE ${q})
      AND (${status}::text IS NULL OR status = ${status})
    ORDER BY updated_at DESC
    LIMIT ${limit}`) as Employee[];
}

export async function getStats() {
  const [row] = (await sql`
    SELECT count(*)::int AS total,
      count(*) FILTER (WHERE status = 'Active')::int AS active,
      count(*) FILTER (WHERE status = 'On Leave')::int AS on_leave,
      count(*) FILTER (WHERE status IN ('Resigned','Terminated'))::int AS exited
    FROM employees`) as { total: number; active: number; on_leave: number; exited: number }[];
  // Headcount trend: employees on the books at the end of each of the last 8 months.
  const trend = (await sql`
    SELECT to_char(m, 'Mon') AS label,
      (SELECT count(*) FROM employees e
         WHERE coalesce(NULLIF(e.appointment->>'date','')::date, e.created_at::date) <= (m + interval '1 month - 1 day')::date)::int AS total,
      (SELECT count(*) FROM employees e
         WHERE coalesce(NULLIF(e.appointment->>'date','')::date, e.created_at::date) <= (m + interval '1 month - 1 day')::date
           AND (NULLIF(e.exit_record->>'date','') IS NULL OR (e.exit_record->>'date')::date > (m + interval '1 month - 1 day')::date))::int AS active
    FROM generate_series(date_trunc('month', now()) - interval '7 months', date_trunc('month', now()), interval '1 month') m
    ORDER BY m`) as { label: string; total: number; active: number }[];
  return { ...row, trend };
}

export async function listDocuments(employeeId: number) {
  return (await sql`
    SELECT id, employee_id, category, file_name, mime_type, size_bytes, uploaded_by, uploaded_at
    FROM documents WHERE employee_id = ${employeeId} ORDER BY uploaded_at DESC`) as DocMeta[];
}

export async function getDossierExtras(employeeId: number) {
  const [qualifications, trainings, leaves, reviews, activity] = await Promise.all([
    sql`SELECT * FROM qualifications WHERE employee_id = ${employeeId} ORDER BY year DESC NULLS LAST, id`,
    sql`SELECT * FROM trainings WHERE employee_id = ${employeeId} ORDER BY completed_on DESC NULLS LAST, id`,
    sql`SELECT * FROM leave_records WHERE employee_id = ${employeeId} ORDER BY start_date DESC`,
    sql`SELECT * FROM performance_reviews WHERE employee_id = ${employeeId} ORDER BY review_date DESC`,
    sql`SELECT * FROM activity_log WHERE employee_id = ${employeeId} ORDER BY created_at DESC LIMIT 15`,
  ]);
  return {
    qualifications: qualifications as Qualification[],
    trainings: trainings as Training[],
    leaves: leaves as LeaveRecord[],
    reviews: reviews as Review[],
    activity: activity as Activity[],
  };
}

export async function recentActivity(limit = 8) {
  return (await sql`
    SELECT a.*, e.full_name, e.staff_id FROM activity_log a
    LEFT JOIN employees e ON e.id = a.employee_id
    ORDER BY a.created_at DESC LIMIT ${limit}`) as (Activity & { full_name: string | null; staff_id: string | null })[];
}

export type Qualification = { id: number; employee_id: number; title: string; institution: string | null; year: number | null; verified: boolean; document_id: number | null };
export type Training = { id: number; employee_id: number; title: string; provider: string | null; completed_on: string | null; document_id: number | null };
export type LeaveRecord = { id: number; employee_id: number; leave_type: string; start_date: string; end_date: string; days: number; status: string; notes: string | null };
export type Review = { id: number; employee_id: number; review_date: string; rating: string; reviewer: string | null; comments: string | null; document_id: number | null };
export type Activity = { id: number; employee_id: number | null; actor: string | null; action: string; created_at: string };

export type AdminProfile = { id: number; email: string; name: string; title: string; photo_url: string | null; created_at: string };

export async function listAdmins() {
  const rows = (await sql`
    SELECT id, email, name, title, created_at,
      CASE WHEN photo_data IS NULL THEN NULL ELSE '/api/admin-photo/' || id || '?v=' || extract(epoch FROM photo_updated_at)::bigint END AS photo_url
    FROM admins ORDER BY id`) as AdminProfile[];
  return rows;
}

export async function getAdminProfile(id: number) {
  return (await listAdmins()).find((a) => a.id === id) ?? null;
}
