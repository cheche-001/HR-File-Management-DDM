import { Users, CheckCircle2, CalendarDays, LogOut } from "lucide-react";

function Spark({ values, color }: { values: number[]; color: string }) {
  if (values.length < 2) return null;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const w = 64, h = 32;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, h - 4 - ((v - min) / (max - min || 1)) * (h - 8)]);
  const line = pts.map((p) => p.join(",")).join(" ");
  const id = `g${color.replace("#", "")}`;
  const last = pts[pts.length - 1];
  return (
    <svg className="hidden shrink-0 sm:block" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${h} ${line} ${w},${h}`} fill={`url(#${id})`} />
      <polyline points={line} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r="3" fill={color} />
    </svg>
  );
}

export function Kpis({ stats }: { stats: { total: number; active: number; on_leave: number; exited: number; trend: { total: number; active: number }[] } }) {
  const cards = [
    { label: "Total Employees", value: stats.total, icon: Users, bg: "bg-brand", spark: stats.trend.map((t) => t.total), color: "#c41824" },
    { label: "Active Staff", value: stats.active, icon: CheckCircle2, bg: "bg-emerald-600", spark: stats.trend.map((t) => t.active), color: "#059669" },
    { label: "On Leave", value: stats.on_leave, icon: CalendarDays, bg: "bg-amber-500" },
    { label: "Exited (Resigned/Terminated)", value: stats.exited, icon: LogOut, bg: "bg-gray-700" },
  ];
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, value, icon: Icon, bg, spark, color }) => (
        <div key={label} className="card flex items-center gap-4 p-4">
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${bg} text-white`}>
            <Icon className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm leading-tight text-gray-500">{label}</div>
            <div className="text-2xl font-bold text-ink">{value}</div>
          </div>
          {spark && color && <Spark values={spark} color={color} />}
        </div>
      ))}
    </div>
  );
}
