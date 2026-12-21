import Link from "next/link";
import { Download, CheckCircle2, Paperclip } from "lucide-react";
import type { DocMeta, Employee } from "@/lib/types";
import { CONTRACT_TYPES, ID_TYPES, LEAVE_TYPES, MARITAL, RATINGS, RECRUITMENT_CHANNELS } from "@/lib/types";
import type { getDossierExtras } from "@/lib/data";
import {
  addLeave, addQualification, addReview, addTraining, updateExit, updateIdentification, updatePersonal, updateSections,
} from "@/lib/actions";
import { ActionForm } from "@/components/ActionForm";
import { Field, ReadItem, Select, TextArea } from "@/components/Fields";
import { Avatar } from "@/components/Avatar";
import { FileUploader } from "@/components/FileUploader";
import { DocIcon, DocSlot } from "@/components/DocList";
import { DeleteButton } from "@/components/DeleteButton";
import { ExitForm } from "@/components/ExitForm";
import { StatusBadge, statusLabel } from "@/components/StatusBadge";
import { fmtDate, fmtMoney, toInputDate } from "@/lib/format";

type Props = { employee: Employee; docs: DocMeta[]; extras: Awaited<ReturnType<typeof getDossierExtras>> };

function Panel({ title, children, className = "", action }: { title: string; children: React.ReactNode; className?: string; action?: React.ReactNode }) {
  return (
    <section className={`rounded-xl border border-gray-200 bg-white p-4 sm:p-5 ${className}`}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="text-[17px] font-semibold text-ink">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

function FileLink({ id }: { id: number | null }) {
  if (!id) return null;
  return (
    <a href={`/api/documents/${id}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-xs text-brand hover:underline">
      <Paperclip className="h-3 w-3" /> File
    </a>
  );
}

function latest(docs: DocMeta[], category: string) {
  return docs.find((d) => d.category === category);
}

/* ------------------------------------------------------------------ */
/* Overview: mirrors the reference mockup                              */
/* ------------------------------------------------------------------ */

export function OverviewTab({ employee: e, docs, extras }: Props) {
  const cv = latest(docs, "cv");
  const idCard = latest(docs, "id_card");
  const training = extras.trainings[0];
  const exited = e.status === "Resigned" || e.status === "Terminated";
  const docCard = (title: string, d: DocMeta | undefined) => (
    <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5">
      {d ? <DocIcon mime={d.mime_type} className="h-7 w-7" /> : <DocIcon mime="application/pdf" className="h-7 w-7 opacity-30" />}
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{title}{d ? ` - ${d.file_name.split(".").pop()?.toUpperCase()}` : ""}</div>
        <div className={`text-xs ${d ? "text-gray-500" : "text-gray-400"}`}>{d ? "Uploaded" : "Not uploaded"}</div>
      </div>
      {d && (
        <a href={`/api/documents/${d.id}?download=1`} className="rounded-md p-1.5 text-gray-500 hover:bg-white" title="Download">
          <Download className="h-4 w-4" />
        </a>
      )}
    </div>
  );
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.75fr)]">
      <Panel title="1. Personal Identity" className="lg:row-span-3" action={<Link className="text-xs font-medium text-brand hover:underline" href={`?tab=personal`}>Edit</Link>}>
        <div className="flex items-center gap-5">
          <Avatar name={e.full_name} photoId={e.photo_doc_id} size={96} />
          <div>
            <div className="mb-2 text-sm text-gray-500">Passport Photograph</div>
            <FileUploader employeeId={e.id} category="photo" accept="image/jpeg,image/png,image/webp" label="Upload / Change Photo" compact />
          </div>
        </div>
        <div className="mt-5 space-y-3.5">
          <ReadItem label="Employee Name" value={e.full_name} />
          <ReadItem label="Staff ID No." value={e.staff_id} />
          <ReadItem label="Current Residential Address" value={e.address} />
          <ReadItem label="Email" value={e.email} />
          <ReadItem label="Phone" value={e.phone} />
          <ReadItem label="Marital Status" value={e.marital_status} />
        </div>
      </Panel>

      <Panel title="2. Official Documents & Credentials" action={<Link className="text-xs font-medium text-brand hover:underline" href={`?tab=identification`}>Manage</Link>}>
        <div className="grid gap-3 sm:grid-cols-2">
          {docCard("Curriculum Vitae (CV)", cv)}
          {docCard("Copy of ID Card", idCard)}
          <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5">
            <div className="text-xs text-gray-500">Identification Code</div>
            <div className="text-sm font-medium">{e.id_type ? `${e.id_type} - ` : ""}{e.id_code || "—"}</div>
          </div>
          <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5">
            <div className="text-xs text-gray-500">Qualifications</div>
            <div className="text-sm font-medium">
              {extras.qualifications.length
                ? extras.qualifications.map((q) => q.title).join(", ") + (extras.qualifications.every((q) => q.verified) ? " (Verified)" : "")
                : "—"}
            </div>
          </div>
        </div>
      </Panel>

      <Panel title="3. Lifecycle & Operations" action={<Link className="text-xs font-medium text-brand hover:underline" href={`?tab=lifecycle`}>Manage</Link>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <ReadItem label="Recruitment" value={e.recruitment.hired_date ? `Hired ${fmtDate(e.recruitment.hired_date, { month: "short", year: "numeric" })}` : e.recruitment.channel} />
          <ReadItem label="Training" value={training ? <>{training.title} {training.document_id && <span className="font-normal">(Cert Uploaded)</span>}</> : null} />
          <ReadItem label="Appointment" value={e.appointment.job_title || e.job_title} />
          <ReadItem label="Leave" value={`${e.leave_balance} Days Remaining`} />
          <ReadItem label="Payroll" value={fmtMoney(e.payroll.basic_salary, e.payroll.currency || "NGN")} />
          <ReadItem label="Latest Performance Rating" value={extras.reviews[0]?.rating} />
        </div>
      </Panel>

      <Panel title="4. Contacts & Offboarding" action={<Link className="text-xs font-medium text-brand hover:underline" href={`?tab=contacts`}>Manage</Link>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="text-xs text-gray-500">Next-of-Kin</div>
            <div className="font-semibold">
              {e.next_of_kin.name || "—"}{" "}
              {e.next_of_kin.name && <span className="font-normal">({[e.next_of_kin.relationship, e.next_of_kin.phone].filter(Boolean).join(", ")})</span>}
            </div>
            <div className="mt-1 text-sm text-gray-500">
              Emergency Contact: <span className="font-semibold text-ink">{e.emergency.name || "—"}</span>
              {e.emergency.relationship && ` (${e.emergency.relationship})`}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Exit Status</div>
            <div className={`font-semibold ${exited ? "text-gray-700" : e.status === "On Leave" ? "text-amber-600" : "text-emerald-600"}`}>{statusLabel(e.status)}</div>
            <div className="text-sm text-gray-500">
              {exited ? `${fmtDate(e.exit_record.date)}${e.exit_record.reason ? ` · ${e.exit_record.reason}` : ""}` : "(Options: Resignation / Termination - Admin edit only)"}
            </div>
          </div>
        </div>
      </Panel>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section 1                                                           */
/* ------------------------------------------------------------------ */

export function PersonalTab({ employee: e, docs }: Props) {
  const photos = docs.filter((d) => d.category === "photo");
  return (
    <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
      <Panel title="Passport Photograph">
        <div className="flex flex-col items-center gap-4">
          <Avatar name={e.full_name} photoId={e.photo_doc_id} size={160} />
          <FileUploader employeeId={e.id} category="photo" accept="image/jpeg,image/png,image/webp" label="Upload / Change Photo" />
          {photos.length > 1 && <p className="text-xs text-gray-400">{photos.length - 1} earlier photo(s) kept in history.</p>}
        </div>
      </Panel>
      <Panel title="Personal Identity & Contact">
        <ActionForm id="primary-form" action={updatePersonal.bind(null, e.id)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Employee Name" name="full_name" defaultValue={e.full_name} required />
            <Field label="Staff ID No." name="staff_id" defaultValue={e.staff_id} required hint="Unique alphanumeric, e.g. DDM-2024-084" />
            <Field label="Email Address" name="email" type="email" defaultValue={e.email} />
            <Field label="Phone Number" name="phone" type="tel" defaultValue={e.phone} />
            <TextArea label="Current Residential Address" name="address" defaultValue={e.address} className="sm:col-span-2" />
            <Select label="Marital Status" name="marital_status" defaultValue={e.marital_status} options={MARITAL} />
            {e.status === "Active" || e.status === "On Leave" ? (
              <Select label="Employment Status" name="status" defaultValue={e.status} options={["Active", "On Leave"]} />
            ) : (
              <div>
                <div className="label">Employment Status</div>
                <div className="mt-2"><StatusBadge status={e.status} /></div>
                <p className="mt-1 text-xs text-gray-400">Change it under Contacts & Offboarding → Exit Records.</p>
              </div>
            )}
          </div>
        </ActionForm>
      </Panel>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section 2                                                           */
/* ------------------------------------------------------------------ */

export function IdentificationTab({ employee: e, docs, extras }: Props) {
  const otherDocs = docs.filter((d) => !["photo", "cv", "id_card"].includes(d.category));
  return (
    <div className="space-y-5">
      <div id="documents" className="grid gap-5 lg:grid-cols-2">
        <Panel title="3. Curriculum Vitae">
          <DocSlot category="cv" title="CV (.pdf, .docx)" docs={docs} employeeId={e.id} accept=".pdf,.doc,.docx" />
        </Panel>
        <Panel title="4. Copy of Identification Card">
          <DocSlot category="id_card" title="ID Card (National ID, Passport, Voter Card)" docs={docs} employeeId={e.id} accept=".pdf,.jpg,.jpeg,.png,.webp" />
          <ActionForm id="primary-form" action={updateIdentification.bind(null, e.id)} className="mt-4 border-t border-gray-100 pt-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="ID Type" name="id_type" defaultValue={e.id_type} options={ID_TYPES} />
              <Field label="Identification Code" name="id_code" defaultValue={e.id_code} placeholder="e.g. NIN 48291048291" />
            </div>
          </ActionForm>
        </Panel>
      </div>

      <Panel title="5. Qualifications">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wide text-gray-500">
              <tr><th className="py-2 pr-3">Degree / Certification</th><th className="py-2 pr-3">Institution</th><th className="py-2 pr-3">Year</th><th className="py-2 pr-3">Verified</th><th className="py-2 pr-3">Document</th><th /></tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {extras.qualifications.map((q) => (
                <tr key={q.id}>
                  <td className="py-2 pr-3 font-medium">{q.title}</td>
                  <td className="py-2 pr-3">{q.institution || "—"}</td>
                  <td className="py-2 pr-3">{q.year || "—"}</td>
                  <td className="py-2 pr-3">{q.verified ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : "—"}</td>
                  <td className="py-2 pr-3"><FileLink id={q.document_id} /></td>
                  <td className="py-2 text-right"><DeleteButton table="qualifications" id={q.id} employeeId={e.id} /></td>
                </tr>
              ))}
              {extras.qualifications.length === 0 && <tr><td colSpan={6} className="py-3 text-gray-400">No qualifications recorded.</td></tr>}
            </tbody>
          </table>
        </div>
        <ActionForm action={addQualification.bind(null, e.id)} submitLabel="Add Qualification" resetOnSuccess className="mt-4 rounded-lg bg-gray-50 p-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Field label="Degree / Certification" name="title" required className="lg:col-span-2" />
            <Field label="Institution" name="institution" />
            <Field label="Year" name="year" type="number" />
            <div>
              <label className="label">Attachment (optional)</label>
              <input type="file" name="file" accept=".pdf,.jpg,.jpeg,.png" className="mt-2 block w-full text-xs file:mr-2 file:rounded file:border-0 file:bg-white file:px-2 file:py-1" />
            </div>
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" name="verified" className="accent-brand" /> Verified</label>
        </ActionForm>
      </Panel>

      <Panel title="Other Uploaded Documents">
        {otherDocs.length === 0 ? <p className="text-sm text-gray-400">None yet.</p> : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {otherDocs.map((d) => (
              <li key={d.id} className="flex items-center gap-2 text-sm">
                <DocIcon mime={d.mime_type} className="h-5 w-5" />
                <a className="truncate hover:text-brand" href={`/api/documents/${d.id}`} target="_blank" rel="noopener">{d.file_name}</a>
                <span className="text-xs text-gray-400">· {d.category.replace(/_/g, " ")}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section 3                                                           */
/* ------------------------------------------------------------------ */

export function LifecycleTab({ employee: e, docs, extras }: Props) {
  const r = e.recruitment, a = e.appointment, p = e.payroll;
  return (
    <div className="space-y-5">
      <ActionForm id="primary-form" action={updateSections.bind(null, e.id, ["recruitment", "appointment", "payroll"])} submitLabel="Save Lifecycle & Payroll">
        <div className="grid gap-5 lg:grid-cols-2">
          <Panel title="6. Recruitment">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Application Date" name="recruitment.application_date" type="date" defaultValue={toInputDate(r.application_date)} />
              <Field label="Hired Date" name="recruitment.hired_date" type="date" defaultValue={toInputDate(r.hired_date)} />
              <Select label="Recruitment Channel" name="recruitment.channel" defaultValue={r.channel} options={RECRUITMENT_CHANNELS} />
              <TextArea label="Interview Notes" name="recruitment.interview_notes" defaultValue={r.interview_notes} className="sm:col-span-2" />
            </div>
          </Panel>
          <Panel title="7. Appointment">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Date of Appointment" name="appointment.date" type="date" defaultValue={toInputDate(a.date)} />
              <Field label="Job Title" name="appointment.job_title" defaultValue={a.job_title ?? e.job_title} />
              <Field label="Department" name="appointment.department" defaultValue={a.department ?? e.department} />
              <Select label="Employment Contract Type" name="appointment.contract_type" defaultValue={a.contract_type} options={CONTRACT_TYPES} />
              <Field label="Leave Balance (days)" name="leave_balance" type="number" defaultValue={e.leave_balance} />
            </div>
          </Panel>
          <Panel title="8. Payroll" className="lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Basic Salary (monthly)" name="payroll.basic_salary" type="number" defaultValue={p.basic_salary} />
              <Select label="Currency" name="payroll.currency" defaultValue={p.currency || "NGN"} options={["NGN", "USD", "GBP", "EUR", "CAD"]} />
              <Field label="Compensation Structure" name="payroll.structure" defaultValue={p.structure} className="lg:col-span-2" />
              <Field label="Allowances / Benefits" name="payroll.allowances" defaultValue={p.allowances} className="lg:col-span-2" />
              <Select label="Payment Method" name="payroll.payment_method" defaultValue={p.payment_method} options={["Bank transfer", "Cheque", "Cash", "Mobile money"]} />
              <Field label="Bank Name" name="payroll.bank_name" defaultValue={p.bank_name} />
              <Field label="Account Name" name="payroll.account_name" defaultValue={p.account_name} />
              <Field label="Account Number" name="payroll.account_number" defaultValue={p.account_number} />
              <Field label="Tax ID (TIN)" name="payroll.tax_id" defaultValue={p.tax_id} />
              <Field label="Pension PIN" name="payroll.pension_id" defaultValue={p.pension_id} />
            </div>
          </Panel>
        </div>
      </ActionForm>

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel title="Recruitment Documents"><DocSlot category="recruitment" docs={docs} employeeId={e.id} multiple /></Panel>
        <Panel title="Appointment Letter"><DocSlot category="appointment_letter" docs={docs} employeeId={e.id} accept=".pdf,.doc,.docx" /></Panel>
        <Panel title="Payslip History"><DocSlot category="payslip" docs={docs} employeeId={e.id} multiple /></Panel>
      </div>

      <Panel title="9. Performance">
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-wide text-gray-500">
            <tr><th className="py-2 pr-3">Evaluation Date</th><th className="py-2 pr-3">Rating</th><th className="hidden py-2 pr-3 md:table-cell">Reviewer</th><th className="hidden py-2 pr-3 md:table-cell">Comments</th><th className="py-2 pr-3">File</th><th /></tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {extras.reviews.map((v) => (
              <tr key={v.id}>
                <td className="py-2 pr-3">{fmtDate(v.review_date)}</td>
                <td className="py-2 pr-3 font-medium">{v.rating}</td>
                <td className="hidden py-2 pr-3 md:table-cell">{v.reviewer || "—"}</td>
                <td className="hidden py-2 pr-3 text-gray-600 md:table-cell">{v.comments || "—"}</td>
                <td className="py-2 pr-3"><FileLink id={v.document_id} /></td>
                <td className="py-2 text-right"><DeleteButton table="performance_reviews" id={v.id} employeeId={e.id} /></td>
              </tr>
            ))}
            {extras.reviews.length === 0 && <tr><td colSpan={6} className="py-3 text-gray-400">No reviews logged.</td></tr>}
          </tbody>
        </table>
        <ActionForm action={addReview.bind(null, e.id)} submitLabel="Add Review" resetOnSuccess className="mt-4 rounded-lg bg-gray-50 p-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Evaluation Date" name="review_date" type="date" required />
            <Select label="Rating" name="rating" options={RATINGS} required />
            <Field label="Reviewer" name="reviewer" />
            <div>
              <label className="label">Review file (optional)</label>
              <input type="file" name="file" accept=".pdf,.doc,.docx" className="mt-2 block w-full text-xs file:mr-2 file:rounded file:border-0 file:bg-white file:px-2 file:py-1" />
            </div>
            <TextArea label="Comments" name="comments" rows={2} className="sm:col-span-2 lg:col-span-4" />
          </div>
        </ActionForm>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="10. Training">
          <ul className="divide-y divide-gray-100 text-sm">
            {extras.trainings.map((t) => (
              <li key={t.id} className="flex items-center gap-3 py-2">
                <div className="flex-1">
                  <div className="font-medium">{t.title}</div>
                  <div className="text-xs text-gray-500">{t.provider || "—"} · {fmtDate(t.completed_on)}</div>
                </div>
                {t.document_id ? <FileLink id={t.document_id} /> : null}
                <DeleteButton table="trainings" id={t.id} employeeId={e.id} />
              </li>
            ))}
            {extras.trainings.length === 0 && <li className="py-2 text-gray-400">No training records.</li>}
          </ul>
          <ActionForm action={addTraining.bind(null, e.id)} submitLabel="Add Training" resetOnSuccess className="mt-4 rounded-lg bg-gray-50 p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Training Title" name="title" required className="sm:col-span-2" />
              <Field label="Provider" name="provider" />
              <Field label="Completed On" name="completed_on" type="date" />
              <div className="sm:col-span-2">
                <label className="label">Certificate (optional)</label>
                <input type="file" name="file" accept=".pdf,.jpg,.jpeg,.png" className="mt-2 block w-full text-xs file:mr-2 file:rounded file:border-0 file:bg-white file:px-2 file:py-1" />
              </div>
            </div>
          </ActionForm>
        </Panel>

        <Panel title="11. Leave" action={<span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">{e.leave_balance} days annual leave remaining</span>}>
          <ul className="divide-y divide-gray-100 text-sm">
            {extras.leaves.map((l) => (
              <li key={l.id} className="flex items-center gap-3 py-2">
                <div className="flex-1">
                  <div className="font-medium">{l.leave_type} · {l.days} day{l.days === 1 ? "" : "s"}</div>
                  <div className="text-xs text-gray-500">{fmtDate(l.start_date)} – {fmtDate(l.end_date)}{l.notes ? ` · ${l.notes}` : ""}</div>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-xs ${l.status === "Approved" ? "bg-emerald-50 text-emerald-700" : l.status === "Pending" ? "bg-amber-50 text-amber-700" : "bg-gray-100 text-gray-600"}`}>{l.status}</span>
                <DeleteButton table="leave_records" id={l.id} employeeId={e.id} />
              </li>
            ))}
            {extras.leaves.length === 0 && <li className="py-2 text-gray-400">No leave history.</li>}
          </ul>
          <ActionForm action={addLeave.bind(null, e.id)} submitLabel="Record Leave" resetOnSuccess className="mt-4 rounded-lg bg-gray-50 p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Select label="Leave Type" name="leave_type" options={LEAVE_TYPES} required />
              <Select label="Status" name="status" defaultValue="Approved" options={["Approved", "Pending", "Rejected"]} />
              <Field label="Start Date" name="start_date" type="date" required />
              <Field label="End Date" name="end_date" type="date" required />
              <Field label="Days (optional)" name="days" type="number" hint="Calculated from dates if left blank" />
              <Field label="Notes" name="notes" />
            </div>
            <p className="mt-2 text-xs text-gray-400">Approved Annual leave is deducted from the balance automatically.</p>
          </ActionForm>
        </Panel>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section 4                                                           */
/* ------------------------------------------------------------------ */

export function ContactsTab({ employee: e, docs }: Props) {
  const n = e.next_of_kin, m = e.emergency;
  return (
    <div className="space-y-5">
      <ActionForm id="primary-form" action={updateSections.bind(null, e.id, ["next_of_kin", "emergency"])} submitLabel="Save Contacts">
        <div className="grid gap-5 lg:grid-cols-2">
          <Panel title="16. Next-of-Kin Information">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full Name" name="next_of_kin.name" defaultValue={n.name} />
              <Field label="Relationship" name="next_of_kin.relationship" defaultValue={n.relationship} />
              <Field label="Phone Number" name="next_of_kin.phone" type="tel" defaultValue={n.phone} />
              <Field label="Email" name="next_of_kin.email" type="email" defaultValue={n.email} />
              <TextArea label="Address" name="next_of_kin.address" defaultValue={n.address} rows={2} className="sm:col-span-2" />
            </div>
          </Panel>
          <Panel title="17. Emergency Contact Information">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" name="emergency.name" defaultValue={m.name} />
              <Field label="Relationship" name="emergency.relationship" defaultValue={m.relationship} />
              <Field label="Phone Number" name="emergency.phone" type="tel" defaultValue={m.phone} />
              <Field label="Alternate Contact" name="emergency.alternate" defaultValue={m.alternate} />
            </div>
          </Panel>
        </div>
      </ActionForm>

      <Panel title="18. Exit Records (Admin only)" action={<StatusBadge status={e.status} />}>
        <ExitForm action={updateExit.bind(null, e.id)} record={e.exit_record} />
        <div className="mt-5 grid gap-5 border-t border-gray-100 pt-5 md:grid-cols-2">
          <DocSlot category="resignation_letter" docs={docs} employeeId={e.id} accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" />
          <DocSlot category="termination_notice" docs={docs} employeeId={e.id} accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" />
        </div>
      </Panel>
    </div>
  );
}
