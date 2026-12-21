"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home, Users, Plus, GraduationCap, CircleDollarSign, CalendarDays, TrendingUp, LogOut, Settings, Lock,
} from "lucide-react";

const items = [
  { href: "/", label: "Dashboard Overview", icon: Home },
  { href: "/employees", label: "Employee Directory", icon: Users },
  { href: "/employees/new", label: "Add New Employee", icon: Plus, adminOnly: true },
  { href: "/qualifications", label: "Qualifications & Training", icon: GraduationCap },
  { href: "/payroll", label: "Payroll & Benefits", icon: CircleDollarSign },
  { href: "/leave", label: "Leave Management", icon: CalendarDays },
  { href: "/performance", label: "Performance Reviews", icon: TrendingUp },
  { href: "/exits", label: "Exit Records", sub: "(Resignation & Termination)", icon: LogOut },
  { href: "/settings", label: "Admin Settings", icon: Settings },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const isActive = (href: string) => {
    if (href === "/") return path === "/";
    if (href === "/employees") return path === "/employees" || (/^\/employees\/\d+/.test(path));
    return path.startsWith(href);
  };
  return (
    <nav className="flex flex-col gap-1.5 p-3">
      {items.map(({ href, label, icon: Icon, adminOnly, sub }) => {
        const active = isActive(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={`group flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-[15px] transition ${
              active
                ? "bg-brand text-white shadow-md shadow-black/20"
                : adminOnly
                  ? "bg-side-hover text-gray-100 hover:bg-white/10"
                  : "text-gray-200 hover:bg-side-hover"
            }`}
          >
            {adminOnly ? (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white">
                <Icon className="h-3.5 w-3.5" strokeWidth={3} />
              </span>
            ) : (
              <Icon className="h-5 w-5 shrink-0 opacity-90" />
            )}
            <span className="leading-tight">
              {label}
              {adminOnly && (
                <span className="mt-0.5 flex items-center gap-1 text-xs text-gray-300">
                  <Lock className="h-3 w-3" /> Admin Only
                </span>
              )}
              {sub && <span className={`block text-xs ${active ? "text-white/80" : "text-gray-400"}`}>{sub}</span>}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
