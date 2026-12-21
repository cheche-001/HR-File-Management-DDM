type Base = { label: string; name: string; defaultValue?: string | number | null; required?: boolean; className?: string; hint?: string };

export function Field({ label, name, defaultValue, required, className, hint, type = "text", placeholder }: Base & { type?: string; placeholder?: string }) {
  return (
    <div className={className}>
      <label className="label" htmlFor={name}>{label}{required && <span className="text-brand"> *</span>}</label>
      <input id={name} name={name} type={type} defaultValue={defaultValue ?? ""} required={required} placeholder={placeholder} className="input" />
      {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
    </div>
  );
}

export function Select({ label, name, defaultValue, required, className, options }: Base & { options: string[] }) {
  return (
    <div className={className}>
      <label className="label" htmlFor={name}>{label}{required && <span className="text-brand"> *</span>}</label>
      <select id={name} name={name} defaultValue={defaultValue ?? ""} required={required} className="input">
        <option value="">Select…</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

export function TextArea({ label, name, defaultValue, required, className, rows = 3 }: Base & { rows?: number }) {
  return (
    <div className={className}>
      <label className="label" htmlFor={name}>{label}{required && <span className="text-brand"> *</span>}</label>
      <textarea id={name} name={name} defaultValue={defaultValue ?? ""} required={required} rows={rows} className="input" />
    </div>
  );
}

export function ReadItem({ label, value, className }: { label: string; value: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <div className="text-xs text-gray-500">{label}</div>
      <div className="mt-0.5 font-semibold text-ink">{value || "—"}</div>
    </div>
  );
}
