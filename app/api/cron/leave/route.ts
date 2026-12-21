import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { runLeaveJobs } from "@/lib/leave-jobs";

export const dynamic = "force-dynamic";

/** Called daily by Vercel Cron (see vercel.json), or by an admin from the Leave Management page. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const fromCron = !!secret && req.headers.get("authorization") === `Bearer ${secret}`;
  if (!fromCron && !(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const result = await runLeaveJobs();
  revalidatePath("/", "layout");
  return NextResponse.json(result);
}
