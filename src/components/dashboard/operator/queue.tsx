"use client";

import { useState } from "react";
import { Choices, DataTable, LoadError, PageTitle, StatusTag, TableSkeleton, Tag } from "@/components/dashboard/ui";
import { EmptyState } from "@/components/shared/bits";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/use-api";
import { useLive } from "@/hooks/use-live";
import { dayLabel, timeLabel, todayInDhaka } from "@/lib/format";
import type { Appointment } from "@/lib/types";
import { ConsultationConsole } from "./console";

type View = "today" | "upcoming" | "completed";

export function PatientQueue() {
  const { data, loading, error, reload } = useApi<{ data: Appointment[] }>("/api/appointments/queue");
  const [view, setView] = useState<View>("upcoming");
  const [openId, setOpenId] = useState<string | null>(null);
  useLive(reload);
  const today = todayInDhaka();
  const all = data?.data ?? [];
  const pick = (v: View) => (v === "completed" ? all.filter((a) => a.status === "completed").reverse() : all.filter((a) => a.status !== "completed" && (v === "upcoming" || a.date === today)));
  const rows = pick(view);

  return (
    <>
      <PageTitle title="My patients queue" text="Read the symptoms before the visit, then record attendance, prescriptions and notes." />
      <div className="mb-5">
        <Choices label="Show patients" value={view} onChange={setView} options={(["upcoming", "today", "completed"] as const).map((v) => ({ value: v, label: `${v[0].toUpperCase()}${v.slice(1)} (${pick(v).length})` }))} />
      </div>
      {loading ? (
        <TableSkeleton />
      ) : !data ? (
        <LoadError message={error ?? "Could not load your queue."} retry={reload} />
      ) : rows.length === 0 ? (
        <EmptyState title={view === "today" ? "No patients today" : view === "upcoming" ? "No upcoming patients" : "No completed visits yet"}>Paid bookings appear here on their own.</EmptyState>
      ) : (
        <DataTable
          caption="Patients"
          rows={rows}
          columns={[
            {
              head: "Patient",
              cell: (a) => (
                <span className="flex items-center gap-3">
                  <UserAvatar name={a.patientName} image={a.patientImage} className="hidden sm:inline-flex" />
                  <span>
                    <span className="font-semibold">{a.patientName}</span>
                    <span className="block text-sm text-muted-foreground">{a.contactPhone}</span>
                  </span>
                </span>
              ),
            },
            {
              head: "Slot",
              cell: (a) => (
                <>
                  <span className="font-semibold whitespace-nowrap">{dayLabel(a.date)}</span>
                  <span className="block font-mono text-xs">{timeLabel(a.startTime)}</span>
                </>
              ),
            },
            { head: "Visit", cell: (a) => a.mode },
            { head: "Symptoms", cell: (a) => <span className="line-clamp-2 max-w-72 text-sm">{a.symptoms}</span> },
            {
              head: "Progress",
              cell: (a) => (
                <span className="inline-flex flex-wrap gap-1.5">
                  <StatusTag status={a.status} />
                  {a.attendance !== "unmarked" && <Tag tone={a.attendance === "present" ? "good" : "bad"}>{a.attendance === "present" ? "Present" : "Absent"}</Tag>}
                </span>
              ),
            },
            {
              head: "Open",
              bare: true,
              cell: (a) => (
                <Button variant={a.status === "completed" ? "outline" : "default"} size="sm" className="h-11 w-full md:w-auto" onClick={() => setOpenId(a._id)}>
                  Open visit
                </Button>
              ),
            },
          ]}
        />
      )}
      {openId && <ConsultationConsole key={openId} id={openId} onClose={() => setOpenId(null)} onChanged={reload} />}
    </>
  );
}
