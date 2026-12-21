import { AdminTag } from "./AdminTag";

export function PageHeader({ title, subtitle, children, tag = true }: { title: string; subtitle?: string; children?: React.ReactNode; tag?: boolean }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {children}
        {tag && <AdminTag />}
      </div>
    </div>
  );
}
