"use client";

import { useState, useTransition } from "react";
import { removeAdmin } from "@/lib/actions";

export function RemoveAdminButton({ id }: { id: number }) {
  const [armed, setArmed] = useState(false);
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onBlur={() => setArmed(false)}
      onClick={() => (armed ? start(() => removeAdmin(id)) : setArmed(true))}
      className={`rounded-md px-2.5 py-1 text-xs font-medium ${armed ? "bg-brand text-white" : "text-brand hover:bg-brand-tint"}`}
    >
      {pending ? "Removing…" : armed ? "Confirm remove" : "Remove"}
    </button>
  );
}
