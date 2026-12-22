import type { Metadata } from "next";
import { SupportTickets } from "@/components/dashboard/admin/records";

export const metadata: Metadata = { title: "Support Tickets" };

export default function Page() {
  return <SupportTickets />;
}
