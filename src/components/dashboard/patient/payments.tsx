"use client";

import { Download } from "lucide-react";
import { toast } from "sonner";
import { DataTable, LoadError, PageTitle, PaidTag, TableSkeleton, Tag } from "@/components/dashboard/ui";
import { EmptyState } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/use-api";
import { dayLabel, money, stamp } from "@/lib/format";
import { downloadReceipt } from "@/lib/pdf";
import type { Appointment, Payment } from "@/lib/types";

export const OUTCOME: Partial<Record<Payment["outcome"], string>> = { initiated: "Not finished", failed: "Failed", cancelled: "Cancelled", "refund-due": "Refund due" };

export function PaymentHistory() {
  const { data, loading, error, reload } = useApi<{ data: Payment[] }>("/api/payments/mine");
  const visit = (p: Payment) => (p.appointmentId && typeof p.appointmentId === "object" ? (p.appointmentId as Partial<Appointment>) : {});
  return (
    <>
      <PageTitle title="Payment history" text="Every payment attempt with its transaction ID. Paid ones come with a PDF receipt." />
      {loading ? (
        <TableSkeleton />
      ) : !data ? (
        <LoadError message={error ?? "Could not load payments."} retry={reload} />
      ) : data.data.length === 0 ? (
        <EmptyState title="No payments yet">Your receipts appear here after your first booking.</EmptyState>
      ) : (
        <DataTable
          caption="Payment history"
          rows={data.data}
          columns={[
            { head: "Transaction", cell: (p) => <span className="font-mono text-xs break-all">{p.transactionId}</span>, className: "md:w-52" },
            {
              head: "Visit",
              cell: (p) => (
                <>
                  <span className="font-semibold">{p.doctorName}</span>
                  <span className="block text-sm text-muted-foreground">{visit(p).date ? dayLabel(visit(p).date!) : p.appointmentRef}</span>
                </>
              ),
            },
            { head: "Time", cell: (p) => stamp(p.paidAt ?? p.createdAt) },
            { head: "Amount", cell: (p) => <span className="font-semibold">{money(p.amount)}</span> },
            {
              head: "Status",
              cell: (p) => (
                <span className="inline-flex flex-wrap gap-1.5">
                  <PaidTag status={p.status} />
                  {OUTCOME[p.outcome] && <Tag tone={p.outcome === "refund-due" ? "bad" : "mute"}>{OUTCOME[p.outcome]}</Tag>}
                </span>
              ),
            },
            {
              head: "Receipt",
              bare: true,
              cell: (p) =>
                p.status === "Paid" && (
                  <Button variant="outline" size="sm" className="h-11 w-full md:w-auto" onClick={() => downloadReceipt(p, visit(p)).catch(() => toast.error("The receipt could not be created."))}>
                    <Download /> Receipt
                  </Button>
                ),
            },
          ]}
        />
      )}
    </>
  );
}
