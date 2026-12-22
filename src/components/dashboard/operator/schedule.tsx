"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Field } from "@/components/auth/form-bits";
import { Choices, ConfirmDialog, DataTable, LoadError, PageTitle, TableSkeleton, Tag } from "@/components/dashboard/ui";
import { EmptyState } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useAction } from "@/hooks/use-action";
import { useApi } from "@/hooks/use-api";
import { dayLabel, money, timeLabel, todayInDhaka } from "@/lib/format";
import type { Mode, OwnDoctor, Slot } from "@/lib/types";
import { VerificationNotice } from "./verification-notice";

const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const TONE = { available: "good", held: "warn", booked: "info" } as const;
const LABEL = { available: "Available", held: "Being paid", booked: "Booked" };

export function Schedule() {
  const [scope, setScope] = useState<"upcoming" | "past">("upcoming");
  const me = useApi<{ data: OwnDoctor }>("/api/doctors/me");
  const { data, loading, error, reload } = useApi<{ data: Slot[] }>(`/api/slots?scope=${scope}`);
  const [editing, setEditing] = useState<Slot | "new" | null>(null);
  const [removing, setRemoving] = useState<Slot | null>(null);
  const { busy, run } = useAction();
  const doctor = me.data?.data;
  const approved = doctor?.verificationStatus === "approved";

  return (
    <>
      <PageTitle
        title="Schedule and slots"
        text="Open the hours you want to work. Times that overlap an existing slot are refused."
        action={
          <Button onClick={() => setEditing("new")} disabled={!approved}>
            <Plus /> Add a slot
          </Button>
        }
      />
      {doctor && <VerificationNotice status={doctor.verificationStatus} reason={doctor.rejectionReason} />}
      <div className="mb-5">
        <Choices label="Show slots" value={scope} onChange={setScope} options={[{ value: "upcoming", label: "Today and later" }, { value: "past", label: "Past" }]} />
      </div>
      {loading ? (
        <TableSkeleton />
      ) : !data ? (
        <LoadError message={error ?? "Could not load your slots."} retry={reload} />
      ) : data.data.length === 0 ? (
        <EmptyState title={scope === "upcoming" ? "No open slots" : "No past slots"}>{scope === "upcoming" ? "Add your first slot and it appears on your public profile right away." : "Slots move here after their day has passed."}</EmptyState>
      ) : (
        <DataTable
          caption="Consultation slots"
          rows={data.data}
          columns={[
            { head: "Date", cell: (s) => <span className="font-semibold">{dayLabel(s.date)}</span> },
            { head: "Time", cell: (s) => <span className="font-mono text-sm">{`${timeLabel(s.startTime)} to ${timeLabel(s.endTime)}`}</span> },
            { head: "Visit type", cell: (s) => s.mode },
            { head: "Fee", cell: (s) => money(s.fee) },
            { head: "Status", cell: (s) => <Tag tone={TONE[s.status]}>{LABEL[s.status]}</Tag> },
            {
              head: "Actions",
              bare: true,
              cell: (s) =>
                s.status === "available" && scope === "upcoming" ? (
                  <span className="flex gap-2 md:justify-end">
                    <Button variant="outline" size="icon" className="h-11 flex-1 md:w-11 md:flex-none" aria-label={`Edit slot on ${dayLabel(s.date)} at ${timeLabel(s.startTime)}`} onClick={() => setEditing(s)}>
                      <Pencil />
                    </Button>
                    <Button variant="destructive" size="icon" className="h-11 flex-1 md:w-11 md:flex-none" aria-label={`Remove slot on ${dayLabel(s.date)} at ${timeLabel(s.startTime)}`} onClick={() => setRemoving(s)}>
                      <Trash2 />
                    </Button>
                  </span>
                ) : null,
            },
          ]}
        />
      )}
      {editing && doctor && <SlotDialog key={editing === "new" ? "new" : editing._id} slot={editing === "new" ? null : editing} doctor={doctor} onClose={() => setEditing(null)} onSaved={reload} />}
      <ConfirmDialog
        open={Boolean(removing)}
        title="Remove this slot?"
        text={removing ? `${dayLabel(removing.date)}, ${timeLabel(removing.startTime)} to ${timeLabel(removing.endTime)}. Patients will no longer see it.` : ""}
        action="Remove slot"
        busy={busy}
        onClose={() => setRemoving(null)}
        onConfirm={async () => {
          await run(`/api/slots/${removing!._id}`, "DELETE");
          setRemoving(null);
          reload();
        }}
      />
    </>
  );
}

function SlotDialog({ slot, doctor, onClose, onSaved }: { slot: Slot | null; doctor: OwnDoctor; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({ date: slot?.date ?? todayInDhaka(), startTime: slot?.startTime ?? "17:00", endTime: slot?.endTime ?? "17:30", fee: String(slot?.fee ?? doctor.fee), mode: slot?.mode ?? ("Online" as Mode) });
  const [error, setError] = useState<string>();
  const { busy, run } = useAction();
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
  return (
    <Dialog open onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="max-w-lg! gap-0 p-6">
        <DialogTitle className="text-2xl font-semibold">{slot ? "Edit slot" : "Add a slot"}</DialogTitle>
        <DialogDescription className="mt-1 text-[0.95rem] text-muted-foreground">
          Opens as {doctor.name}, {doctor.clinicName}. These come from your account.
        </DialogDescription>
        <form
          noValidate
          className="mt-5 grid grid-cols-2 gap-4"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!form.date || !form.startTime || !form.endTime) return setError("Fill in the date and both times.");
            if (mins(form.endTime) - mins(form.startTime) < 10) return setError("The end time must be at least 10 minutes after the start.");
            if (!(Number(form.fee) >= 100)) return setError("The fee must be at least ৳100.");
            setError(undefined);
            const ok = await run(slot ? `/api/slots/${slot._id}` : "/api/slots", slot ? "PATCH" : "POST", { ...form, fee: Number(form.fee) });
            if (ok) {
              onSaved();
              onClose();
            }
          }}
        >
          <Field id="slot-date" label="Date" type="date" min={todayInDhaka()} value={form.date} onChange={set("date")} className="col-span-2" />
          <Field id="slot-start" label="Start time" type="time" value={form.startTime} onChange={set("startTime")} />
          <Field id="slot-end" label="End time" type="time" value={form.endTime} onChange={set("endTime")} />
          <Field id="slot-fee" label="Consultation fee (৳)" type="number" min={100} step={50} value={form.fee} onChange={set("fee")} />
          <label>
            <span className="mb-1.5 block text-sm font-semibold">Visit type</span>
            <select className="field" value={form.mode} onChange={(e) => set("mode")(e.target.value)}>
              <option>Online</option>
              <option>In-Person</option>
            </select>
          </label>
          {error && (
            <p role="alert" className="col-span-2 text-sm font-medium text-destructive">
              {error}
            </p>
          )}
          <div className="col-span-2 mt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={busy}>
              Go back
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? "Saving…" : slot ? "Save changes" : "Open slot"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
