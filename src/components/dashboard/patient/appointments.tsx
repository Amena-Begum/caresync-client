"use client";

import { Video } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Choices, ConfirmDialog, LoadError, PageTitle, PaidTag, StatusTag, TableSkeleton, useRows } from "@/components/dashboard/ui";
import { EmptyState } from "@/components/shared/bits";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAction } from "@/hooks/use-action";
import { useApi } from "@/hooks/use-api";
import { useLive } from "@/hooks/use-live";
import { dayLabel, money, timeLabel, todayInDhaka } from "@/lib/format";
import { api, errorMessage } from "@/lib/api";
import type { Appointment } from "@/lib/types";
import { toast } from "sonner";

type View = "upcoming" | "completed" | "cancelled" | "all";
const OPEN = ["pending", "confirmed", "in-progress"];

export function MyAppointments() {
  const { data, loading, error, reload } = useApi<{ data: Appointment[] }>("/api/appointments/mine");
  const [view, setView] = useState<View>("upcoming");
  const [cancelling, setCancelling] = useState<Appointment | null>(null);
  const [paying, setPaying] = useState<string | null>(null);
  const { busy, run } = useAction();
  useLive(reload);
  useEffect(() => {
    const wake = () => setPaying(null);
    window.addEventListener("pageshow", wake);
    return () => window.removeEventListener("pageshow", wake);
  }, []);

  const all = data?.data ?? [];
  const rows = all.filter((a) => (view === "all" ? true : view === "upcoming" ? OPEN.includes(a.status) : a.status === view));
  if (view === "upcoming") rows.sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
  const { shown, pager } = useRows(rows);
  const count = (v: View) => all.filter((a) => (v === "upcoming" ? OPEN.includes(a.status) : a.status === v)).length;

  async function pay(id: string) {
    setPaying(id);
    try {
      window.location.assign((await api<{ url: string }>(`/api/payments/retry/${id}`, { method: "POST" })).url);
    } catch (err) {
      setPaying(null);
      toast.error(errorMessage(err));
      reload();
    }
  }

  return (
    <>
      <PageTitle
        title="My appointments"
        text="Upcoming visits, past consultations and their status. This page updates by itself."
        action={
          <Link href="/specialists" className={buttonVariants()}>
            Book a consultation
          </Link>
        }
      />
      <div className="mb-5">
        <Choices
          label="Show"
          value={view}
          onChange={setView}
          options={[
            { value: "upcoming", label: `Upcoming (${count("upcoming")})` },
            { value: "completed", label: `Completed (${count("completed")})` },
            { value: "cancelled", label: `Cancelled (${count("cancelled")})` },
            { value: "all", label: "All" },
          ]}
        />
      </div>
      {loading ? (
        <TableSkeleton />
      ) : error && !data ? (
        <LoadError message={error} retry={reload} />
      ) : rows.length === 0 ? (
        <EmptyState title={view === "upcoming" ? "No upcoming visits" : "Nothing here yet"} action={<Link href="/specialists" className={buttonVariants()}>Find a specialist</Link>}>
          {view === "upcoming" ? "When you book a consultation it appears here with its status and video link." : "Visits move here when their status changes."}
        </EmptyState>
      ) : (
        <>
        <ul className="space-y-3">
          {shown.map((a) => (
            <li key={a._id} className="grid gap-4 rounded-xl border bg-card p-4 sm:p-5 lg:grid-cols-[11rem_1fr_auto] lg:items-center">
              <div className="border-b pb-3 lg:border-r lg:border-b-0 lg:pb-0">
                <p className="font-heading text-xl font-semibold">{dayLabel(a.date)}</p>
                <p className="font-mono text-sm">{timeLabel(a.startTime)}</p>
              </div>
              <div className="flex min-w-0 items-center gap-4">
                <UserAvatar name={a.doctorName} image={a.doctorImage} className="size-14" />
                <div className="min-w-0">
                  <Link href={`/dashboard/patient/appointments/${a._id}`} className="text-lg font-semibold hover:text-primary">
                    {a.doctorName}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    {a.doctorTitle}, {a.mode === "Online" ? "online" : a.clinicName}
                  </p>
                  <p className="mt-2 flex flex-wrap items-center gap-2">
                    <StatusTag status={a.status} /> <PaidTag status={a.paymentStatus} /> <span className="text-sm">{money(a.fee)}</span>
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 lg:justify-end">
                {["confirmed", "in-progress"].includes(a.status) && a.meetingUrl && a.date >= todayInDhaka() && (
                  <a href={a.meetingUrl} target="_blank" rel="noreferrer" className={buttonVariants()}>
                    <Video /> Join
                  </a>
                )}
                {a.status === "pending" && (
                  <>
                    <Button onClick={() => pay(a._id)} disabled={paying !== null}>
                      {paying === a._id ? "Opening…" : "Pay now"}
                    </Button>
                    <Button variant="destructive" onClick={() => setCancelling(a)}>
                      Cancel
                    </Button>
                  </>
                )}
                <Link href={`/dashboard/patient/appointments/${a._id}`} className={buttonVariants({ variant: "outline" })}>
                  {a.status === "completed" && !a.isReviewed ? "Open and review" : "Details"}
                </Link>
              </div>
            </li>
          ))}
        </ul>
        {pager}
        </>
      )}
      <ConfirmDialog
        open={Boolean(cancelling)}
        title="Cancel this appointment?"
        text={cancelling ? `${cancelling.doctorName}, ${dayLabel(cancelling.date)} at ${timeLabel(cancelling.startTime)}. The time opens again for other patients.` : ""}
        action="Cancel appointment"
        busy={busy}
        onClose={() => setCancelling(null)}
        onConfirm={async () => {
          await run(`/api/appointments/${cancelling!._id}/cancel`, "PATCH");
          setCancelling(null);
          reload();
        }}
      />
    </>
  );
}
