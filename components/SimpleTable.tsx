import Link from "next/link";

export function SimpleTable({ head, rows, empty = "Nothing to show yet." }: { head: string[]; rows: React.ReactNode[][]; empty?: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
          <tr>{head.map((h) => <th key={h} className="whitespace-nowrap px-4 py-3 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {rows.map((r, i) => (
            <tr key={i} className="hover:bg-gray-50">{r.map((c, j) => <td key={j} className="px-4 py-3 align-top">{c}</td>)}</tr>
          ))}
          {rows.length === 0 && <tr><td colSpan={head.length} className="px-4 py-8 text-center text-gray-500">{empty}</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

export function EmpLink({ id, name, staffId, tab }: { id: number; name: string; staffId?: string; tab?: string }) {
  return (
    <Link href={`/employees/${id}${tab ? `?tab=${tab}` : ""}`} className="hover:text-brand">
      <div className="font-medium">{name}</div>
      {staffId && <div className="font-mono text-xs text-gray-500">{staffId}</div>}
    </Link>
  );
}
