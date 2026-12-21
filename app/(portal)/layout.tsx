import { requireAdmin } from "@/lib/auth";
import { Shell } from "@/components/Shell";
import { Topbar } from "@/components/Topbar";

export const dynamic = "force-dynamic";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return <Shell topbar={<Topbar admin={admin} />}>{children}</Shell>;
}
