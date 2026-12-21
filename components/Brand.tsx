/* eslint-disable @next/next/no-img-element */
export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <img src="/ddm-badge.png" alt="DDM" className={compact ? "h-9 w-auto" : "h-11 w-auto"} />
      <div className={`border-l-2 border-gray-400 pl-3 leading-tight ${compact ? "hidden sm:block" : ""}`}>
        <div className="text-[15px] font-bold tracking-wide text-ink-soft sm:text-lg">DIASPORA DIGITAL MEDIA</div>
        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-gray-500 sm:text-[11px]">
          HR DEPARTMENT PORTAL
          <span className="rounded bg-brand px-1.5 py-px text-[9px] font-bold uppercase tracking-wide text-white">Admin Portal</span>
        </div>
      </div>
    </div>
  );
}
