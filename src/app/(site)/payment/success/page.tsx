import type { Metadata } from "next";
import { PaymentResult } from "@/components/booking/payment-result";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Payment received", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ tran?: string; reason?: string }> }) {
  const { tran = "", reason } = await searchParams;
  await requireUser(`/payment/success?tran=${encodeURIComponent(tran)}`);
  return (
    <div className="wrap max-w-3xl py-14">
      <PaymentResult kind="success" transactionId={tran} reason={reason} />
    </div>
  );
}
