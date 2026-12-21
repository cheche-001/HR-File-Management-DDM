import { sql } from "@/lib/db";
import { PageHeader } from "@/components/PageHeader";
import { EmpLink, SimpleTable } from "@/components/SimpleTable";
import { StatusBadge } from "@/components/StatusBadge";
import { fmtMoney } from "@/lib/format";
import type { Employee } from "@/lib/types";

export default async function PayrollPage() {
  const rows = (await sql`SELECT * FROM employees WHERE status IN ('Active','On Leave') ORDER BY full_name`) as Employee[];
  const totals: Record<string, number> = {};
  for (const e of rows) {
    const c = e.payroll.currency || "NGN";
    totals[c] = (totals[c] ?? 0) + (Number(e.payroll.basic_salary) || 0);
  }
  const mask = (n?: string) => (n ? `•••• ${n.slice(-4)}` : "—");
  return (
    <>
      <PageHeader title="Payroll & Benefits" subtitle="Current staff compensation and payment details. Edit on each employee’s Lifecycle, Career & Payroll tab." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="card p-4"><div className="text-sm text-gray-500">Staff on payroll</div><div className="text-2xl font-bold">{rows.length}</div></div>
        {Object.entries(totals).map(([c, v]) => (
          <div key={c} className="card p-4"><div className="text-sm text-gray-500">Monthly basic salaries ({c})</div><div className="text-2xl font-bold">{fmtMoney(v, c)}</div></div>
        ))}
      </div>
      <section className="card min-w-0">
        <SimpleTable
          head={["Employee", "Job Title", "Basic Salary", "Structure", "Bank", "Account", "Status"]}
          rows={rows.map((e) => [
            <EmpLink key="e" id={e.id} name={e.full_name} staffId={e.staff_id} tab="lifecycle" />,
            e.job_title || "—",
            <span key="s" className="font-medium">{fmtMoney(e.payroll.basic_salary, e.payroll.currency || "NGN")}</span>,
            e.payroll.structure || "—",
            e.payroll.bank_name || "—",
            <span key="a" className="font-mono text-xs">{mask(e.payroll.account_number)}</span>,
            <StatusBadge key="st" status={e.status} />,
          ])}
        />
      </section>
    </>
  );
}
