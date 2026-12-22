import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/shell";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s | CareSync" }, robots: { index: false } };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, role } = await requireUser("/dashboard");
  return <DashboardShell user={{ name: user.name, email: user.email, image: user.image, role }}>{children}</DashboardShell>;
}
