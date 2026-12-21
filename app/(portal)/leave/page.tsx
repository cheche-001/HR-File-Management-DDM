import { sql } from "@/lib/db";
import { PageHeader } from "@/components/PageHeader";
import { EmpLink, SimpleTable } from "@/components/SimpleTable";
import { ActionForm } from "@/components/ActionForm";
import { LeaveFields } from "@/components/LeaveFields";
import { RunLeaveJobs } from "@/components/RunLeaveJobs";
import { DeleteButton } from "@/components/DeleteButton";
import { recordLeave } from "@/lib/actions";
import { fmtISO, leaveInfo, todayISO, type LeavePhase } from "@/lib/leave";
import { syncLeaveStatuses } from "@/lib/leave-jobs";
import { mailConfig } from "@/lib/mail";
import { CheckCircle2, MailWarning, Mail } from "lucide-react";

type L = {
  id: number; employee_id: number; full_name: string; staff_id: string; email: string | null; leave_type: string;
  start_date: string; end_date: string; days: number; status: string; notes: string | null;
  reminder_sent_at: string | null; resume_sent_at: string | null;
};

const phaseStyle: Record<LeavePhase, string> = {
  "On leave": "bg-amber-50 text-amber-700",
  Upcoming: "bg-blue-50 text-blue-700",
  Completed: "bg-gray-100 text-gray-600",
  Pending: "bg-yellow-50 text-yellow-700",
  Rejected: "bg-red-50 text-red-700",
};

export default async function LeavePage() {
  const today = todayISO();
  await syncLeaveStatuses(today);
  const [leaves, staff] = await Promise.all([
    sql`SELECT l.*, e.full_name, e.staff_id, e.email FROM leave_records l JOIN employees e ON e.id = l.employee_id ORDER BY l.start_date DESC, l.id DESC`,
    sql`SELECT id, full_name, staff_id, email, leave_balance, status FROM employees WHERE status IN ('Active','On Leave') ORDER BY full_name`,
  ]);
  const L = (leaves as L[]).map((l) => ({ ...l, info: leaveInfo(l, today) }));
  const current = L.filter((l) => l.info.phase === "On leave");
  const upcoming = L.filter((l) => l.info.phase === "Upcoming");
  const pending = L.filter((l) => l.info.phase === "Pending");
  const emailOn = !!mailConfig();
  const S = staff as { id: number; full_name: string; staff_id: string; email: string | null; leave_balance: number }[];

  const sent = (at: string | null, label: string) =>
    at ? <span className="inline-flex items-center gap-1 text-xs text-emerald-700"><CheckCircle2 className="h-3.5 w-3.5" />{label}</span> : null;

  return (
    <>
      <PageHeader title="Leave Management" subtitle="Put staff on leave, see who is away and when they return. Staff are emailed 3 days before their leave ends and on the day they resume." />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="card p-4"><div className="text-sm text-gray-500">On leave today</div><div className="text-2xl font-bold text-amber-600">{current.length}</div></div>
        <div className="card p-4"><div className="text-sm text-gray-500">Upcoming leave</div><div className="text-2xl font-bold text-blue-700">{upcoming.length}</div></div>
        <div className="card p-4"><div className="text-sm text-gray-500">Pending approval</div><div className="text-2xl font-bold">{pending.length}</div></div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 xl:grid-cols-5">
        <section className="card min-w-0 p-5 xl:col-span-3">
          <h2 className="mb-4 font-semibold">Put Staff on Leave</h2>
          {S.length === 0 ? (
            <p className="text-sm text-gray-500">Add employees first, then you can record their leave here.</p>
          ) : (
            <ActionForm action={recordLeave} submitLabel="Record Leave" resetOnSuccess>
              <LeaveFields employees={S} />
            </ActionForm>
          )}
        </section>

        <section className="card min-w-0 xl:col-span-2">
          <h2 className="border-b border-gray-200 p-4 font-semibold">Away Now</h2>
          <ul className="divide-y divide-gray-100">
            {current.map((l) => (
              <li key={l.id} className="px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <EmpLink id={l.employee_id} name={l.full_name} tab="lifecycle" />
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">{l.info.daysLeft} day{l.info.daysLeft === 1 ? "" : "s"} left</span>
                </div>
                <div className="mt-1 text-xs text-gray-500">
                  {l.leave_type} · since {fmtISO(l.info.start)} · back <b className="text-ink">{fmtISO(l.info.back)}</b>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100">
                  <div className="h-full rounded-full bg-amber-500" style={{ width: `${Math.round((l.info.daysUsed / l.info.total) * 100)}%` }} />
                </div>
              </li>
            ))}
            {current.length === 0 && <li className="p-4 text-sm text-gray-500">Nobody is on leave today.</li>}
          </ul>
          <div className="border-t border-gray-100 p-4">
            <div className={`mb-3 flex items-start gap-2 text-sm ${emailOn ? "text-emerald-700" : "text-amber-700"}`}>
              {emailOn ? <Mail className="mt-0.5 h-4 w-4 shrink-0" /> : <MailWarning className="mt-0.5 h-4 w-4 shrink-0" />}
              {emailOn
                ? "Email reminders are on. They go out automatically every morning at 7:00 AM (Lagos)."
                : "Email reminders are off until email sending is set up. Statuses still update automatically."}
            </div>
            <RunLeaveJobs emailOn={emailOn} />
          </div>
        </section>
      </div>

      <section className="card min-w-0">
        <h2 className="border-b border-gray-200 p-4 font-semibold">Leave History</h2>
        <SimpleTable
          head={["Employee", "Type", "Went on leave", "Last day", "Expected back", "Total", "Days left", "Status", "Emails", ""]}
          empty="No leave recorded yet."
          rows={L.map((l) => [
            <EmpLink key="e" id={l.employee_id} name={l.full_name} staffId={l.staff_id} tab="lifecycle" />,
            l.leave_type,
            <span key="s" className="whitespace-nowrap">{fmtISO(l.info.start)}</span>,
            <span key="en" className="whitespace-nowrap">{fmtISO(l.info.end)}</span>,
            <span key="b" className="whitespace-nowrap font-medium">{l.info.phase === "Rejected" ? "—" : fmtISO(l.info.back)}</span>,
            `${l.info.total} days`,
            <span key="d" className={`font-semibold ${l.info.phase === "On leave" && l.info.daysLeft <= 3 ? "text-brand" : ""}`}>{l.info.phase === "Completed" || l.info.phase === "Rejected" ? "—" : l.info.daysLeft}</span>,
            <span key="p" className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs ${phaseStyle[l.info.phase]}`}>{l.info.phase}</span>,
            <div key="m" className="flex flex-col gap-0.5">
              {sent(l.reminder_sent_at, "Reminder")}
              {sent(l.resume_sent_at, "Resume notice")}
              {!l.email && l.info.phase !== "Completed" && <span className="text-xs text-amber-700">No email</span>}
            </div>,
            <DeleteButton key="x" table="leave_records" id={l.id} employeeId={l.employee_id} />,
          ])}
        />
      </section>
    </>
  );
}
