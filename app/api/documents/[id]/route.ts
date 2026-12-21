import { getSession } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await getSession();
  if (!admin) return new Response("Admin login required", { status: 401 });
  const { id } = await ctx.params;
  const rows = (await sql`SELECT file_name, mime_type, data FROM documents WHERE id = ${Number(id)}`) as {
    file_name: string; mime_type: string; data: Buffer | Uint8Array | string;
  }[];
  const doc = rows[0];
  if (!doc) return new Response("Not found", { status: 404 });
  let bytes: Uint8Array;
  if (typeof doc.data === "string") {
    // bytea may arrive as a \x-prefixed hex string
    bytes = Buffer.from(doc.data.replace(/^\\x/, ""), "hex");
  } else {
    bytes = doc.data;
  }
  const download = new URL(req.url).searchParams.has("download");
  const safeName = doc.file_name.replace(/["\r\n]/g, "");
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": doc.mime_type,
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${safeName}"`,
      "Cache-Control": "private, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
