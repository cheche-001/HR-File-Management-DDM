import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Printer, FileDown, Upload, Save, Archive } from "lucide-react";
import { getDossierExtras, getEmployee, listDocuments } from "@/lib/data";
import { AdminTag } from "@/components/AdminTag";
import { StatusBadge } from "@/components/StatusBadge";
import { Avatar } from "@/components/Avatar";
import { OverviewTab, PersonalTab, IdentificationTab, LifecycleTab, ContactsTab } from "./tabs";

const TABS = [
  { key: "overview", label: "Overview" },
  { key: "personal", label: "1. Personal Identity & Contact" },
  { key: "identification", label: "2. Identification & Qualifications" },
  { key: "lifecycle", label: "3. Lifecycle, Career & Payroll" },
  { key: "contacts", label: "4. Contacts & Offboarding" },
];

export default async function EmployeePage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string; created?: string }>;
}) {
  const { id: idStr } = await params;
  const { tab = "overview", created } = await searchParams;
  const id = Number(idStr);
  if (!Number.isInteger(id)) notFound();
  const [employee, docs, extras] = await Promise.all([getEmployee(id), listDocuments(id), getDossierExtras(id)]);
  if (!employee) notFound();
  const hasPrimary = tab !== "overview";
  const props = { employee, docs, extras };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link href="/employees" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-ink">
          <ArrowLeft className="h-4 w-4" /> Employee Directory
        </Link>
        <AdminTag />
      </div>

      {created && (
        <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Employee record created. Add their passport photo, documents and the rest of the dossier below.
        </div>
      )}
      {employee.archived && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-gray-300 bg-gray-100 px-4 py-3 text-sm text-gray-700">
          <Archive className="h-4 w-4" /> This record is archived ({employee.status === "Terminated" ? "Exited (Terminated)" : "Exited (Resigned)"}). It stays available for HR reference.
        </div>
      )}

      <section className="card min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-4 sm:px-5">
          <div className="flex items-center gap-3">
            <Avatar name={employee.full_name} photoId={employee.photo_doc_id} size={44} />
            <div>
              <h1 className="text-lg font-semibold uppercase tracking-wide text-ink">Add / Edit Employee Dossier (Admin Mode)</h1>
              <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
                {employee.full_name} · <span className="font-mono text-xs">{employee.staff_id}</span> <StatusBadge status={employee.status} />
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {hasPrimary && (
              <button form="primary-form" className="btn-primary"><Save className="h-4 w-4" /> Save Changes</button>
            )}
            <Link href={`/employees/${id}?tab=identification#documents`} className="btn-outline"><Upload className="h-4 w-4" /> Upload Documents</Link>
            <Link href={`/print/${id}`} target="_blank" className="btn-outline"><Printer className="h-4 w-4" /> Print Dossier</Link>
            <Link href={`/print/${id}?pdf=1`} target="_blank" className="btn-outline"><FileDown className="h-4 w-4" /> Export PDF</Link>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto border-b border-gray-200 px-3 sm:px-4">
          {TABS.map((t) => (
            <Link
              key={t.key}
              href={`/employees/${id}?tab=${t.key}`}
              className={`whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium transition ${
                tab === t.key ? "border-brand text-brand" : "border-transparent text-gray-500 hover:text-ink"
              }`}
            >
              {t.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 sm:p-5">
          {tab === "personal" ? <PersonalTab {...props} /> :
           tab === "identification" ? <IdentificationTab {...props} /> :
           tab === "lifecycle" ? <LifecycleTab {...props} /> :
           tab === "contacts" ? <ContactsTab {...props} /> :
           <OverviewTab {...props} />}
        </div>
      </section>
    </>
  );
}
