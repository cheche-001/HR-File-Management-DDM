/* eslint-disable @next/next/no-img-element */
import { initials } from "@/lib/format";

export function Avatar({ name, photoId, src, size = 40 }: { name: string; photoId?: number | null; src?: string | null; size?: number }) {
  const style = { width: size, height: size, fontSize: Math.max(11, size / 2.8) };
  const url = src ?? (photoId ? `/api/documents/${photoId}` : null);
  if (url) {
    return <img src={url} alt={name} style={style} className="shrink-0 rounded-full object-cover ring-2 ring-white shadow" />;
  }
  return (
    <div style={style} className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-gray-600 to-gray-800 font-semibold text-white ring-2 ring-white shadow">
      {initials(name)}
    </div>
  );
}
