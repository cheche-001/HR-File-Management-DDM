import { sql } from "@/lib/db";
import { PageHeader } from "@/components/PageHeader";
import { EmpLink, SimpleTable } from "@/components/SimpleTable";
import { fmtDate, toInputDate } from "@/lib/format";

type L = { id: number; employee_id: number; full_name: string; staff_id: string; leave_type: string; start_date: string; end_date: string; days: number; status: string; notes: string | null };

export default async function LeavePage() {
  const [leaves, balances] = await Promise.all([
    sql`SELECT l.*, e.full_name, e.staff_id FROM leave_records l JOIN employees e ON e.id = l.employee_id ORDER BY l.start_date DESC`,
    sql`SELECT id, full_name, staff_id, leave_balance, status FROM employees WHERE status IN ('Active','On Leave') ORDER BY leave_balance ASC, full_name`,
  ]);
  const today = new Date().toISOString().slice(0, 10);
  const L = leaves as L[];
  const current = L.filter((l) => l.status === "Approved" && toInputDate(l.start_date) <= today && toInputDate(l.end_date) >= today);
  const pending = L.filter((l) => l.status === "Pending");
  const pill = (s: string) => <span className={`rounded-full px-2 py-0.5 text-xs ${s === "Approved" ? "bg-emerald-50 text-emerald-700" : s === "Pending" ? "bg-amber-50 text-amber-700" : "bg-gray-100 text-gray-600"}`}>{s}</span>;
  const row = (l: L) => [
    <EmpLink key="e" id={l.employee_id} name={l.full_name} staffId={l.staff_id} tab="lifecycle" />,
    l.leave_type, `${fmtDate(l.start_date)} – ${fmtDate(l.end_date)}`, l.days, pill(l.status), l.notes || "—",
  ];
  return (
    <>
      <PageHeader title="Leave Management" subtitle="Leave history, who is away now, and remaining balances. Record new leave on each employee’s Lifecycle tab." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="card p-4"><div className="text-sm text-gray-500">On leave today</div><div className="text-2xl font-bold text-amber-600">{current.length}</div></div>
        <div className="card p-4"><div className="text-sm text-gray-500">Pending requests</div><div className="text-2xl font-bold">{pending.length}</div></div>
        <div className="card p-4"><div className="text-sm text-gray-500">Total leave records</div><div className="text-2xl font-bold">{L.length}</div></div>
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="card min-w-0 xl:col-span-2">
          <h2 className="border-b border-gray-200 p-4 font-semibold">Leave History</h2>
          <SimpleTable head={["Employee", "Type", "Dates", "Days", "Status", "Notes"]} rows={L.map(row)} />
        </section>
        <section className="card min-w-0">
          <h2 className="border-b border-gray-200 p-4 font-semibold">Annual Leave Balances</h2>
          <SimpleTable
            head={["Employee", "Days left"]}
            rows={(balances as { id: number; full_name: string; staff_id: string; leave_balance: number }[]).map((b) => [
              <EmpLink key="e" id={b.id} name={b.full_name} staffId={b.staff_id} tab="lifecycle" />,
              <span key="d" className={`font-semibold ${b.leave_balance <= 3 ? "text-brand" : ""}`}>{b.leave_balance}</span>,
            ])}
          />
        </section>
      </div>
    </>
  );
}
