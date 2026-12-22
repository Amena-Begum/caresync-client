import type { Metadata } from "next";
import { PaymentHistory } from "@/components/dashboard/patient/payments";

export const metadata: Metadata = { title: "Payment History" };

export default function Page() {
  return <PaymentHistory />;
}
