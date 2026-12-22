import { redirect } from "next/navigation";
import { dashboardHome, requireUser } from "@/lib/session";

/** Sends everyone to the dashboard of their own role (also where Google login lands). */
export default async function DashboardIndex() {
  const { role } = await requireUser("/dashboard");
  redirect(dashboardHome(role));
}
