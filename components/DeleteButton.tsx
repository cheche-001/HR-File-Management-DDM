"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteRow } from "@/lib/actions";

export function DeleteButton({ table, id, employeeId, label = "Remove" }: {
  table: "qualifications" | "trainings" | "leave_records" | "performance_reviews" | "documents";
  id: number; employeeId: number; label?: string;
}) {
  const [armed, setArmed] = useState(false);
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onBlur={() => setArmed(false)}
      onClick={() => {
        if (!armed) return setArmed(true);
        start(() => deleteRow(table, id, employeeId));
      }}
      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition ${
        armed ? "bg-brand text-white" : "text-gray-500 hover:bg-brand-tint hover:text-brand"
      }`}
      title={label}
    >
      <Trash2 className="h-3.5 w-3.5" /> {pending ? "Removing…" : armed ? "Confirm" : ""}
    </button>
  );
}
