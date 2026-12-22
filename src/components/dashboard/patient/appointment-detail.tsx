"use client";

import { ArrowLeft, Download, FileText, Paperclip, Star, Video } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { LoadError, PaidTag, StatusTag, TableSkeleton } from "@/components/dashboard/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAction } from "@/hooks/use-action";
import { useApi } from "@/hooks/use-api";
import { useLive } from "@/hooks/use-live";
import { dayLabel, money, timeLabel, todayInDhaka } from "@/lib/format";
import { downloadNotes, downloadPrescription, downloadReceipt } from "@/lib/pdf";
import type { Appointment, Payment } from "@/lib/types";
import { cn } from "@/lib/utils";

export function AppointmentDetail({ id }: { id: string }) {
  const { data, loading, error, reload } = useApi<{ data: { appointment: Appointment; payment: Payment | null } }>(`/api/appointments/${id}`);
  useLive(reload);
  if (loading) return <TableSkeleton />;
  if (!data) return <LoadError message={error ?? "Appointment not found."} retry={reload} />;
  const { appointment: a, payment } = data.data;
  const pdf = (job: Promise<void>) => job.catch(() => toast.error("The PDF could not be created."));

  return (
    <>
      <Link href="/dashboard/patient" className="inline-flex items-center gap-2 py-2 font-semibold text-primary">
        <ArrowLeft className="size-4" /> My appointments
      </Link>
      <div className="mt-4 overflow-hidden rounded-xl border bg-card">
        <div className="chart-paper flex flex-wrap items-start justify-between gap-5 p-6 sm:p-8">
          <div>
            <h1 className="text-3xl font-bold sm:text-4xl">{a.doctorName}</h1>
            <p className="mt-1 text-lg text-muted-foreground">{a.doctorTitle}</p>
            <p className="mt-4 flex flex-wrap gap-2">
              <StatusTag status={a.status} /> <PaidTag status={a.paymentStatus} />
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {["confirmed", "in-progress"].includes(a.status) && a.meetingUrl && a.date >= todayInDhaka() && (
              <a href={a.meetingUrl} target="_blank" rel="noreferrer" className={buttonVariants()}>
                <Video /> Join video visit
              </a>
            )}
            {payment && a.paymentStatus === "Paid" && (
              <Button variant="outline" onClick={() => pdf(downloadReceipt(payment, a))}>
                <Download /> Receipt
              </Button>
            )}
          </div>
        </div>
        <dl className="grid border-t sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Date", dayLabel(a.date, true)],
            ["Time", `${timeLabel(a.startTime)} to ${timeLabel(a.endTime)}`],
            ["Visit", a.mode === "Online" ? "Online video call" : a.clinicName],
            ["Fee", money(a.fee)],
          ].map(([k, v]) => (
            <div key={k} className="border-b px-6 py-4 sm:px-8">
              <dt className="text-sm text-muted-foreground">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-2">
          <section>
            <h2 className="text-xl font-semibold">What you told the doctor</h2>
            <p className="mt-2 whitespace-pre-wrap">{a.symptoms}</p>
            {a.medicalHistory && <p className="mt-3 whitespace-pre-wrap text-muted-foreground">{a.medicalHistory}</p>}
            {a.cancelReason && <p className="mt-4 text-destructive">{a.cancelReason}</p>}
            <p className="mt-4 text-sm text-muted-foreground">
              Reference <span className="font-mono">{a.reference}</span>
            </p>
          </section>
          <section>
            <h2 className="text-xl font-semibold">Diagnosis and notes</h2>
            {a.diagnosis || a.notes ? (
              <>
                {a.diagnosis && <p className="mt-2 font-semibold">{a.diagnosis}</p>}
                {a.notes && <p className="mt-2 whitespace-pre-wrap">{a.notes}</p>}
                <Button variant="outline" size="sm" className="mt-4 h-11" onClick={() => pdf(downloadNotes(a))}>
                  <FileText /> Download notes
                </Button>
              </>
            ) : (
              <p className="mt-2 text-muted-foreground">Your doctor writes these during the visit.</p>
            )}
            {a.attachments.length > 0 && (
              <ul className="mt-4 space-y-1">
                {a.attachments.map((f) => (
                  <li key={f.url}>
                    <a href={f.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 py-1.5 font-semibold text-primary underline underline-offset-4">
                      <Paperclip className="size-4" /> {f.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
        {a.prescription.length > 0 && (
          <section className="border-t p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-semibold">Prescription</h2>
              <Button onClick={() => pdf(downloadPrescription(a))}>
                <Download /> Download prescription
              </Button>
            </div>
            <ol className="mt-4 divide-y border-y">
              {a.prescription.map((p, i) => (
                <li key={i} className="grid gap-x-4 py-3.5 sm:grid-cols-[1.3fr_1.7fr]">
                  <span className="font-semibold">
                    {p.medicine} <span className="font-normal text-muted-foreground">{p.dosage}</span>
                  </span>
                  <span>{[p.frequency, p.duration].filter(Boolean).join(", ")}</span>
                </li>
              ))}
            </ol>
          </section>
        )}
        {a.status === "completed" && !a.isReviewed && <ReviewForm id={a._id} doctor={a.doctorName} done={reload} />}
        {a.isReviewed && <p className="border-t p-6 text-muted-foreground sm:px-8">Thank you for reviewing this visit.</p>}
      </div>
    </>
  );
}

function ReviewForm({ id, doctor, done }: { id: string; doctor: string; done: () => void }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const { busy, run } = useAction();
  return (
    <form
      className="border-t p-6 sm:p-8"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!rating) return void toast.error("Choose a rating from 1 to 5.");
        if (comment.trim().length < 10) return void toast.error("Write at least 10 characters.");
        if (await run(`/api/appointments/${id}/review`, "POST", { rating, comment })) done();
      }}
    >
      <h2 className="text-xl font-semibold">How was your visit with {doctor}?</h2>
      <div className="mt-3 flex gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} out of 5`} onClick={() => setRating(n)} className="p-1.5">
            <Star className={cn("size-7", n <= rating ? "fill-[#e59a1a] text-[#e59a1a]" : "text-input")} />
          </button>
        ))}
      </div>
      <label className="mt-3 block">
        <span className="mb-1.5 block text-sm font-semibold">Your feedback</span>
        <textarea className="field" rows={3} maxLength={600} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="What helped, and what could be better?" />
      </label>
      <Button type="submit" className="mt-4" disabled={busy}>
        {busy ? "Sending…" : "Publish review"}
      </Button>
    </form>
  );
}
