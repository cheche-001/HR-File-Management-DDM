"use client";

import { useState } from "react";
import { ActionForm } from "./ActionForm";
import type { ActionState } from "@/lib/actions";
import { AlertTriangle } from "lucide-react";

export function ExitForm({ action, record }: {
  action: (s: ActionState, f: FormData) => Promise<ActionState>;
  record: Record<string, string>;
}) {
  const [resigned, setResigned] = useState(record.type === "Resigned");
  const [terminated, setTerminated] = useState(record.type === "Terminated");
  const box = (on: boolean) => `rounded-xl border p-4 transition ${on ? "border-brand bg-brand-tint/60" : "border-gray-200"}`;
  return (
    <ActionForm action={action} submitLabel="Update Exit Status">
      <div className="grid gap-4 md:grid-cols-2">
        <div className={box(resigned)}>
          <label className="flex cursor-pointer items-center gap-3">
            <input type="checkbox" name="resigned" checked={resigned} onChange={(e) => { setResigned(e.target.checked); if (e.target.checked) setTerminated(false); }} className="h-4 w-4 accent-brand" />
            <span className="font-semibold">(a) Resignation</span>
          </label>
          {resigned && (
            <div className="mt-3 space-y-3">
              <div>
                <label className="label">Resignation date *</label>
                <input type="date" name="resignation_date" defaultValue={record.type === "Resigned" ? record.date : ""} className="input" />
              </div>
              <div>
                <label className="label">Reason</label>
                <textarea name="resignation_reason" rows={2} defaultValue={record.type === "Resigned" ? record.reason : ""} className="input" />
              </div>
              <div>
                <label className="label">Upload resignation letter</label>
                <input type="file" name="resignation_letter" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" className="mt-1 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 file:px-3 file:py-1.5 file:text-sm" />
              </div>
            </div>
          )}
        </div>
        <div className={box(terminated)}>
          <label className="flex cursor-pointer items-center gap-3">
            <input type="checkbox" name="terminated" checked={terminated} onChange={(e) => { setTerminated(e.target.checked); if (e.target.checked) setResigned(false); }} className="h-4 w-4 accent-brand" />
            <span className="font-semibold">(b) Termination</span>
          </label>
          {terminated && (
            <div className="mt-3 space-y-3">
              <div>
                <label className="label">Termination date *</label>
                <input type="date" name="termination_date" defaultValue={record.type === "Terminated" ? record.date : ""} className="input" />
              </div>
              <div>
                <label className="label">Reason</label>
                <textarea name="termination_reason" rows={2} defaultValue={record.type === "Terminated" ? record.reason : ""} className="input" />
              </div>
              <div>
                <label className="label">Upload official termination notice</label>
                <input type="file" name="termination_notice" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" className="mt-1 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 file:px-3 file:py-1.5 file:text-sm" />
              </div>
            </div>
          )}
        </div>
      </div>
      {(resigned || terminated) && (
        <p className="mt-3 flex items-center gap-2 text-sm text-brand">
          <AlertTriangle className="h-4 w-4" /> Saving will change the status to “Exited ({resigned ? "Resigned" : "Terminated"})” and archive this record.
        </p>
      )}
    </ActionForm>
  );
}
