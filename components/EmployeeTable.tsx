import Link from "next/link";
import { Avatar } from "./Avatar";
import { StatusBadge } from "./StatusBadge";
import type { Employee } from "@/lib/types";
import { fmtDate } from "@/lib/format";
import { Pencil } from "lucide-react";

export function EmployeeTable({ employees }: { employees: Employee[] }) {
  if (employees.length === 0) {
    return <div className="p-10 text-center text-sm text-gray-500">No employees match this view.</div>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
          <tr>
            <th className="px-4 py-3 font-medium">Employee</th>
            <th className="px-4 py-3 font-medium">Staff ID</th>
            <th className="hidden px-4 py-3 font-medium md:table-cell">Job Title</th>
            <th className="hidden px-4 py-3 font-medium lg:table-cell">Department</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="hidden px-4 py-3 font-medium xl:table-cell">Last Updated</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {employees.map((e) => (
            <tr key={e.id} className="hover:bg-gray-50">
              <td className="px-4 py-3">
                <Link href={`/employees/${e.id}`} className="flex items-center gap-3">
                  <Avatar name={e.full_name} photoId={e.photo_doc_id} size={36} />
                  <div className="min-w-0">
                    <div className="font-medium text-ink">{e.full_name}</div>
                    <div className="truncate text-xs text-gray-500">{e.email}</div>
                  </div>
                </Link>
              </td>
              <td className="whitespace-nowrap px-4 py-3 font-mono text-xs">{e.staff_id}</td>
              <td className="hidden px-4 py-3 md:table-cell">{e.job_title || "—"}</td>
              <td className="hidden px-4 py-3 lg:table-cell">{e.department || "—"}</td>
              <td className="whitespace-nowrap px-4 py-3"><StatusBadge status={e.status} /></td>
              <td className="hidden px-4 py-3 text-gray-500 xl:table-cell">{fmtDate(e.updated_at)}</td>
              <td className="px-4 py-3 text-right">
                <Link href={`/employees/${e.id}`} className="btn-outline whitespace-nowrap py-1.5 text-xs">
                  <Pencil className="h-3.5 w-3.5" /> <span className="hidden sm:inline">View/Edit Profile</span>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function StatusFilters({ base, current, q }: { base: string; current: string; q?: string }) {
  const opts = ["All", "Active", "On Leave", "Resigned", "Terminated"];
  return (
    <div className="flex flex-wrap gap-1.5">
      {opts.map((s) => {
        const params = new URLSearchParams();
        if (q) params.set("q", q);
        if (s !== "All") params.set("status", s);
        const qs = params.toString();
        return (
          <Link
            key={s}
            href={`${base}${qs ? `?${qs}` : ""}`}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              current === s ? "bg-ink text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {s}
          </Link>
        );
      })}
    </div>
  );
}
