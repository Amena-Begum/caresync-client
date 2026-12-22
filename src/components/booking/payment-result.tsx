"use client";

import { Check, Download, Loader2, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { api, errorMessage } from "@/lib/api";
import { dayLabel, money, timeLabel } from "@/lib/format";
import { downloadReceipt } from "@/lib/pdf";
import type { Appointment, Payment } from "@/lib/types";
import { cn } from "@/lib/utils";

const COPY = {
  success: { title: "Your appointment is confirmed", text: "The payment is verified and this time is yours. The visit is now in your dashboard." },
  fail: { title: "The payment did not go through", text: "You have not been booked yet. Your time stays on hold for a short while, so you can try again." },
  cancel: { title: "You left the payment page", text: "Nothing was charged. Your time stays on hold for a short while if you want to finish." },
  "slot-taken": { title: "This time was taken before your payment arrived", text: "Your payment reached us after the hold ended. It is marked for a full refund, and our support team will contact you." },
  "not-verified": { title: "We could not verify this payment", text: "The gateway did not confirm it, so nothing was booked. If money left your account, open a support ticket with the transaction ID." },
};

/** Shows what the server recorded. The page name alone never decides whether a visit is paid. */
export function PaymentResult({ kind, transactionId, reason }: { kind: "success" | "fail" | "cancel"; transactionId: string; reason?: string }) {
  const { data, loading, error } = useApi<{ data: { payment: Payment; appointment: Appointment | null } }>(transactionId ? `/api/payments/by-transaction/${encodeURIComponent(transactionId)}` : null);
  const [busy, setBusy] = useState(false);
  const payment = data?.data.payment;
  const visit = data?.data.appointment;
  const paid = payment?.outcome === "paid" && visit?.status !== "cancelled";
  const refund = payment?.outcome === "refund-due";

  if (loading) return <Skeleton className="h-[30rem] w-full rounded-xl" />;
  if (!transactionId || error || !payment) {
    return (
      <div className="chart-paper rounded-xl border p-10 text-center">
        <h1 className="text-3xl font-bold">We could not find this payment</h1>
        <p className="mx-auto mt-3 max-w-[44ch] text-muted-foreground">{error ?? "The link is incomplete."} Your payment history always shows the latest status.</p>
        <Link href="/dashboard/patient/payments" className={cn(buttonVariants(), "mt-6")}>
          Open payment history
        </Link>
      </div>
    );
  }

  const copy = paid ? COPY.success : refund ? COPY["slot-taken"] : kind === "success" || reason === "not-verified" ? COPY["not-verified"] : COPY[kind];
  async function retry() {
    setBusy(true);
    try {
      const res = await api<{ url: string }>(`/api/payments/retry/${visit!._id}`, { method: "POST" });
      window.location.assign(res.url);
    } catch (err) {
      setBusy(false);
      toast.error(errorMessage(err));
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="chart-paper px-6 pt-8 sm:px-10">
        <span className={cn("flex size-12 items-center justify-center rounded-full", paid ? "bg-good text-background" : "bg-destructive text-background")}>{paid ? <Check className="size-6" strokeWidth={3} /> : <X className="size-6" strokeWidth={3} />}</span>
        <h1 className="mt-5 text-4xl font-bold">{copy.title}</h1>
        <p className="mt-3 max-w-[52ch] pb-8 text-muted-foreground">{copy.text}</p>
      </div>
      <div className="perforation mx-6 sm:mx-10" />
      <dl className="grid gap-x-8 px-6 py-4 sm:grid-cols-2 sm:px-10">
        {[
          ["Specialist", payment.doctorName],
          ["Schedule", visit ? `${dayLabel(visit.date)}, ${timeLabel(visit.startTime)}, ${visit.mode}` : "Not available"],
          ["Amount", money(payment.amount)],
          ["Payment status", payment.status],
          ["Appointment", payment.appointmentRef],
          ["Transaction ID", payment.transactionId],
        ].map(([k, v]) => (
          <div key={k} className="border-b py-3.5">
            <dt className="text-sm text-muted-foreground">{k}</dt>
            <dd className="font-semibold break-all">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-3 px-6 pt-3 pb-8 sm:px-10">
        {paid && (
          <Button size="lg" onClick={() => downloadReceipt(payment, visit ?? {}).catch(() => toast.error("The receipt could not be created."))}>
            <Download /> Download PDF receipt
          </Button>
        )}
        {!paid && !refund && visit?.status === "pending" && (
          <Button size="lg" onClick={retry} disabled={busy}>
            {busy && <Loader2 className="animate-spin" />} Try the payment again
          </Button>
        )}
        <Link href="/dashboard/patient" className={buttonVariants({ variant: "outline", size: "lg" })}>
          Go to my appointments
        </Link>
        {!paid && (
          <Link href="/contact" className={buttonVariants({ variant: "ghost", size: "lg" })}>
            Contact support
          </Link>
        )}
      </div>
    </div>
  );
}
