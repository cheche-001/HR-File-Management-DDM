import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LoginForm } from "./LoginForm";
import { Brand } from "@/components/Brand";
import { Lock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getSession()) redirect("/");
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-100 via-white to-brand-tint p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Brand />
        </div>
        <div className="card p-7">
          <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-brand">
            <Lock className="h-3.5 w-3.5" /> Admin access only
          </div>
          <h1 className="text-xl font-semibold">HR Administrator Login</h1>
          <p className="mt-1 text-sm text-gray-500">
            Sign in to view and manage employee records, uploads and statuses.
          </p>
          <LoginForm />
        </div>
        <p className="mt-6 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} Diaspora Digital Media · HR Department. Authorised personnel only.
        </p>
      </div>
    </div>
  );
}
