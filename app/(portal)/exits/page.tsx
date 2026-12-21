import { sql } from "@/lib/db";
import { PageHeader } from "@/components/PageHeader";
import { EmpLink, SimpleTable } from "@/components/SimpleTable";
import { StatusBadge } from "@/components/StatusBadge";
import { fmtDate } from "@/lib/format";
import type { Employee } from "@/lib/types";

export default async function ExitsPage() {
  const rows = (await sql`SELECT * FROM employees WHERE status IN ('Resigned','Terminated') ORDER BY (exit_record->>'date') DESC NULLS LAST`) as Employee[];
  const docs = (await sql`SELECT id, employee_id, category FROM documents WHERE category IN ('resignation_letter','termination_notice') ORDER BY uploaded_at DESC`) as { id: number; employee_id: number; category: string }[];
  return (
    <>
      <PageHeader title="Exit Records" subtitle="Archived staff who resigned or were terminated. To record a new exit, open the employee’s Contacts & Offboarding tab." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="card p-4"><div className="text-sm text-gray-500">Total exited</div><div className="text-2xl font-bold">{rows.length}</div></div>
        <div className="card p-4"><div className="text-sm text-gray-500">Resigned</div><div className="text-2xl font-bold">{rows.filter((r) => r.status === "Resigned").length}</div></div>
        <div className="card p-4"><div className="text-sm text-gray-500">Terminated</div><div className="text-2xl font-bold">{rows.filter((r) => r.status === "Terminated").length}</div></div>
      </div>
      <section className="card min-w-0">
        <SimpleTable
          head={["Employee", "Last Role", "Status", "Exit Date", "Reason", "Letter / Notice"]}
          empty="No exits recorded."
          rows={rows.map((e) => {
            const d = docs.find((x) => x.employee_id === e.id);
            return [
              <EmpLink key="e" id={e.id} name={e.full_name} staffId={e.staff_id} tab="contacts" />,
              e.job_title || "—", <StatusBadge key="s" status={e.status} />, fmtDate(e.exit_record.date), e.exit_record.reason || "—",
              d ? <a key="d" href={`/api/documents/${d.id}`} target="_blank" rel="noopener" className="text-brand hover:underline">View</a> : "—",
            ];
          })}
        />
      </section>
    </>
  );
}
