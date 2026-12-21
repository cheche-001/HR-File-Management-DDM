"use client";

import { useState } from "react";
import { CalendarCheck } from "lucide-react";
import { daysBetweenInclusive, fmtISO, resumeDate, todayISO } from "@/lib/leave";
import { LEAVE_TYPES } from "@/lib/types";

type Emp = { id: number; full_name: string; staff_id: string; email: string | null; leave_balance: number };

/** Inputs for recording leave, with a live summary of length and return date. */
export function LeaveFields({ employees }: { employees?: Emp[] }) {
  const [emp, setEmp] = useState("");
  const [start, setStart] = useState(todayISO());
  const [end, setEnd] = useState("");
  const valid = start && end && end >= start;
  const chosen = employees?.find((e) => String(e.id) === emp);
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {employees && (
        <div className="sm:col-span-2">
          <label className="label" htmlFor="employee_id">Staff member <span className="text-brand">*</span></label>
          <select id="employee_id" name="employee_id" required value={emp} onChange={(e) => setEmp(e.target.value)} className="input">
            <option value="">Select staff…</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>{e.full_name} ({e.staff_id})</option>
            ))}
          </select>
          {chosen && (
            <p className={`mt-1 text-xs ${chosen.email ? "text-gray-500" : "text-amber-700"}`}>
              {chosen.email ? `Reminders go to ${chosen.email}` : "No email on file, so this person won't get reminder emails. Add one on their profile."}
              {" · "}{chosen.leave_balance} annual leave days left
            </p>
          )}
        </div>
      )}
      <div>
        <label className="label" htmlFor="leave_type">Leave type <span className="text-brand">*</span></label>
        <select id="leave_type" name="leave_type" required defaultValue="Annual" className="input">
          {LEAVE_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="status">Approval</label>
        <select id="status" name="status" defaultValue="Approved" className="input">
          {["Approved", "Pending", "Rejected"].map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="start_date">First day of leave <span className="text-brand">*</span></label>
        <input id="start_date" name="start_date" type="date" required value={start} onChange={(e) => setStart(e.target.value)} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="end_date">Last day of leave <span className="text-brand">*</span></label>
        <input id="end_date" name="end_date" type="date" required min={start} value={end} onChange={(e) => setEnd(e.target.value)} className="input" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="notes">Notes</label>
        <input id="notes" name="notes" className="input" placeholder="Optional" />
      </div>
      {valid && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 sm:col-span-2">
          <CalendarCheck className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            <b>{daysBetweenInclusive(start, end)} days</b> of leave, {fmtISO(start)} to {fmtISO(end)}. Expected back at the office on <b>{fmtISO(resumeDate(end))}</b>.
          </span>
        </div>
      )}
    </div>
  );
}
