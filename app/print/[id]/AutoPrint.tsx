"use client";

import { useEffect } from "react";
import { Printer } from "lucide-react";

export function AutoPrint({ pdf }: { pdf: boolean }) {
  useEffect(() => {
    const t = setTimeout(() => window.print(), 600);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="no-print mb-6 flex items-center justify-between rounded-lg bg-brand-tint px-4 py-3 text-sm text-brand">
      <span>{pdf ? "In the print window, choose “Save as PDF” as the destination to export this dossier." : "The print dialog opens automatically."}</span>
      <button onClick={() => window.print()} className="btn-primary py-1.5 text-xs"><Printer className="h-4 w-4" /> {pdf ? "Export PDF" : "Print"}</button>
    </div>
  );
}
