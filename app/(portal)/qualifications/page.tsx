import { sql } from "@/lib/db";
import { PageHeader } from "@/components/PageHeader";
import { EmpLink, SimpleTable } from "@/components/SimpleTable";
import { fmtDate } from "@/lib/format";
import { CheckCircle2, Paperclip } from "lucide-react";

type Row = { id: number; employee_id: number; full_name: string; staff_id: string; title: string; document_id: number | null };

export default async function QualificationsPage() {
  const [quals, trainings] = await Promise.all([
    sql`SELECT q.*, e.full_name, e.staff_id FROM qualifications q JOIN employees e ON e.id = q.employee_id ORDER BY e.full_name, q.year DESC NULLS LAST`,
    sql`SELECT t.*, e.full_name, e.staff_id FROM trainings t JOIN employees e ON e.id = t.employee_id ORDER BY t.completed_on DESC NULLS LAST`,
  ]);
  const file = (id: number | null) => id ? <a href={`/api/documents/${id}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-brand"><Paperclip className="h-3.5 w-3.5" /> View</a> : "—";
  return (
    <>
      <PageHeader title="Qualifications & Training" subtitle="Earned degrees, certifications and completed training across all staff. Add or edit on each employee’s dossier." />
      <section className="card min-w-0 mb-6">
        <h2 className="border-b border-gray-200 p-4 font-semibold">Qualifications ({quals.length})</h2>
        <SimpleTable
          head={["Employee", "Qualification", "Institution", "Year", "Verified", "Document"]}
          rows={(quals as (Row & { institution: string; year: number; verified: boolean })[]).map((q) => [
            <EmpLink key="e" id={q.employee_id} name={q.full_name} staffId={q.staff_id} tab="identification" />,
            q.title, q.institution || "—", q.year || "—",
            q.verified ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : "—", file(q.document_id),
          ])}
        />
      </section>
      <section className="card min-w-0">
        <h2 className="border-b border-gray-200 p-4 font-semibold">Training Records ({trainings.length})</h2>
        <SimpleTable
          head={["Employee", "Training", "Provider", "Completed", "Certificate"]}
          rows={(trainings as (Row & { provider: string; completed_on: string })[]).map((t) => [
            <EmpLink key="e" id={t.employee_id} name={t.full_name} staffId={t.staff_id} tab="lifecycle" />,
            t.title, t.provider || "—", fmtDate(t.completed_on), file(t.document_id),
          ])}
        />
      </section>
    </>
  );
}
