"use client";

import Link from "next/link";
import { BarList, ColumnChart } from "@/components/dashboard/charts";
import { LoadError, PageTitle, Stat, StatRow, TableSkeleton } from "@/components/dashboard/ui";
import { buttonVariants } from "@/components/ui/button";
import { useApi } from "@/hooks/use-api";
import { ROLE_LABEL, STATUS_LABEL } from "@/lib/constants";
import { money, monthLabel, plural } from "@/lib/format";
import type { AppointmentStatus, Role } from "@/lib/types";

interface Overview {
  revenue: { amount: number; count: number };
  monthly: { month: string; revenue: number; payments: number }[];
  users: { total: number; byRole: { role: Role; count: number }[] };
  activeAppointments: number;
  topSpecialties: { department: string; appointments: number; revenue: number }[];
  pendingDoctors: number;
  openTickets: number;
  statuses: { status: AppointmentStatus; count: number }[];
}

export function AdminOverview() {
  const { data, loading, error, reload } = useApi<{ data: Overview }>("/api/admin/analytics");
  if (loading) return <TableSkeleton />;
  if (!data) return <LoadError message={error ?? "Could not load the overview."} retry={reload} />;
  const s = data.data;
  return (
    <>
      <PageTitle title="Platform overview" text="Revenue, people and appointments across CareSync." />
      <StatRow>
        <Stat label="Total revenue" value={money(s.revenue.amount)} note={plural(s.revenue.count, "payment")} />
        <Stat label="Total users" value={s.users.total} note={s.users.byRole.map((r) => plural(r.count, ROLE_LABEL[r.role].toLowerCase())).join(", ")} />
        <Stat label="Active appointments" value={s.activeAppointments} note="today and later" />
        <Stat label="Doctors to review" value={s.pendingDoctors} note={plural(s.openTickets, "open ticket")} />
      </StatRow>
      {s.pendingDoctors > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border-2 border-warn bg-card p-5">
          <p className="font-semibold">{plural(s.pendingDoctors, "doctor application is", "doctor applications are")} waiting for a license check.</p>
          <Link href="/dashboard/admin/doctors" className={buttonVariants()}>
            Review now
          </Link>
        </div>
      )}
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <ColumnChart title="Revenue per month" format={money} data={s.monthly.slice(-7).map((m) => ({ label: monthLabel(m.month), value: m.revenue }))} />
        <ColumnChart title="Payments per month" data={s.monthly.slice(-7).map((m) => ({ label: monthLabel(m.month), value: m.payments }))} />
        <BarList title="Top specialties by appointments" data={s.topSpecialties.map((t) => ({ label: t.department, value: t.appointments, note: money(t.revenue) }))} />
        <BarList title="All bookings by status" data={s.statuses.map((b) => ({ label: STATUS_LABEL[b.status], value: b.count }))} />
      </div>
    </>
  );
}
