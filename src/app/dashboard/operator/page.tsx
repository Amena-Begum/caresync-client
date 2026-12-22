import type { Metadata } from "next";
import { OperatorAnalytics } from "@/components/dashboard/operator/analytics";

export const metadata: Metadata = { title: "Analytics & Earnings" };

export default function Page() {
  return <OperatorAnalytics />;
}
