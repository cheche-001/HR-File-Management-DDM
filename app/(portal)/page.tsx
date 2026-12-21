import Link from "next/link";
import { Search, Plus } from "lucide-react";
import { getStats, listEmployees, recentActivity } from "@/lib/data";
import { Kpis } from "@/components/Kpis";
import { EmployeeTable, StatusFilters } from "@/components/EmployeeTable";
import { PageHeader } from "@/components/PageHeader";
import { fmtDate } from "@/lib/format";
import { syncLeaveStatuses } from "@/lib/leave-jobs";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const { q, status = "All" } = await searchParams;
  await syncLeaveStatuses();
  const [stats, employees, activity] = await Promise.all([getStats(), listEmployees({ q, status, limit: 10 }), recentActivity(8)]);
  return (
    <>
      <PageHeader title="Dashboard Overview" subtitle="Summary of Diaspora Digital Media staff records." />
      <Kpis stats={stats} />
      <div className="mt-6 grid grid-cols-1 gap-6 2xl:grid-cols-3">
        <section className="card min-w-0 2xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-4">
            <h2 className="font-semibold uppercase tracking-wide text-ink">Recent Staff Records</h2>
            <Link href="/employees/new" className="btn-primary py-1.5 text-xs"><Plus className="h-4 w-4" /> Add Employee</Link>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4">
            <form className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input name="q" defaultValue={q} placeholder="Quick search…" className="input mt-0 pl-9" />
              {status !== "All" && <input type="hidden" name="status" value={status} />}
            </form>
            <StatusFilters base="/" current={status} q={q} />
          </div>
          <div className="mt-3">
            <EmployeeTable employees={employees} />
          </div>
          <div className="border-t border-gray-100 p-3 text-right">
            <Link href="/employees" className="text-sm font-medium text-brand hover:underline">Open full directory →</Link>
          </div>
        </section>
        <section className="card min-w-0">
          <h2 className="border-b border-gray-200 p-4 font-semibold uppercase tracking-wide text-ink">Recent Activities</h2>
          <ul className="divide-y divide-gray-100">
            {activity.map((a) => (
              <li key={a.id} className="px-4 py-3">
                <div className="text-sm text-ink">{a.action}</div>
                <div className="mt-0.5 text-xs text-gray-500">
                  {a.employee_id ? <Link className="hover:text-brand" href={`/employees/${a.employee_id}`}>{a.full_name}</Link> : "—"} · by {a.actor} · {fmtDate(a.created_at)}
                </div>
              </li>
            ))}
            {activity.length === 0 && <li className="p-4 text-sm text-gray-500">No activity yet.</li>}
          </ul>
        </section>
      </div>
    </>
  );
}
