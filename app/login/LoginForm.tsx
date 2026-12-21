"use client";

import { startTransition, useActionState } from "react";
import { login } from "@/lib/actions";
import { LogIn } from "lucide-react";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form
      className="mt-6 space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      <div>
        <label className="label" htmlFor="email">Email address</label>
        <input id="email" name="email" type="email" required autoComplete="username" className="input" placeholder="admin@diasporadigitalmedia.com" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="input" />
      </div>
      {state && !state.ok && <p className="rounded-lg bg-brand-tint px-3 py-2 text-sm text-brand">{state.message}</p>}
      <button className="btn-primary w-full py-2.5" disabled={pending}>
        <LogIn className="h-4 w-4" /> {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
