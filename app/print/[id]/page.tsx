import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getDossierExtras, getEmployee, listDocuments } from "@/lib/data";
import { Avatar } from "@/components/Avatar";
import { Brand } from "@/components/Brand";
import { statusLabel } from "@/components/StatusBadge";
import { fmtDate, fmtMoney } from "@/lib/format";
import { DOC_CATEGORIES } from "@/lib/types";
import { AutoPrint } from "./AutoPrint";

export const dynamic = "force-dynamic";

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <tr className="border-b border-gray-100 align-top">
      <td className="w-56 py-1.5 pr-4 text-gray-500">{k}</td>
      <td className="py-1.5 font-medium">{v || "—"}</td>
    </tr>
  );
}

function H({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-2 mt-6 break-after-avoid border-b-2 border-brand pb-1 text-sm font-bold uppercase tracking-wide text-brand">{children}</h2>;
}

export default async function PrintDossier({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ pdf?: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const { pdf } = await searchParams;
  const e = await getEmployee(Number(id));
  if (!e) notFound();
  const [docs, x] = await Promise.all([listDocuments(e.id), getDossierExtras(e.id)]);
  return (
    <div className="mx-auto max-w-4xl bg-white p-8 text-sm text-ink print:p-0">
      <AutoPrint pdf={!!pdf} />
      <div className="flex items-start justify-between border-b border-gray-300 pb-4">
        <Brand compact />
        <div className="text-right text-xs text-gray-500">
          <div className="font-semibold text-brand">CONFIDENTIAL · EMPLOYEE DOSSIER</div>
          <div>Generated {fmtDate(new Date())} by {admin.name}</div>
        </div>
      </div>
      <div className="mt-5 flex items-center gap-5">
        <Avatar name={e.full_name} photoId={e.photo_doc_id} size={96} />
        <div>
          <div className="text-2xl font-bold">{e.full_name}</div>
          <div className="font-mono text-gray-600">{e.staff_id}</div>
          <div className="mt-1">{e.job_title} · {e.department} · <b>{statusLabel(e.status)}</b></div>
        </div>
      </div>

      <H>1. Personal Identity & Contact</H>
      <table className="w-full"><tbody>
        <Row k="Residential Address" v={e.address} /><Row k="Email" v={e.email} /><Row k="Phone" v={e.phone} /><Row k="Marital Status" v={e.marital_status} />
      </tbody></table>

      <H>2. Identification & Qualifications</H>
      <table className="w-full"><tbody>
        <Row k="Identification" v={[e.id_type, e.id_code].filter(Boolean).join(" · ")} />
        <Row k="Qualifications" v={x.qualifications.map((q) => `${q.title}${q.institution ? `, ${q.institution}` : ""}${q.year ? ` (${q.year})` : ""}${q.verified ? " ✓" : ""}`).join("; ")} />
        <Row k="Documents on file" v={docs.filter((d) => d.category !== "photo").map((d) => `${DOC_CATEGORIES[d.category]}: ${d.file_name}`).join("; ")} />
      </tbody></table>

      <H>3. Lifecycle, Career & Payroll</H>
      <table className="w-full"><tbody>
        <Row k="Recruitment" v={[e.recruitment.channel, e.recruitment.application_date && `Applied ${fmtDate(e.recruitment.application_date)}`, e.recruitment.hired_date && `Hired ${fmtDate(e.recruitment.hired_date)}`].filter(Boolean).join(" · ")} />
        <Row k="Interview Notes" v={e.recruitment.interview_notes} />
        <Row k="Appointment" v={[e.appointment.job_title, e.appointment.department, e.appointment.contract_type, e.appointment.date && fmtDate(e.appointment.date)].filter(Boolean).join(" · ")} />
        <Row k="Basic Salary" v={fmtMoney(e.payroll.basic_salary, e.payroll.currency || "NGN")} />
        <Row k="Compensation Structure" v={[e.payroll.structure, e.payroll.allowances].filter(Boolean).join(" · ")} />
        <Row k="Payment" v={[e.payroll.payment_method, e.payroll.bank_name, e.payroll.account_name, e.payroll.account_number].filter(Boolean).join(" · ")} />
        <Row k="Performance" v={x.reviews.map((r) => `${fmtDate(r.review_date)}: ${r.rating}`).join("; ")} />
        <Row k="Training" v={x.trainings.map((t) => `${t.title}${t.completed_on ? ` (${fmtDate(t.completed_on)})` : ""}`).join("; ")} />
        <Row k="Leave Balance" v={`${e.leave_balance} days`} />
        <Row k="Leave History" v={x.leaves.map((l) => `${l.leave_type} ${fmtDate(l.start_date)}–${fmtDate(l.end_date)} (${l.days}d, ${l.status})`).join("; ")} />
      </tbody></table>

      <H>4. Contacts & Offboarding</H>
      <table className="w-full"><tbody>
        <Row k="Next-of-Kin" v={[e.next_of_kin.name, e.next_of_kin.relationship, e.next_of_kin.phone, e.next_of_kin.email, e.next_of_kin.address].filter(Boolean).join(" · ")} />
        <Row k="Emergency Contact" v={[e.emergency.name, e.emergency.relationship, e.emergency.phone, e.emergency.alternate].filter(Boolean).join(" · ")} />
        <Row k="Exit Record" v={e.exit_record.type ? `${e.exit_record.type} on ${fmtDate(e.exit_record.date)}${e.exit_record.reason ? ` — ${e.exit_record.reason}` : ""}` : "None (employee active)"} />
      </tbody></table>

      <p className="mt-8 text-center text-xs text-gray-400">Diaspora Digital Media · HR Department · This document contains confidential personal data.</p>
    </div>
  );
}
