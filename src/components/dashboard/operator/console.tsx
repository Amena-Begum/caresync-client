"use client";

import { Check, Download, FileText, Loader2, Paperclip, Plus, Trash2, Video } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Field } from "@/components/auth/form-bits";
import { Choices, LoadError, TableSkeleton } from "@/components/dashboard/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useApi } from "@/hooks/use-api";
import { api, errorMessage } from "@/lib/api";
import { dayLabel, timeLabel } from "@/lib/format";
import { downloadNotes, downloadPrescription } from "@/lib/pdf";
import type { Appointment, PrescriptionLine } from "@/lib/types";
import { uploadImage } from "@/lib/upload";
import { cn } from "@/lib/utils";

const STEPS = [
  { status: "confirmed", label: "Pending" },
  { status: "in-progress", label: "In-Progress" },
  { status: "completed", label: "Completed" },
] as const;
const EMPTY: PrescriptionLine = { medicine: "", dosage: "", frequency: "", duration: "" };

type Detail = { appointment: Appointment; history: Appointment[] };

export function ConsultationConsole({ id, onClose, onChanged }: { id: string; onClose: () => void; onChanged: () => void }) {
  const { data, loading, error, reload } = useApi<{ data: Detail }>(`/api/appointments/${id}`);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-4xl! gap-0 p-0">
        {loading ? (
          <div className="p-6">
            <DialogTitle className="sr-only">Loading visit</DialogTitle>
            <TableSkeleton />
          </div>
        ) : !data ? (
          <div className="p-6">
            <DialogTitle className="sr-only">Visit</DialogTitle>
            <LoadError message={error ?? "Could not load this visit."} retry={reload} />
          </div>
        ) : (
          <Console detail={data.data} onChanged={onChanged} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function Console({ detail, onChanged }: { detail: Detail; onChanged: () => void }) {
  const [a, setA] = useState(detail.appointment);
  const [form, setForm] = useState({ attendance: a.attendance, diagnosis: a.diagnosis, notes: a.notes, attachments: a.attachments, prescription: a.prescription.length ? a.prescription : [EMPTY] });
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const step = STEPS.findIndex((s) => s.status === a.status);
  const line = (i: number, k: keyof PrescriptionLine) => (v: string) => setForm((f) => ({ ...f, prescription: f.prescription.map((p, n) => (n === i ? { ...p, [k]: v } : p)) }));

  /** Saves the whole console. Moving to the next step saves the notes with it. */
  async function save(status?: Appointment["status"]) {
    const prescription = form.prescription.filter((p) => Object.values(p).some((v) => v.trim()));
    if (prescription.some((p) => !p.medicine.trim())) return void toast.error("Every prescription line needs a medicine name.");
    if (prescription.length && !form.diagnosis.trim()) return void toast.error("Add a diagnosis before issuing a prescription.");
    if (status === "completed" && form.attendance === "unmarked") return void toast.error("Mark attendance before completing the visit.");
    setBusy(true);
    try {
      const res = await api<{ data: Appointment; message: string }>(`/api/appointments/${a._id}/consultation`, { method: "PATCH", body: { ...form, prescription, ...(status && { status }) } });
      setA({ ...a, ...res.data });
      toast.success(res.message);
      onChanged();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function attach(picked?: File) {
    if (!picked) return;
    setBusy(true);
    try {
      const url = await uploadImage(picked, "document");
      setForm((f) => ({ ...f, attachments: [...f.attachments, { label: picked.name.slice(0, 80), url }] }));
      toast.success("File attached. Save the visit to keep it.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (file.current) file.current.value = "";
    }
  }

  const pdf = (job: Promise<void>) => job.catch(() => toast.error("The PDF could not be created."));
  return (
    <>
      <div className="chart-paper border-b p-6 pr-14">
        <DialogTitle className="text-3xl font-bold">{a.patientName}</DialogTitle>
        <DialogDescription className="mt-1 text-base text-muted-foreground">
          {dayLabel(a.date, true)}, {timeLabel(a.startTime)} to {timeLabel(a.endTime)}, {a.mode}
        </DialogDescription>
        <ol className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-2" aria-label="Progress">
          {STEPS.map((s, i) => (
            <li key={s.status} aria-current={i === step ? "step" : undefined} className="flex items-center gap-2">
              {i > 0 && <span className={cn("h-0.5 w-5 sm:w-10", i <= step ? "bg-primary" : "bg-input")} aria-hidden />}
              <span className={cn("inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-1 text-sm font-semibold", i < step ? "border-primary text-primary" : i === step ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground")}>
                {i < step && <Check className="size-3.5" />} {s.label}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="grid text-base lg:grid-cols-[1fr_1.5fr]">
        <div className="space-y-6 border-b bg-secondary/40 p-6 lg:border-r lg:border-b-0">
          <section>
            <h3 className="font-semibold">Symptoms</h3>
            <p className="mt-1 whitespace-pre-wrap">{a.symptoms}</p>
          </section>
          <section>
            <h3 className="font-semibold">Medical history</h3>
            <p className="mt-1 whitespace-pre-wrap">{a.medicalHistory || "None given."}</p>
          </section>
          <section>
            <h3 className="font-semibold">Contact</h3>
            <p className="mt-1">
              <a className="text-primary underline underline-offset-4" href={`tel:${a.contactPhone.replace(/\s/g, "")}`}>
                {a.contactPhone}
              </a>
              <span className="block break-all text-muted-foreground">{a.patientEmail}</span>
            </p>
          </section>
          {a.meetingUrl && a.status !== "completed" && (
            <a href={a.meetingUrl} target="_blank" rel="noreferrer" className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
              <Video /> Join video visit
            </a>
          )}
          <section>
            <h3 className="font-semibold">Earlier visits with you</h3>
            {detail.history.length ? (
              <ul className="mt-2 divide-y border-y">
                {detail.history.map((h) => (
                  <li key={h._id}>
                    <details>
                      <summary className="py-2.5">
                        {dayLabel(h.date)}: <strong>{h.diagnosis || "No diagnosis"}</strong>
                      </summary>
                      <div className="space-y-2 pb-3 text-sm text-muted-foreground">
                        <p>{h.symptoms}</p>
                        {h.prescription.length > 0 && <p>Prescribed: {h.prescription.map((p) => `${p.medicine} ${p.dosage}`).join(", ")}</p>}
                        {h.notes && <p>{h.notes}</p>}
                      </div>
                    </details>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-muted-foreground">This is the first visit.</p>
            )}
          </section>
        </div>
        <div className="space-y-6 p-6">
          <section>
            <h3 className="mb-2 font-semibold">Attendance</h3>
            <Choices label="Attendance" value={form.attendance} onChange={(attendance) => setForm({ ...form, attendance })} options={[{ value: "present", label: "Present" }, { value: "absent", label: "Absent" }, { value: "unmarked", label: "Not marked" }]} />
          </section>
          <Field id="diagnosis" label="Diagnosis" value={form.diagnosis} onChange={(diagnosis) => setForm({ ...form, diagnosis })} maxLength={500} />
          <fieldset>
            <legend className="font-semibold">Prescription</legend>
            <ul className="mt-2 space-y-3">
              {form.prescription.map((p, i) => (
                <li key={i} className="rounded-[6px] border p-3">
                  <div className="flex gap-2">
                    <input className="field" aria-label={`Medicine ${i + 1}`} placeholder="Medicine" value={p.medicine} onChange={(e) => line(i, "medicine")(e.target.value)} maxLength={120} />
                    <Button type="button" variant="ghost" aria-label={`Remove medicine ${i + 1}`} className="px-3" onClick={() => setForm((f) => ({ ...f, prescription: f.prescription.length > 1 ? f.prescription.filter((_, n) => n !== i) : [EMPTY] }))}>
                      <Trash2 />
                    </Button>
                  </div>
                  <div className="mt-2 grid gap-2 sm:grid-cols-3">
                    <input className="field" aria-label={`Dosage ${i + 1}`} placeholder="Dosage (500 mg)" value={p.dosage} onChange={(e) => line(i, "dosage")(e.target.value)} maxLength={60} />
                    <input className="field" aria-label={`Frequency ${i + 1}`} placeholder="Twice daily" value={p.frequency} onChange={(e) => line(i, "frequency")(e.target.value)} maxLength={60} />
                    <input className="field" aria-label={`Duration ${i + 1}`} placeholder="7 days" value={p.duration} onChange={(e) => line(i, "duration")(e.target.value)} maxLength={60} />
                  </div>
                </li>
              ))}
            </ul>
            <Button type="button" variant="outline" size="sm" className="mt-3 h-11" onClick={() => setForm((f) => ({ ...f, prescription: [...f.prescription, EMPTY] }))} disabled={form.prescription.length >= 20}>
              <Plus /> Add medicine
            </Button>
          </fieldset>
          <div>
            <label htmlFor="notes" className="mb-1.5 block text-sm font-semibold">
              Consultation notes and advice
            </label>
            <textarea id="notes" rows={5} maxLength={4000} className="field" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div>
            <p className="text-sm font-semibold">Attached files</p>
            {form.attachments.map((f, i) => (
              <p key={f.url} className="mt-1 flex items-center gap-2">
                <a href={f.url} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-2 text-primary underline underline-offset-4">
                  <Paperclip className="size-4 shrink-0" /> <span className="truncate">{f.label}</span>
                </a>
                <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove ${f.label}`} onClick={() => setForm((s) => ({ ...s, attachments: s.attachments.filter((_, n) => n !== i) }))}>
                  <Trash2 />
                </Button>
              </p>
            ))}
            <Button type="button" variant="outline" size="sm" className="mt-2 h-11" disabled={busy || form.attachments.length >= 6} onClick={() => file.current?.click()}>
              <Paperclip /> Attach a scan or image
            </Button>
            <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" aria-label="Attach an image" onChange={(e) => attach(e.target.files?.[0])} />
          </div>
          {(a.prescription.length > 0 || a.notes) && (
            <div className="flex flex-wrap gap-2">
              {a.prescription.length > 0 && (
                <Button variant="soft" onClick={() => pdf(downloadPrescription(a))}>
                  <Download /> Prescription PDF
                </Button>
              )}
              {a.notes && (
                <Button variant="soft" onClick={() => pdf(downloadNotes(a))}>
                  <FileText /> Notes PDF
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="sticky bottom-0 flex flex-wrap justify-end gap-2 border-t bg-popover p-4">
        <Button variant="outline" onClick={() => save()} disabled={busy}>
          {busy && <Loader2 className="animate-spin" />} Save and issue
        </Button>
        {step === 0 && (
          <Button onClick={() => save("in-progress")} disabled={busy}>
            Start consultation
          </Button>
        )}
        {step === 1 && (
          <Button onClick={() => save("completed")} disabled={busy}>
            Complete visit
          </Button>
        )}
      </div>
    </>
  );
}
