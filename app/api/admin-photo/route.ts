import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { sql } from "@/lib/db";

const MAX = 2 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Upload the signed-in admin's own profile picture. */
export async function POST(req: Request) {
  const admin = await getSession();
  if (!admin) return NextResponse.json({ error: "Admin login required" }, { status: 401 });
  const file = (await req.formData()).get("file");
  if (!file || typeof file === "string") return NextResponse.json({ error: "No file" }, { status: 400 });
  if (!TYPES.includes(file.type)) return NextResponse.json({ error: "Profile picture must be a JPEG, PNG or WebP image" }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ error: "Profile picture must be under 2 MB" }, { status: 400 });
  const hex = "\\x" + Buffer.from(await file.arrayBuffer()).toString("hex");
  await sql`UPDATE admins SET photo_data = ${hex}::bytea, photo_mime = ${file.type}, photo_updated_at = now() WHERE id = ${admin.id}`;
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const admin = await getSession();
  if (!admin) return NextResponse.json({ error: "Admin login required" }, { status: 401 });
  await sql`UPDATE admins SET photo_data = NULL, photo_mime = NULL, photo_updated_at = NULL WHERE id = ${admin.id}`;
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
