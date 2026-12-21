import "server-only";
import nodemailer from "nodemailer";

/**
 * Email goes out over SMTP so any provider works: Gmail / Google Workspace (app password),
 * Zoho, Microsoft 365, or Resend (host smtp.resend.com, user "resend", password = API key).
 */
export function mailConfig() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.EMAIL_FROM || user;
  if (!host || !from) return null;
  const port = Number(process.env.SMTP_PORT || 465);
  const auth = user && pass ? { user, pass } : undefined;
  return { host, port, secure: port === 465, auth, from, cc: process.env.HR_EMAIL || undefined };
}

export async function sendMail(opts: { to: string; subject: string; html: string; text: string; cc?: string }) {
  const cfg = mailConfig();
  if (!cfg) throw new Error("Email is not set up (SMTP settings missing)");
  const transport = nodemailer.createTransport({ host: cfg.host, port: cfg.port, secure: cfg.secure, auth: cfg.auth });
  await transport.sendMail({ from: cfg.from, to: opts.to, cc: opts.cc ?? cfg.cc, subject: opts.subject, html: opts.html, text: opts.text });
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function brandedEmail(heading: string, paragraphs: string[]) {
  const body = paragraphs.map((p) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.55;color:#2d2d2d">${esc(p)}</p>`).join("");
  const html = `<!doctype html><html><body style="margin:0;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:24px 0"><tr><td align="center">
  <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb">
    <tr><td style="background:#c41824;padding:18px 24px;color:#fff;font-weight:bold;font-size:18px;letter-spacing:.5px">DIASPORA DIGITAL MEDIA <span style="font-weight:normal;font-size:13px;opacity:.9">· HR Department</span></td></tr>
    <tr><td style="padding:26px 24px 10px"><h1 style="margin:0 0 16px;font-size:20px;color:#2d2d2d">${esc(heading)}</h1>${body}</td></tr>
    <tr><td style="padding:14px 24px 22px;font-size:12px;color:#6b7280;border-top:1px solid #f3f4f6">This is an automated message from the DDM HR Department portal. Please contact HR if any of these details are wrong.</td></tr>
  </table></td></tr></table></body></html>`;
  const text = `${heading}\n\n${paragraphs.join("\n\n")}\n\n— DDM HR Department`;
  return { html, text };
}
