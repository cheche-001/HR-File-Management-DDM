"use client";

import { useState, useTransition } from "react";
import { Mail, RefreshCw } from "lucide-react";
import { runLeaveJobsNow, sendTestEmail, type ActionState } from "@/lib/actions";
import { Toast } from "./ActionForm";

export function RunLeaveJobs({ emailOn }: { emailOn: boolean }) {
  const [state, setState] = useState<ActionState>(null);
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" disabled={pending} className="btn-outline py-1.5 text-xs" onClick={() => start(async () => setState(await runLeaveJobsNow()))}>
        <RefreshCw className={`h-3.5 w-3.5 ${pending ? "animate-spin" : ""}`} /> Run reminders now
      </button>
      {emailOn && (
        <button type="button" disabled={pending} className="btn-outline py-1.5 text-xs" onClick={() => start(async () => setState(await sendTestEmail()))}>
          <Mail className="h-3.5 w-3.5" /> Send me a test email
        </button>
      )}
      <Toast state={state} />
    </div>
  );
}
