import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import { storeFile, UploadError } from "@/lib/files";
import { DOC_CATEGORIES } from "@/lib/types";
import { revalidatePath } from "next/cache";

export async function POST(req: Request) {
  const admin = await getSession();
  if (!admin) return NextResponse.json({ error: "Admin login required" }, { status: 401 });
  const form = await req.formData();
  const employeeId = Number(form.get("employeeId"));
  const category = String(form.get("category") ?? "other");
  const file = form.get("file");
  if (!employeeId || !file || typeof file === "string") {
    return NextResponse.json({ error: "Missing employee or file" }, { status: 400 });
  }
  const exists = (await sql`SELECT 1 FROM employees WHERE id = ${employeeId}`) as unknown[];
  if (!exists.length) return NextResponse.json({ error: "Employee not found" }, { status: 404 });
  try {
    const id = await storeFile(employeeId, category, file, admin.name);
    if (category === "photo") {
      await sql`UPDATE employees SET photo_doc_id = ${id}, updated_at = now() WHERE id = ${employeeId}`;
    }
    await sql`INSERT INTO activity_log (employee_id, actor, action)
      VALUES (${employeeId}, ${admin.name}, ${`Uploaded ${DOC_CATEGORIES[category]}: ${file.name}`})`;
    revalidatePath(`/employees/${employeeId}`);
    return NextResponse.json({ id });
  } catch (e) {
    if (e instanceof UploadError) return NextResponse.json({ error: e.message }, { status: 400 });
    console.error(e);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
