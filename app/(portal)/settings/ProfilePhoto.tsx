"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { FileUploader } from "@/components/FileUploader";

export function RemovePhotoButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      className="btn-ghost py-1.5 text-xs text-gray-500"
      onClick={async () => {
        setBusy(true);
        await fetch("/api/admin-photo", { method: "DELETE" });
        setBusy(false);
        router.refresh();
      }}
    >
      <Trash2 className="h-3.5 w-3.5" /> {busy ? "Removing…" : "Remove photo"}
    </button>
  );
}

export function ProfilePhotoUploader({ hasPhoto }: { hasPhoto: boolean }) {
  return (
    <FileUploader
      endpoint="/api/admin-photo"
      accept="image/jpeg,image/png,image/webp"
      label={hasPhoto ? "Change Profile Picture" : "Upload Profile Picture"}
      compact
    />
  );
}
