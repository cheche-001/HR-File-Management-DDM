import { Download, Eye, FileText, FileImage } from "lucide-react";
import type { DocMeta } from "@/lib/types";
import { DOC_CATEGORIES } from "@/lib/types";
import { fmtBytes, fmtDate } from "@/lib/format";
import { FileUploader } from "./FileUploader";
import { DeleteButton } from "./DeleteButton";

export function DocIcon({ mime, className = "h-8 w-8" }: { mime: string; className?: string }) {
  return mime.startsWith("image/") ? <FileImage className={`${className} text-emerald-600`} /> : <FileText className={`${className} text-brand`} />;
}

export function DocRow({ doc, employeeId }: { doc: DocMeta; employeeId: number }) {
  const ext = doc.file_name.split(".").pop()?.toUpperCase() ?? "";
  return (
    <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
      <DocIcon mime={doc.mime_type} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium text-ink" title={doc.file_name}>{doc.file_name}</div>
        <div className="text-xs text-gray-500">
          <span className="mr-1 rounded bg-white px-1.5 py-px font-semibold ring-1 ring-gray-200">{ext}</span>
          {fmtBytes(doc.size_bytes)} · Uploaded {fmtDate(doc.uploaded_at)}
        </div>
      </div>
      <a href={`/api/documents/${doc.id}`} target="_blank" rel="noopener" className="rounded-md p-1.5 text-gray-500 hover:bg-white hover:text-ink" title="Preview">
        <Eye className="h-4 w-4" />
      </a>
      <a href={`/api/documents/${doc.id}?download=1`} className="rounded-md p-1.5 text-gray-500 hover:bg-white hover:text-ink" title="Download">
        <Download className="h-4 w-4" />
      </a>
      <DeleteButton table="documents" id={doc.id} employeeId={employeeId} />
    </div>
  );
}

/** A document slot for one category: shows the latest file, older versions, and an upload / replace control. */
export function DocSlot({ title, category, docs, employeeId, accept, multiple }: {
  title?: string; category: string; docs: DocMeta[]; employeeId: number; accept?: string; multiple?: boolean;
}) {
  const mine = docs.filter((d) => d.category === category);
  const [latest, ...older] = mine;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <div className="text-sm font-semibold text-ink">{title ?? DOC_CATEGORIES[category]}</div>
        {latest ? <span className="text-xs font-medium text-emerald-700">Uploaded</span> : <span className="text-xs text-gray-400">Not uploaded</span>}
      </div>
      <div className="space-y-2">
        {(multiple ? mine : latest ? [latest] : []).map((d) => <DocRow key={d.id} doc={d} employeeId={employeeId} />)}
        {!multiple && older.length > 0 && (
          <details className="text-xs text-gray-500">
            <summary className="cursor-pointer">Previous versions ({older.length})</summary>
            <div className="mt-2 space-y-2">{older.map((d) => <DocRow key={d.id} doc={d} employeeId={employeeId} />)}</div>
          </details>
        )}
        <FileUploader employeeId={employeeId} category={category} accept={accept} replace={!multiple && !!latest} label={multiple ? "Upload" : undefined} />
      </div>
    </div>
  );
}
