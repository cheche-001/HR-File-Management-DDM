"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "./db";
import { createSession, destroySession, requireAdmin } from "./auth";
import { storeOptionalFile, UploadError } from "./files";
import { STATUSES } from "./types";
import { daysBetweenInclusive, fmtISO, resumeDate } from "./leave";
import { runLeaveJobs, syncLeaveStatuses } from "./leave-jobs";
import { brandedEmail, mailConfig, sendMail } from "./mail";

export type ActionState = { ok: boolean; message: string } | null;

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

async function log(employeeId: number | null, actor: string, action: string) {
  await sql`INSERT INTO activity_log (employee_id, actor, action) VALUES (${employeeId}, ${actor}, ${action})`;
}

function fail(e: unknown): ActionState {
  if (e instanceof UploadError) return { ok: false, message: e.message };
  const msg = e instanceof Error ? e.message : String(e);
  if (msg.includes("employees_staff_id_key")) return { ok: false, message: "That Staff ID is already in use." };
  console.error(e);
  return { ok: false, message: "Something went wrong. Please try again." };
}

/* ---------- Auth ---------- */

export async function login(_: ActionState, form: FormData): Promise<ActionState> {
  const email = str(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  const rows = (await sql`SELECT * FROM admins WHERE lower(email) = ${email}`) as {
    id: number; email: string; name: string; title: string; password_hash: string;
  }[];
  const admin = rows[0];
  const ok = admin ? await bcrypt.compare(password, admin.password_hash) : false;
  if (!admin || !ok) {
    await new Promise((r) => setTimeout(r, 600));
    return { ok: false, message: "Invalid email or password." };
  }
  await createSession({ id: admin.id, email: admin.email, name: admin.name, title: admin.title });
  redirect("/");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

/* ---------- Employees ---------- */

export async function createEmployee(_: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const name = str(form, "full_name");
  const staffId = str(form, "staff_id").toUpperCase();
  if (!name || !staffId) return { ok: false, message: "Employee name and Staff ID are required." };
  let id: number;
  try {
    const appointment = { date: str(form, "appointment_date"), job_title: str(form, "job_title"), department: str(form, "department"), contract_type: str(form, "contract_type") };
    const rows = (await sql`
      INSERT INTO employees (staff_id, full_name, email, phone, address, marital_status, job_title, department, appointment)
      VALUES (${staffId}, ${name}, ${str(form, "email")}, ${str(form, "phone")}, ${str(form, "address")},
              ${str(form, "marital_status")}, ${str(form, "job_title")}, ${str(form, "department")}, ${JSON.stringify(appointment)})
      RETURNING id`) as { id: number }[];
    id = rows[0].id;
    await log(id, admin.name, "Employee record created");
  } catch (e) {
    return fail(e);
  }
  revalidatePath("/", "layout");
  redirect(`/employees/${id}?created=1`);
}

const SECTION_FIELDS: Record<string, string[]> = {
  recruitment: ["application_date", "channel", "interview_notes", "hired_date"],
  appointment: ["date", "job_title", "department", "contract_type"],
  payroll: ["basic_salary", "currency", "structure", "allowances", "payment_method", "bank_name", "account_name", "account_number", "tax_id", "pension_id"],
  next_of_kin: ["name", "relationship", "phone", "email", "address"],
  emergency: ["name", "relationship", "phone", "alternate"],
};

export async function updatePersonal(employeeId: number, _: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const name = str(form, "full_name");
  const staffId = str(form, "staff_id").toUpperCase();
  if (!name || !staffId) return { ok: false, message: "Employee name and Staff ID are required." };
  const status = str(form, "status");
  try {
    await sql`
      UPDATE employees SET full_name = ${name}, staff_id = ${staffId}, email = ${str(form, "email")},
        phone = ${str(form, "phone")}, address = ${str(form, "address")}, marital_status = ${str(form, "marital_status")},
        status = CASE WHEN ${status} = ANY(${STATUSES}::text[]) AND status IN ('Active','On Leave') AND ${status} IN ('Active','On Leave') THEN ${status} ELSE status END,
        updated_at = now()
      WHERE id = ${employeeId}`;
    await log(employeeId, admin.name, "Updated personal identity & contact");
  } catch (e) {
    return fail(e);
  }
  revalidatePath(`/employees/${employeeId}`);
  return { ok: true, message: "Personal details saved." };
}

export async function updateIdentification(employeeId: number, _: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  try {
    await sql`UPDATE employees SET id_type = ${str(form, "id_type")}, id_code = ${str(form, "id_code")}, updated_at = now() WHERE id = ${employeeId}`;
    await log(employeeId, admin.name, "Updated identification code");
  } catch (e) {
    return fail(e);
  }
  revalidatePath(`/employees/${employeeId}`);
  return { ok: true, message: "Identification saved." };
}

/** Saves one or more JSON sections. Form fields are named "<section>.<field>". */
export async function updateSections(employeeId: number, sections: string[], _: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const data: Record<string, string> = {};
  for (const section of sections) {
    const keys = SECTION_FIELDS[section];
    if (!keys) return { ok: false, message: "Unknown section" };
    data[section] = JSON.stringify(Object.fromEntries(keys.map((k) => [k, str(form, `${section}.${k}`)])));
  }
  try {
    for (const section of sections) {
      const d = data[section];
      switch (section) {
        case "recruitment":
          await sql`UPDATE employees SET recruitment = ${d}::jsonb, updated_at = now() WHERE id = ${employeeId}`;
          break;
        case "appointment":
          await sql`UPDATE employees SET appointment = ${d}::jsonb, job_title = ${str(form, "appointment.job_title")},
            department = ${str(form, "appointment.department")}, updated_at = now() WHERE id = ${employeeId}`;
          break;
        case "payroll":
          await sql`UPDATE employees SET payroll = ${d}::jsonb, updated_at = now() WHERE id = ${employeeId}`;
          break;
        case "next_of_kin":
          await sql`UPDATE employees SET next_of_kin = ${d}::jsonb, updated_at = now() WHERE id = ${employeeId}`;
          break;
        case "emergency":
          await sql`UPDATE employees SET emergency = ${d}::jsonb, updated_at = now() WHERE id = ${employeeId}`;
          break;
      }
    }
    const lb = form.get("leave_balance");
    if (lb !== null && lb !== "") await sql`UPDATE employees SET leave_balance = ${Math.max(0, Number(lb) || 0)} WHERE id = ${employeeId}`;
    await log(employeeId, admin.name, `Updated ${sections.map((s) => s.replace(/_/g, " ")).join(", ")}`);
  } catch (e) {
    return fail(e);
  }
  revalidatePath(`/employees/${employeeId}`);
  return { ok: true, message: "Changes saved." };
}

export async function updateExit(employeeId: number, _: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const resigned = form.get("resigned") === "on";
  const terminated = form.get("terminated") === "on";
  if (resigned && terminated) return { ok: false, message: "Choose either Resignation or Termination, not both." };
  const record = resigned
    ? { type: "Resigned", date: str(form, "resignation_date"), reason: str(form, "resignation_reason") }
    : terminated
      ? { type: "Terminated", date: str(form, "termination_date"), reason: str(form, "termination_reason") }
      : {};
  if ((resigned || terminated) && !("date" in record && record.date)) {
    return { ok: false, message: "Please enter the exit date." };
  }
  try {
    if (resigned || terminated) {
      const status = resigned ? "Resigned" : "Terminated";
      await sql`UPDATE employees SET exit_record = ${JSON.stringify(record)}::jsonb, status = ${status}, archived = true, updated_at = now() WHERE id = ${employeeId}`;
      await log(employeeId, admin.name, `Status changed to Exited (${status}) and record archived`);
    } else {
      await sql`UPDATE employees SET exit_record = '{}'::jsonb,
        status = CASE WHEN status IN ('Resigned','Terminated') THEN 'Active' ELSE status END,
        archived = false, updated_at = now() WHERE id = ${employeeId}`;
      await log(employeeId, admin.name, "Exit record cleared; employee restored");
    }
    await storeOptionalFile(form, "resignation_letter", employeeId, "resignation_letter", admin.name);
    await storeOptionalFile(form, "termination_notice", employeeId, "termination_notice", admin.name);
  } catch (e) {
    return fail(e);
  }
  revalidatePath("/", "layout");
  return { ok: true, message: resigned ? "Marked as Exited (Resigned) and archived." : terminated ? "Marked as Exited (Terminated) and archived." : "Exit record cleared." };
}

/* ---------- Repeatable lists ---------- */

export async function addQualification(employeeId: number, _: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const title = str(form, "title");
  if (!title) return { ok: false, message: "Qualification title is required." };
  try {
    const docId = await storeOptionalFile(form, "file", employeeId, "qualification", admin.name);
    const year = Number(str(form, "year")) || null;
    await sql`INSERT INTO qualifications (employee_id, title, institution, year, verified, document_id)
      VALUES (${employeeId}, ${title}, ${str(form, "institution")}, ${year}, ${form.get("verified") === "on"}, ${docId})`;
    await log(employeeId, admin.name, `Added qualification: ${title}`);
  } catch (e) {
    return fail(e);
  }
  revalidatePath(`/employees/${employeeId}`);
  return { ok: true, message: "Qualification added." };
}

export async function addTraining(employeeId: number, _: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const title = str(form, "title");
  if (!title) return { ok: false, message: "Training title is required." };
  try {
    const docId = await storeOptionalFile(form, "file", employeeId, "training", admin.name);
    await sql`INSERT INTO trainings (employee_id, title, provider, completed_on, document_id)
      VALUES (${employeeId}, ${title}, ${str(form, "provider")}, ${str(form, "completed_on") || null}, ${docId})`;
    await log(employeeId, admin.name, `Added training: ${title}`);
  } catch (e) {
    return fail(e);
  }
  revalidatePath(`/employees/${employeeId}`);
  return { ok: true, message: "Training record added." };
}

async function saveLeave(employeeId: number, form: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const start = str(form, "start_date");
  const end = str(form, "end_date");
  const type = str(form, "leave_type");
  if (!employeeId) return { ok: false, message: "Choose a staff member." };
  if (!start || !end || !type) return { ok: false, message: "Leave type, start and end dates are required." };
  if (end < start) return { ok: false, message: "End date is before start date." };
  const days = Number(str(form, "days")) || daysBetweenInclusive(start, end);
  const status = str(form, "status") || "Approved";
  let name = "";
  try {
    const emp = (await sql`SELECT full_name, status FROM employees WHERE id = ${employeeId}`) as { full_name: string; status: string }[];
    if (!emp[0]) return { ok: false, message: "Employee not found." };
    if (emp[0].status === "Resigned" || emp[0].status === "Terminated") return { ok: false, message: "This employee has exited and cannot be put on leave." };
    name = emp[0].full_name;
    const overlap = (await sql`SELECT 1 FROM leave_records WHERE employee_id = ${employeeId} AND status = 'Approved'
      AND start_date <= ${end}::date AND end_date >= ${start}::date`) as unknown[];
    if (overlap.length && status === "Approved") return { ok: false, message: `${name} already has approved leave overlapping these dates.` };
    await sql`INSERT INTO leave_records (employee_id, leave_type, start_date, end_date, days, status, notes)
      VALUES (${employeeId}, ${type}, ${start}, ${end}, ${days}, ${status}, ${str(form, "notes")})`;
    if (status === "Approved" && type === "Annual") {
      await sql`UPDATE employees SET leave_balance = greatest(leave_balance - ${days}, 0) WHERE id = ${employeeId}`;
    }
    await storeOptionalFile(form, "file", employeeId, "leave", admin.name);
    await log(employeeId, admin.name, `Recorded ${type} leave ${start} to ${end} (${days} days, ${status})`);
    await syncLeaveStatuses();
  } catch (e) {
    return fail(e);
  }
  revalidatePath("/", "layout");
  return { ok: true, message: `${name}: ${type} leave recorded, returning ${fmtISO(resumeDate(end))}.` };
}

export async function addLeave(employeeId: number, _: ActionState, form: FormData): Promise<ActionState> {
  return saveLeave(employeeId, form);
}

/** Used by the Leave Management page, where the staff member is picked in the form. */
export async function recordLeave(_: ActionState, form: FormData): Promise<ActionState> {
  return saveLeave(Number(str(form, "employee_id")), form);
}

export async function runLeaveJobsNow(): Promise<ActionState> {
  await requireAdmin();
  const r = await runLeaveJobs();
  revalidatePath("/", "layout");
  if (!r.emailConfigured) return { ok: true, message: `Statuses updated. Email is not set up yet, so no reminders were sent.` };
  const parts = [`${r.reminders} reminder(s)`, `${r.resumeNotices} resume notice(s) sent`];
  if (r.skipped.length) parts.push(`${r.skipped.length} skipped (no email on file)`);
  if (r.errors.length) return { ok: false, message: `${parts.join(", ")}. ${r.errors.length} failed: ${r.errors[0]}` };
  return { ok: true, message: parts.join(", ") + "." };
}

export async function sendTestEmail(): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!mailConfig()) return { ok: false, message: "Email is not set up yet." };
  try {
    const { html, text } = brandedEmail("Test email from the DDM HR portal", [
      `Hello ${admin.name},`,
      "Email is working. Staff will now receive leave reminders 3 days before their leave ends and a resumption notice on the day they are due back.",
    ]);
    await sendMail({ to: admin.email, subject: "DDM HR portal: test email", html, text, cc: "" });
    return { ok: true, message: `Test email sent to ${admin.email}.` };
  } catch (e) {
    return { ok: false, message: `Sending failed: ${e instanceof Error ? e.message : String(e)}` };
  }
}

export async function addReview(employeeId: number, _: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const date = str(form, "review_date");
  const rating = str(form, "rating");
  if (!date || !rating) return { ok: false, message: "Evaluation date and rating are required." };
  try {
    const docId = await storeOptionalFile(form, "file", employeeId, "performance", admin.name);
    await sql`INSERT INTO performance_reviews (employee_id, review_date, rating, reviewer, comments, document_id)
      VALUES (${employeeId}, ${date}, ${rating}, ${str(form, "reviewer")}, ${str(form, "comments")}, ${docId})`;
    await log(employeeId, admin.name, `Added performance review: ${rating}`);
  } catch (e) {
    return fail(e);
  }
  revalidatePath(`/employees/${employeeId}`);
  return { ok: true, message: "Performance review added." };
}

const DELETABLE = ["qualifications", "trainings", "leave_records", "performance_reviews", "documents"] as const;

export async function deleteRow(table: (typeof DELETABLE)[number], id: number, employeeId: number) {
  const admin = await requireAdmin();
  if (!DELETABLE.includes(table)) throw new Error("Not allowed");
  switch (table) {
    case "qualifications": await sql`DELETE FROM qualifications WHERE id = ${id} AND employee_id = ${employeeId}`; break;
    case "trainings": await sql`DELETE FROM trainings WHERE id = ${id} AND employee_id = ${employeeId}`; break;
    case "leave_records": await sql`DELETE FROM leave_records WHERE id = ${id} AND employee_id = ${employeeId}`; break;
    case "performance_reviews": await sql`DELETE FROM performance_reviews WHERE id = ${id} AND employee_id = ${employeeId}`; break;
    case "documents": await sql`DELETE FROM documents WHERE id = ${id} AND employee_id = ${employeeId}`; break;
  }
  await log(employeeId, admin.name, `Removed an item from ${table.replace(/_/g, " ")}`);
  revalidatePath("/", "layout");
}

/* ---------- Settings ---------- */

export async function changePassword(_: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  if (next.length < 10) return { ok: false, message: "New password must be at least 10 characters." };
  if (next !== String(form.get("confirm") ?? "")) return { ok: false, message: "Passwords do not match." };
  const rows = (await sql`SELECT password_hash FROM admins WHERE id = ${admin.id}`) as { password_hash: string }[];
  if (!rows[0] || !(await bcrypt.compare(current, rows[0].password_hash))) return { ok: false, message: "Current password is incorrect." };
  await sql`UPDATE admins SET password_hash = ${await bcrypt.hash(next, 10)} WHERE id = ${admin.id}`;
  return { ok: true, message: "Password changed." };
}

export async function addAdmin(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const email = str(form, "email").toLowerCase();
  const name = str(form, "name");
  const password = String(form.get("password") ?? "");
  if (!email || !name) return { ok: false, message: "Name and email are required." };
  if (password.length < 10) return { ok: false, message: "Password must be at least 10 characters." };
  try {
    await sql`INSERT INTO admins (email, name, title, password_hash) VALUES (${email}, ${name}, ${str(form, "title") || "HR Administrator"}, ${await bcrypt.hash(password, 10)})`;
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (msg.includes("admins_email_key")) return { ok: false, message: "An admin with that email already exists." };
    return fail(e);
  }
  revalidatePath("/settings");
  return { ok: true, message: `Admin ${name} added.` };
}

export async function removeAdmin(id: number) {
  const admin = await requireAdmin();
  if (id === admin.id) throw new Error("You cannot remove yourself");
  await sql`DELETE FROM admins WHERE id = ${id}`;
  revalidatePath("/settings");
}

export async function updateProfile(_: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const name = str(form, "name");
  const title = str(form, "title") || "HR Administrator";
  if (!name) return { ok: false, message: "Your name is required." };
  await sql`UPDATE admins SET name = ${name}, title = ${title} WHERE id = ${admin.id}`;
  // Refresh the session so the new name shows everywhere straight away.
  await createSession({ ...admin, name, title });
  revalidatePath("/", "layout");
  return { ok: true, message: "Profile updated." };
}
