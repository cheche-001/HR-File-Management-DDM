"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, RefreshCw } from "lucide-react";
import { MAX_UPLOAD_BYTES } from "@/lib/types";

type Props = {
  employeeId?: number;
  category?: string;
  endpoint?: string;
  accept?: string;
  label?: string;
  replace?: boolean;
  compact?: boolean;
};

export function FileUploader({ employeeId, category = "other", endpoint = "/api/documents", accept = ".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp", label, replace, compact }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  function upload(file: File) {
    setError(null);
    setDone(null);
    if (file.size > MAX_UPLOAD_BYTES) {
      setError(`"${file.name}" is ${(file.size / 1048576).toFixed(1)} MB. The limit is 4 MB.`);
      return;
    }
    const fd = new FormData();
    if (employeeId) fd.append("employeeId", String(employeeId));
    fd.append("category", category);
    fd.append("file", file);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint);
    xhr.upload.onprogress = (e) => e.lengthComputable && setProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      setProgress(null);
      if (xhr.status >= 200 && xhr.status < 300) {
        setDone(file.name);
        router.refresh();
      } else {
        try {
          setError(JSON.parse(xhr.responseText).error ?? "Upload failed");
        } catch {
          setError(xhr.status === 413 ? "File too large" : "Upload failed");
        }
      }
    };
    xhr.onerror = () => {
      setProgress(null);
      setError("Network error during upload");
    };
    setProgress(0);
    xhr.send(fd);
  }

  const Icon = replace ? RefreshCw : Upload;
  const text = label ?? (replace ? "Replace Document" : "Upload");

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        const f = e.dataTransfer.files?.[0];
        if (f) upload(f);
      }}
      className={compact ? "" : `rounded-lg border border-dashed p-3 transition ${drag ? "border-brand bg-brand-tint" : "border-gray-300"}`}
    >
      <input ref={input} type="file" accept={accept} hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ""; }} />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn-outline py-1.5 text-xs" disabled={progress !== null} onClick={() => input.current?.click()}>
          <Icon className="h-3.5 w-3.5" /> {text}
        </button>
        {!compact && <span className="text-xs text-gray-400">or drag & drop · max 4 MB</span>}
      </div>
      {progress !== null && (
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
          <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}
      {error && <p className="mt-1.5 text-xs text-brand">{error}</p>}
      {done && <p className="mt-1.5 text-xs text-emerald-700">Uploaded {done}</p>}
    </div>
  );
}
