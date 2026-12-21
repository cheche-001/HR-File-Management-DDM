import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { listEmployees } from "@/lib/data";
import { EmployeeTable, StatusFilters } from "@/components/EmployeeTable";
import { PageHeader } from "@/components/PageHeader";

export default async function Directory({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const { q, status = "All" } = await searchParams;
  const employees = await listEmployees({ q, status });
  return (
    <>
      <PageHeader title="Employee Directory" subtitle={`${employees.length} record${employees.length === 1 ? "" : "s"}${q ? ` matching “${q}”` : ""}`}>
        <Link href="/employees/new" className="btn-primary"><Plus className="h-4 w-4" /> Add New Employee</Link>
      </PageHeader>
      <section className="card min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-4">
          <form className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input name="q" defaultValue={q} placeholder="Search by Employee Name, Staff ID, or ID Code..." className="input mt-0 pl-9" />
            {status !== "All" && <input type="hidden" name="status" value={status} />}
          </form>
          <StatusFilters base="/employees" current={status} q={q} />
        </div>
        <EmployeeTable employees={employees} />
      </section>
    </>
  );
}
