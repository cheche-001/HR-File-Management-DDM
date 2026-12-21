import { getSession } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await getSession())) return new Response("Admin login required", { status: 401 });
  const { id } = await ctx.params;
  const rows = (await sql`SELECT photo_data, photo_mime FROM admins WHERE id = ${Number(id)} AND photo_data IS NOT NULL`) as {
    photo_data: Buffer | string; photo_mime: string;
  }[];
  const row = rows[0];
  if (!row) return new Response("Not found", { status: 404 });
  const bytes = typeof row.photo_data === "string" ? Buffer.from(row.photo_data.replace(/^\\x/, ""), "hex") : row.photo_data;
  return new Response(Buffer.from(bytes), {
    headers: { "Content-Type": row.photo_mime, "Cache-Control": "private, max-age=86400", "X-Content-Type-Options": "nosniff" },
  });
}
