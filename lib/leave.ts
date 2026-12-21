/** Leave date helpers. All "today" logic uses Lagos time so it matches the office calendar. */

export const TZ = "Africa/Lagos";

/** Today's date in Lagos as YYYY-MM-DD. */
export function todayISO(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Normalise a DB date (Date object or string) to YYYY-MM-DD without timezone drift. */
export function iso(d: string | Date) {
  if (typeof d === "string") return d.slice(0, 10);
  // pg returns DATE columns as local-midnight Date objects
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, "0"), day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function toUTC(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

export function addDays(s: string, n: number) {
  return new Date(toUTC(s) + n * 86400000).toISOString().slice(0, 10);
}

/** Calendar days from a to b inclusive. */
export function daysBetweenInclusive(a: string, b: string) {
  return Math.round((toUTC(b) - toUTC(a)) / 86400000) + 1;
}

/** First weekday (Mon–Fri) after the last day of leave. */
export function resumeDate(end: string) {
  let d = addDays(end, 1);
  for (let i = 0; i < 3; i++) {
    const wd = new Date(toUTC(d)).getUTCDay();
    if (wd !== 0 && wd !== 6) break;
    d = addDays(d, 1);
  }
  return d;
}

export type LeavePhase = "Upcoming" | "On leave" | "Completed" | "Pending" | "Rejected";

export function leaveInfo(l: { start_date: string | Date; end_date: string | Date; status: string }, today = todayISO()) {
  const start = iso(l.start_date), end = iso(l.end_date);
  const total = daysBetweenInclusive(start, end);
  const back = resumeDate(end);
  let phase: LeavePhase;
  let daysLeft: number;
  if (l.status === "Pending" || l.status === "Rejected") {
    phase = l.status;
    daysLeft = l.status === "Pending" ? total : 0;
  } else if (today < start) {
    phase = "Upcoming";
    daysLeft = total;
  } else if (today <= end) {
    phase = "On leave";
    daysLeft = daysBetweenInclusive(today, end);
  } else {
    phase = "Completed";
    daysLeft = 0;
  }
  const daysUsed = phase === "On leave" ? total - daysLeft : phase === "Completed" ? total : 0;
  return { start, end, total, back, phase, daysLeft, daysUsed };
}

export function fmtISO(s: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", year: "numeric" }) {
  return new Date(toUTC(s)).toLocaleDateString("en-GB", { ...opts, timeZone: "UTC" });
}
