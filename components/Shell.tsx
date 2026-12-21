"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Sidebar } from "./Sidebar";

export function Shell({ topbar, children }: { topbar: React.ReactNode; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen">
      <header className="no-print sticky top-0 z-30 flex h-[72px] items-center gap-3 border-b border-gray-200 bg-white px-3 sm:px-5">
        <button className="btn-ghost p-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>
        {topbar}
      </header>
      <div className="flex">
        <div className="no-print hidden w-64 shrink-0 bg-side lg:block">
          <aside className="sticky top-[72px] h-[calc(100vh-72px)] overflow-y-auto">
            <Sidebar />
          </aside>
        </div>
        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
            <aside className="absolute inset-y-0 left-0 w-72 overflow-y-auto bg-side">
              <div className="flex justify-end p-2">
                <button className="rounded-lg p-2 text-gray-300 hover:bg-side-hover" onClick={() => setOpen(false)} aria-label="Close menu">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <Sidebar onNavigate={() => setOpen(false)} />
            </aside>
          </div>
        )}
        <main className="min-w-0 flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
