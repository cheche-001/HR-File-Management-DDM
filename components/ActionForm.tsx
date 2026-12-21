"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { CheckCircle2, AlertCircle, Save } from "lucide-react";
import type { ActionState } from "@/lib/actions";

type Props = {
  action: (state: ActionState, form: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  submitLabel?: string;
  className?: string;
  resetOnSuccess?: boolean;
  submitClassName?: string;
  hideSubmit?: boolean;
  id?: string;
};

export function Toast({ state }: { state: ActionState }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!state) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 3500);
    return () => clearTimeout(t);
  }, [state]);
  if (!state || !visible) return null;
  return (
    <div
      role="status"
      className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl ${
        state.ok ? "bg-emerald-600" : "bg-brand"
      }`}
    >
      {state.ok ? <CheckCircle2 className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
      {state.message}
    </div>
  );
}

export function ActionForm({ action, children, submitLabel = "Save Changes", className, resetOnSuccess, submitClassName, hideSubmit, id }: Props) {
  const [state, formAction, pending] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);
  return (
    <form
      id={id}
      ref={ref}
      className={className}
      onSubmit={(e) => {
        // Submit manually so React does not clear the fields (keeps input when validation fails).
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => formAction(fd));
      }}
    >
      {children}
      {!hideSubmit && (
        <div className="mt-4 flex justify-end">
          <button className={submitClassName ?? "btn-primary"} disabled={pending}>
            <Save className="h-4 w-4" /> {pending ? "Saving…" : submitLabel}
          </button>
        </div>
      )}
      <Toast state={state} />
    </form>
  );
}
