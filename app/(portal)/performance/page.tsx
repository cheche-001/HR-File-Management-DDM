import { sql } from "@/lib/db";
import { PageHeader } from "@/components/PageHeader";
import { EmpLink, SimpleTable } from "@/components/SimpleTable";
import { fmtDate } from "@/lib/format";
import { RATINGS } from "@/lib/types";
import { Paperclip } from "lucide-react";

type R = { id: number; employee_id: number; full_name: string; staff_id: string; review_date: string; rating: string; reviewer: string | null; comments: string | null; document_id: number | null };

export default async function PerformancePage() {
  const reviews = (await sql`SELECT r.*, e.full_name, e.staff_id FROM performance_reviews r JOIN employees e ON e.id = r.employee_id ORDER BY r.review_date DESC`) as R[];
  const counts = RATINGS.map((r) => ({ r, n: reviews.filter((x) => x.rating === r).length }));
  return (
    <>
      <PageHeader title="Performance Reviews" subtitle="Review log across all staff. Add reviews on each employee’s Lifecycle tab." />
      <div className="mb-6 grid gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {counts.map(({ r, n }) => (
          <div key={r} className="card p-4"><div className="text-xs text-gray-500">{r}</div><div className="text-2xl font-bold">{n}</div></div>
        ))}
      </div>
      <section className="card min-w-0">
        <SimpleTable
          head={["Employee", "Evaluation Date", "Rating", "Reviewer", "Comments", "File"]}
          rows={reviews.map((v) => [
            <EmpLink key="e" id={v.employee_id} name={v.full_name} staffId={v.staff_id} tab="lifecycle" />,
            fmtDate(v.review_date), <span key="r" className="font-medium">{v.rating}</span>, v.reviewer || "—", v.comments || "—",
            v.document_id ? <a key="f" href={`/api/documents/${v.document_id}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-brand"><Paperclip className="h-3.5 w-3.5" /> View</a> : "—",
          ])}
        />
      </section>
    </>
  );
}
