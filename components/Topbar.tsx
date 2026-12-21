import Link from "next/link";
import { Bell, CalendarDays, ChevronDown, LogOut, Search, Settings } from "lucide-react";
import { Brand } from "./Brand";
import { Avatar } from "./Avatar";
import { logout } from "@/lib/actions";
import { getAdminProfile, recentActivity } from "@/lib/data";
import { fmtDate } from "@/lib/format";
import type { AdminSession } from "@/lib/auth";

export async function Topbar({ admin }: { admin: AdminSession }) {
  const [activity, profile] = await Promise.all([recentActivity(6), getAdminProfile(admin.id)]);
  const name = profile?.name ?? admin.name;
  const title = profile?.title ?? admin.title;
  const today = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "Africa/Lagos" });
  return (
    <div className="flex min-w-0 flex-1 items-center gap-4">
      <Link href="/" className="shrink-0">
        <Brand compact />
      </Link>
      <form action="/employees" className="relative ml-4 hidden max-w-md flex-1 md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          name="q"
          placeholder="Search by Employee Name, Staff ID, or ID Code..."
          className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
      </form>
      <div className="ml-auto flex items-center gap-2 sm:gap-4">
        <details className="relative">
          <summary className="relative flex cursor-pointer list-none items-center rounded-full p-2 hover:bg-gray-100" aria-label="Notifications">
            <Bell className="h-5 w-5 text-gray-600" />
            {activity.length > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand" />}
          </summary>
          <div className="absolute right-0 z-40 mt-2 w-80 rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
            <div className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500">Recent activity</div>
            {activity.length === 0 && <p className="px-2 py-3 text-sm text-gray-500">Nothing yet.</p>}
            {activity.map((a) => (
              <Link key={a.id} href={a.employee_id ? `/employees/${a.employee_id}` : "/"} className="block rounded-lg px-2 py-2 hover:bg-gray-50">
                <div className="text-sm text-ink">{a.action}</div>
                <div className="text-xs text-gray-500">
                  {a.full_name ?? "—"} · {a.actor} · {fmtDate(a.created_at)}
                </div>
              </Link>
            ))}
          </div>
        </details>
        <div className="hidden items-center gap-2 text-sm text-ink sm:flex">
          <CalendarDays className="h-5 w-5 text-gray-600" /> {today}
        </div>
        <details className="relative">
          <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-gray-100">
            <Avatar name={name} src={profile?.photo_url} size={36} />
            <span className="hidden text-sm font-medium lg:inline">
              {name} - {title}
            </span>
            <ChevronDown className="h-4 w-4 text-gray-500" />
          </summary>
          <div className="absolute right-0 z-40 mt-2 w-56 rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl">
            <div className="px-3 py-2 text-xs text-gray-500">{admin.email}</div>
            <Link href="/settings" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-gray-50">
              <Settings className="h-4 w-4" /> My Profile & Settings
            </Link>
            <form action={logout}>
              <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-brand hover:bg-brand-tint">
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </form>
          </div>
        </details>
      </div>
    </div>
  );
}
