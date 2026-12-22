import type { Metadata } from "next";
import { TransactionAudit } from "@/components/dashboard/admin/records";

export const metadata: Metadata = { title: "Transaction Audit" };

export default function Page() {
  return <TransactionAudit />;
}
