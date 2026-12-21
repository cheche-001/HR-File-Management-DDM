import { Lock } from "lucide-react";

export function AdminTag({ text = "ADMIN ACCESS ONLY • FULL UPLOAD & EDIT ENABLED" }: { text?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-brand/30 bg-brand-tint px-2.5 py-1 text-[11px] font-semibold tracking-wide text-brand">
      <Lock className="h-3.5 w-3.5" /> {text}
    </span>
  );
}
