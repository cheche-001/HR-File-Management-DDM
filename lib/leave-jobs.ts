import "server-only";
import { sql } from "./db";
import { addDays, fmtISO, iso, leaveInfo, todayISO } from "./leave";
import { brandedEmail, mailConfig, sendMail } from "./mail";

/** Puts staff with approved leave covering today on "On Leave", and returns them to "Active" once it ends. */
export async function syncLeaveStatuses(today = todayISO()) {
  const toLeave = (await sql`
    UPDATE employees e SET status = 'On Leave', updated_at = now()
    WHERE e.status = 'Active' AND EXISTS (
      SELECT 1 FROM leave_records l WHERE l.employee_id = e.id AND l.status = 'Approved'
        AND l.start_date <= ${today}::date AND l.end_date >= ${today}::date)
    RETURNING e.id`) as { id: number }[];
  const back = (await sql`
    UPDATE employees e SET status = 'Active', updated_at = now()
    WHERE e.status = 'On Leave'
      AND EXISTS (SELECT 1 FROM leave_records l WHERE l.employee_id = e.id AND l.status = 'Approved')
      AND NOT EXISTS (
        SELECT 1 FROM leave_records l WHERE l.employee_id = e.id AND l.status = 'Approved'
          AND l.start_date <= ${today}::date AND l.end_date >= ${today}::date)
    RETURNING e.id`) as { id: number }[];
  for (const r of toLeave) await sql`INSERT INTO activity_log (employee_id, actor, action) VALUES (${r.id}, 'System', 'Leave started: status set to On Leave')`;
  for (const r of back) await sql`INSERT INTO activity_log (employee_id, actor, action) VALUES (${r.id}, 'System', 'Leave ended: status set back to Active')`;
  return { wentOnLeave: toLeave.length, returned: back.length };
}

type Row = {
  id: number; employee_id: number; leave_type: string; start_date: string | Date; end_date: string | Date; status: string;
  reminder_sent_at: string | null; resume_sent_at: string | null; full_name: string; email: string | null;
};

async function logEmail(leaveId: number, employeeId: number, kind: string, recipient: string | null, status: string, error?: string) {
  await sql`INSERT INTO email_log (leave_id, employee_id, kind, recipient, status, error) VALUES (${leaveId}, ${employeeId}, ${kind}, ${recipient}, ${status}, ${error ?? null})`;
}

/** Sends the "leave ends soon" reminder (3 or fewer days left) and the "resume today" notice. Safe to run many times a day. */
export async function sendLeaveEmails(today = todayISO()) {
  const result = { reminders: 0, resumeNotices: 0, skipped: [] as string[], errors: [] as string[], emailConfigured: !!mailConfig() };
  if (!result.emailConfigured) return result;

  const rows = (await sql`
    SELECT l.*, e.full_name, e.email FROM leave_records l JOIN employees e ON e.id = l.employee_id
    WHERE l.status = 'Approved' AND e.status IN ('Active','On Leave')
      AND l.end_date >= ${addDays(today, -7)}::date AND l.start_date <= ${today}::date
      AND (l.reminder_sent_at IS NULL OR l.resume_sent_at IS NULL)`) as Row[];

  for (const r of rows) {
    const info = leaveInfo(r, today);
    const first = r.full_name.split(/\s+/)[0];
    const name = `${r.full_name} (${r.leave_type} leave)`;

    // 1) Reminder while 1–3 days of leave remain
    if (!r.reminder_sent_at && info.phase === "On leave" && info.daysLeft <= 3) {
      if (!r.email) { result.skipped.push(`${name}: no email on file`); continue; }
      const dayWord = info.daysLeft === 1 ? "day" : "days";
      const { html, text } = brandedEmail(`Your leave ends in ${info.daysLeft} ${dayWord}`, [
        `Dear ${first},`,
        `This is a reminder that your ${r.leave_type.toLowerCase()} leave ends on ${fmtISO(info.end)}. You have ${info.daysLeft} ${dayWord} of leave remaining (including today).`,
        `You are expected to resume at the office on ${fmtISO(info.back)}.`,
        `If you need to extend your leave, please contact the HR Department before then.`,
      ]);
      try {
        await sendMail({ to: r.email, subject: `Reminder: ${info.daysLeft} ${dayWord} of leave remaining — resume ${fmtISO(info.back)}`, html, text });
        await sql`UPDATE leave_records SET reminder_sent_at = now() WHERE id = ${r.id}`;
        await logEmail(r.id, r.employee_id, "reminder", r.email, "sent");
        result.reminders++;
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        await logEmail(r.id, r.employee_id, "reminder", r.email, "failed", msg);
        result.errors.push(`${name}: ${msg}`);
      }
    }

    // 2) On the resumption day (or up to 2 days late if a run was missed)
    if (!r.resume_sent_at && today >= info.back && today <= addDays(info.back, 2)) {
      if (!r.email) { result.skipped.push(`${name}: no email on file`); continue; }
      const { html, text } = brandedEmail("Welcome back — you are expected at the office today", [
        `Dear ${first},`,
        `Your ${r.leave_type.toLowerCase()} leave (${fmtISO(info.start)} to ${fmtISO(info.end)}) has ended.`,
        `You are expected to resume at the office today, ${fmtISO(info.back)}.`,
        `We look forward to having you back. Please check in with HR if anything has changed.`,
      ]);
      try {
        await sendMail({ to: r.email, subject: `Resumption notice: you are expected at the office on ${fmtISO(info.back)}`, html, text });
        await sql`UPDATE leave_records SET resume_sent_at = now() WHERE id = ${r.id}`;
        await logEmail(r.id, r.employee_id, "resume", r.email, "sent");
        result.resumeNotices++;
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        await logEmail(r.id, r.employee_id, "resume", r.email, "failed", msg);
        result.errors.push(`${name}: ${msg}`);
      }
    }
  }
  return result;
}

export async function runLeaveJobs() {
  const today = todayISO();
  const status = await syncLeaveStatuses(today);
  const emails = await sendLeaveEmails(today);
  return { today, ...status, ...emails };
}

export { iso };
