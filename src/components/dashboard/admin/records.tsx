"use client";

import { OUTCOME } from "@/components/dashboard/patient/payments";
import { PageTitle, PaidTag, StatusTag, Tag } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { useAction } from "@/hooks/use-action";
import { usePaged } from "@/hooks/use-paged";
import { STATUS_LABEL } from "@/lib/constants";
import { dayLabel, money, stamp, timeLabel } from "@/lib/format";
import type { Appointment, Payment } from "@/lib/types";
import { PagedTable } from "./paged-table";

export function AllBookings() {
  const list = usePaged<Appointment>("/api/admin/appointments");
  return (
    <>
      <PageTitle title="All bookings" text="Every appointment on the platform. Medical details stay between patient and doctor." />
      <PagedTable
        list={list}
        noun="booking"
        caption="Bookings"
        placeholder="Search reference, patient, doctor"
        filters={[{ value: "", label: "All" }, ...Object.entries(STATUS_LABEL).map(([value, label]) => ({ value, label }))]}
        columns={[
          { head: "Reference", cell: (a) => <span className="font-mono text-xs">{a.reference}</span> },
          { head: "Patient", cell: (a) => <span className="font-semibold">{a.patientName}</span> },
          {
            head: "Doctor",
            cell: (a) => (
              <>
                {a.doctorName}
                <span className="block text-sm text-muted-foreground">{a.clinicName}</span>
              </>
            ),
          },
          {
            head: "Slot",
            cell: (a) => (
              <>
                <span className="whitespace-nowrap">{dayLabel(a.date)}</span>
                <span className="block text-sm text-muted-foreground">
                  {timeLabel(a.startTime)}, {a.mode}
                </span>
              </>
            ),
          },
          { head: "Fee", cell: (a) => money(a.fee) },
          {
            head: "Status",
            cell: (a) => (
              <span className="inline-flex flex-wrap gap-1.5">
                <StatusTag status={a.status} /> <PaidTag status={a.paymentStatus} />
              </span>
            ),
          },
        ]}
      />
    </>
  );
}

export function TransactionAudit() {
  const list = usePaged<Payment>("/api/admin/transactions");
  return (
    <>
      <PageTitle title="Transaction audit" text="Every payment attempt that went through SSLCommerz, paid or not." />
      <PagedTable
        list={list}
        noun="transaction"
        caption="Transactions"
        placeholder="Search transaction, patient, doctor"
        filters={[
          { value: "", label: "All" },
          { value: "Paid", label: "Paid" },
          { value: "Unpaid", label: "Unpaid" },
        ]}
        columns={[
          {
            head: "Transaction",
            cell: (p) => (
              <>
                <span className="font-mono text-xs break-all">{p.transactionId}</span>
                <span className="block font-mono text-xs text-muted-foreground">{p.appointmentRef}</span>
              </>
            ),
            className: "md:w-56",
          },
          {
            head: "Patient and doctor",
            cell: (p) => (
              <>
                <span className="font-semibold">{p.patientName}</span>
                <span className="block text-sm text-muted-foreground">{p.doctorName}</span>
              </>
            ),
          },
          {
            head: "Gateway",
            cell: (p) => (
              <>
                {p.gateway}
                {p.method && <span className="block text-sm text-muted-foreground">{p.method}</span>}
              </>
            ),
          },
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
          { head: "Time", cell: (p) => <span className="text-sm">{stamp(p.paidAt ?? p.createdAt)}</span> },
        ]}
      />
    </>
  );
}

interface Ticket {
  _id: string;
  ticketNumber: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "open" | "resolved";
  createdAt: string;
}

export function SupportTickets() {
  const list = usePaged<Ticket>("/api/admin/tickets");
  const { busy, run } = useAction();
  return (
    <>
      <PageTitle title="Support tickets" text="Messages sent from the contact page." />
      <PagedTable
        list={list}
        noun="ticket"
        caption="Support tickets"
        placeholder="Search ticket, name, subject"
        columns={[
          {
            head: "Ticket",
            cell: (t) => (
              <>
                <span className="font-mono text-xs">{t.ticketNumber}</span>
                <span className="block text-sm text-muted-foreground">{stamp(t.createdAt)}</span>
              </>
            ),
          },
          {
            head: "From",
            cell: (t) => (
              <>
                <span className="font-semibold">{t.name}</span>
                <a href={`mailto:${t.email}`} className="block text-sm break-all text-primary underline underline-offset-4">
                  {t.email}
                </a>
              </>
            ),
          },
          {
            head: "Message",
            cell: (t) => (
              <>
                <span className="font-semibold">{t.subject}</span>
                <span className="block max-w-md text-sm whitespace-pre-wrap">{t.message}</span>
              </>
            ),
          },
          { head: "Status", cell: (t) => <Tag tone={t.status === "open" ? "warn" : "good"}>{t.status === "open" ? "Open" : "Resolved"}</Tag> },
          {
            head: "Action",
            bare: true,
            cell: (t) => (
              <Button variant="outline" size="sm" className="h-11 w-full md:w-auto" disabled={busy} onClick={async () => (await run(`/api/admin/tickets/${t._id}`, "PATCH", { status: t.status === "open" ? "resolved" : "open" })) && list.reload()}>
                {t.status === "open" ? "Mark resolved" : "Reopen"}
              </Button>
            ),
          },
        ]}
      />
    </>
  );
}
