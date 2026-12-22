"use client";

import { BarList, ColumnChart } from "@/components/dashboard/charts";
import { LoadError, PageTitle, Stat, StatRow, TableSkeleton } from "@/components/dashboard/ui";
import { Rating } from "@/components/shared/bits";
import { useApi } from "@/hooks/use-api";
import { STATUS_LABEL } from "@/lib/constants";
import { money, monthLabel, plural, stamp } from "@/lib/format";
import type { AppointmentStatus, OwnDoctor, Review } from "@/lib/types";
import { VerificationNotice } from "./verification-notice";

interface Stats {
  totals: { appointments: number; revenue: number; completed: number; patients: number };
  monthly: { month: string; appointments: number; revenue: number }[];
  byMode: { mode: string; count: number; revenue: number }[];
  byStatus: { status: AppointmentStatus; count: number }[];
  rating: { average: number; count: number; spread: { rating: number; count: number }[] };
  feedback: Review[];
  doctor: Pick<OwnDoctor, "name" | "verificationStatus" | "isVerified" | "rejectionReason">;
}

export function OperatorAnalytics() {
  const { data, loading, error, reload } = useApi<{ data: Stats }>("/api/analytics/operator");
  if (loading) return <TableSkeleton />;
  if (!data) return <LoadError message={error ?? "Could not load your analytics."} retry={reload} />;
  const s = data.data;
  const months = s.monthly.slice(-7);
  return (
    <>
      <PageTitle title="Analytics and earnings" text={`${s.doctor.name}, here is how your practice is doing. Figures cover paid appointments.`} />
      <VerificationNotice status={s.doctor.verificationStatus} reason={s.doctor.rejectionReason} />
      <StatRow>
        <Stat label="Total revenue" value={money(s.totals.revenue)} />
        <Stat label="Appointments" value={s.totals.appointments} note={`${s.totals.completed} completed`} />
        <Stat label="Patients seen" value={s.totals.patients} />
        <Stat label="Average rating" value={s.rating.count ? s.rating.average.toFixed(1) : "None"} note={plural(s.rating.count, "review")} />
      </StatRow>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <ColumnChart title="Appointments per month" data={months.map((m) => ({ label: monthLabel(m.month), value: m.appointments }))} />
        <ColumnChart title="Revenue per month" format={money} data={months.map((m) => ({ label: monthLabel(m.month), value: m.revenue }))} />
        <BarList title="Appointments by status" data={s.byStatus.map((b) => ({ label: STATUS_LABEL[b.status], value: b.count }))} />
        <BarList title="Patient ratings" empty="No reviews yet." data={[5, 4, 3, 2, 1].filter(() => s.rating.count > 0).map((r) => ({ label: plural(r, "star"), value: s.rating.spread.find((x) => x.rating === r)?.count ?? 0 }))} />
      </div>
      {s.feedback.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-semibold">Latest feedback</h2>
          <ul className="mt-4 divide-y border-y">
            {s.feedback.map((f) => (
              <li key={f._id} className="py-4">
                <span className="flex flex-wrap items-center gap-x-4">
                  <strong>{f.patientName}</strong> <Rating value={f.rating} /> <span className="text-sm text-muted-foreground">{stamp(f.createdAt, false)}</span>
                </span>
                <p className="mt-1 max-w-[70ch]">{f.comment}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
