import "server-only";
import { sql } from "./db";
import { ALLOWED_MIME, DOC_CATEGORIES, MAX_UPLOAD_BYTES } from "./types";

export class UploadError extends Error {}

export async function storeFile(employeeId: number, category: string, file: File, uploadedBy: string) {
  if (!DOC_CATEGORIES[category]) throw new UploadError("Unknown document category");
  if (file.size === 0) throw new UploadError("The file is empty");
  if (file.size > MAX_UPLOAD_BYTES) throw new UploadError("File is larger than 4 MB");
  const mime = file.type || "application/octet-stream";
  if (!ALLOWED_MIME.includes(mime)) throw new UploadError("Only PDF, Word, JPEG, PNG or WebP files are allowed");
  if (category === "photo" && !mime.startsWith("image/")) throw new UploadError("Passport photo must be an image");
  const buf = Buffer.from(await file.arrayBuffer());
  const hex = "\\x" + buf.toString("hex");
  const rows = (await sql`
    INSERT INTO documents (employee_id, category, file_name, mime_type, size_bytes, data, uploaded_by)
    VALUES (${employeeId}, ${category}, ${file.name.slice(0, 200)}, ${mime}, ${file.size}, ${hex}::bytea, ${uploadedBy})
    RETURNING id`) as { id: number }[];
  return rows[0].id;
}

/** Store the optional file field `name` from a form; returns the new document id or null. */
export async function storeOptionalFile(form: FormData, name: string, employeeId: number, category: string, by: string) {
  const f = form.get(name);
  if (f && typeof f !== "string" && f.size > 0) return storeFile(employeeId, category, f, by);
  return null;
}
