import type { Status } from "@/lib/types";

const styles: Record<string, string> = {
  Active: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  "On Leave": "bg-amber-50 text-amber-700 ring-amber-600/20",
  Resigned: "bg-gray-200 text-gray-700 ring-gray-500/20",
  Terminated: "bg-gray-800 text-white ring-gray-900/20",
};

export function statusLabel(s: Status | string) {
  return s === "Resigned" || s === "Terminated" ? `Exited (${s})` : s;
}

export function StatusBadge({ status }: { status: Status | string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${styles[status] ?? styles.Active}`}>
      {statusLabel(status)}
    </span>
  );
}
