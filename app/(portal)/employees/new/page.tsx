import { ActionForm } from "@/components/ActionForm";
import { Field, Select, TextArea } from "@/components/Fields";
import { PageHeader } from "@/components/PageHeader";
import { createEmployee } from "@/lib/actions";
import { sql } from "@/lib/db";
import { CONTRACT_TYPES, MARITAL } from "@/lib/types";

async function suggestStaffId() {
  const year = new Date().getFullYear();
  const rows = (await sql`SELECT count(*)::int AS n FROM employees WHERE staff_id LIKE ${`DDM-${year}-%`}`) as { n: number }[];
  return `DDM-${year}-${String((rows[0]?.n ?? 0) + 1).padStart(3, "0")}`;
}

export default async function NewEmployee() {
  const suggested = await suggestStaffId();
  return (
    <>
      <PageHeader title="Add New Employee" subtitle="Create the core record. Photo, documents, payroll and the rest of the dossier can be added on the next screen." />
      <div className="card max-w-4xl p-6">
        <ActionForm action={createEmployee} submitLabel="Create Employee Record">
          <h2 className="mb-4 font-semibold">1. Personal Identity & Contact</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Employee Name" name="full_name" required placeholder="e.g. Adewale Johnson" />
            <Field label="Staff ID No." name="staff_id" required defaultValue={suggested} hint="Unique, e.g. DDM-2024-084" />
            <Field label="Email Address" name="email" type="email" />
            <Field label="Phone Number" name="phone" type="tel" placeholder="+234 …" />
            <TextArea label="Current Residential Address" name="address" className="sm:col-span-2" rows={2} />
            <Select label="Marital Status" name="marital_status" options={MARITAL} />
          </div>
          <h2 className="mb-4 mt-8 font-semibold">Appointment</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Job Title" name="job_title" />
            <Field label="Department" name="department" />
            <Field label="Date of Appointment" name="appointment_date" type="date" />
            <Select label="Employment Contract Type" name="contract_type" options={CONTRACT_TYPES} />
          </div>
        </ActionForm>
      </div>
    </>
  );
}
