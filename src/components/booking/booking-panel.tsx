"use client";

import { Loader2, Lock, MapPin, Video } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { api, ApiError, errorMessage } from "@/lib/api";
import { dayLabel, money, timeLabel } from "@/lib/format";
import type { Role, Slot } from "@/lib/types";
import { cn } from "@/lib/utils";

const FROM = 8 * 60;
const TO = 22 * 60;
const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const place = (t: string) => ((Math.min(TO, Math.max(FROM, minutes(t))) - FROM) / (TO - FROM)) * 100;

/** Pick a day, pick a time on the ruler, describe the problem, pay. */
export function BookingPanel({ slots, role, phone, initialSlot, place: clinic }: { slots: Slot[]; role: Role | null; phone: string; initialSlot?: string; place: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const days = useMemo(() => [...new Set(slots.map((s) => s.date))].slice(0, 14), [slots]);
  const preset = slots.find((s) => s._id === initialSlot && s.status === "available");
  const [day, setDay] = useState(preset?.date ?? slots.find((s) => s.status === "available")?.date ?? days[0]);
  const [slotId, setSlotId] = useState<string | null>(preset?._id ?? null);
  const [form, setForm] = useState({ contactPhone: phone, symptoms: "", medicalHistory: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const sending = useRef(false); // state updates too late to stop a fast double click
  // Going back from the payment page can restore this page exactly as it was left
  useEffect(() => {
    const wake = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      sending.current = false;
      setBusy(false);
    };
    window.addEventListener("pageshow", wake);
    return () => window.removeEventListener("pageshow", wake);
  }, []);
  const today = slots.filter((s) => s.date === day);
  const slot = slots.find((s) => s._id === slotId) ?? null;

  if (!slots.length) {
    return (
      <div className="chart-paper rounded-xl border p-8">
        <h2 className="text-2xl font-semibold">No open times right now</h2>
        <p className="mt-2 text-muted-foreground">This specialist has not opened new consultation times yet. Save the profile and check back, or choose another doctor.</p>
        <Link href="/specialists" className={cn(buttonVariants({ variant: "outline" }), "mt-5")}>
          See other specialists
        </Link>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (sending.current) return;
    if (!slot) {
      toast.error("Choose a time first.");
      return;
    }
    const next: Record<string, string> = {};
    if (!/^\+?[\d\s-]{8,18}$/.test(form.contactPhone.trim())) next.contactPhone = "Enter a phone number we can reach you on.";
    if (form.symptoms.trim().length < 10) next.symptoms = "Describe your symptoms in at least 10 characters.";
    setErrors(next);
    if (Object.keys(next).length) return;
    sending.current = true;
    setBusy(true);
    try {
      const res = await api<{ url: string }>("/api/appointments", { method: "POST", body: { slotId: slot._id, ...form } });
      toast.success("Your time is on hold. Opening the payment page…");
      window.location.assign(res.url);
    } catch (err) {
      sending.current = false;
      setBusy(false);
      toast.error(errorMessage(err));
      if (err instanceof ApiError && err.status === 409) {
        setSlotId(null);
        router.refresh();
      }
    }
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-xl border bg-card lg:max-h-[calc(100dvh-8.5rem)] lg:overflow-y-auto" aria-labelledby="book-title">
      <div className="p-5 sm:p-6">
        <h2 id="book-title" className="text-2xl font-semibold">
          Pick a time
        </h2>
        <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-2" role="group" aria-label="Day">
          {days.map((d) => {
            const open = slots.filter((s) => s.date === d && s.status === "available").length;
            const [weekday, date] = dayLabel(d).replace(",", "").split(/ (.*)/);
            return (
              <button
                key={d}
                type="button"
                aria-pressed={d === day}
                onClick={() => {
                  setDay(d);
                  setSlotId(null);
                }}
                className={cn("shrink-0 rounded-[6px] border px-3.5 py-2 text-left", d === day ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary")}
              >
                <span className="block text-sm">{weekday}</span>
                <span className="block font-semibold whitespace-nowrap">{date}</span>
                <span className="block text-xs opacity-85">{open ? `${open} open` : "full"}</span>
              </button>
            );
          })}
        </div>

        {/* The day as a ruler from 8 am to 10 pm. The buttons below do the same job for touch and keyboard. */}
        <div className="chart-paper relative mt-4 h-20 overflow-hidden rounded-[6px] border" aria-hidden>
          {[8, 10, 12, 14, 16, 18, 20].map((h) => (
            <span key={h} className="absolute inset-y-0 border-l border-input pl-1 font-mono text-[11px] leading-6 text-muted-foreground" style={{ left: `${place(`${String(h).padStart(2, "0")}:00`)}%` }}>
              {h % 12 || 12}
              {h < 12 ? "a" : "p"}
            </span>
          ))}
          {today.map((s) => (
            <button
              key={s._id}
              type="button"
              tabIndex={-1}
              disabled={s.status !== "available"}
              onClick={() => setSlotId(s._id)}
              className={cn("absolute bottom-0 h-11 min-w-3 rounded-t-[3px] border border-b-0 transition-[height]", s.status !== "available" ? "border-input bg-muted-foreground/25" : s._id === slotId ? "h-14 border-primary bg-primary" : "border-primary bg-accent hover:h-13")}
              style={{ left: `${place(s.startTime)}%`, width: `${place(s.endTime) - place(s.startTime)}%` }}
            />
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label={`Times on ${dayLabel(day, true)}`}>
          {today.map((s) => {
            const free = s.status === "available";
            return (
              <button
                key={s._id}
                type="button"
                role="radio"
                aria-checked={s._id === slotId}
                disabled={!free}
                onClick={() => setSlotId(s._id)}
                className={cn("rounded-[6px] border px-3 py-2.5 text-left disabled:cursor-not-allowed disabled:border-dashed disabled:bg-muted disabled:text-muted-foreground", s._id === slotId ? "border-primary bg-accent text-accent-foreground ring-1 ring-primary" : free && "hover:border-primary")}
              >
                <span className={cn("block font-mono text-sm font-semibold", !free && "line-through")}>{timeLabel(s.startTime)}</span>
                <span className="mt-0.5 flex items-center gap-1 text-sm">
                  {!free ? (
                    s.status === "held" ? "On hold" : "Booked"
                  ) : (
                    <>
                      {s.mode === "Online" ? <Video className="size-3.5" /> : <MapPin className="size-3.5" />} {s.mode}
                    </>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="perforation mx-5 sm:mx-6" />

      <div className="p-5 sm:p-6">
        {slot ? (
          <p className="flex items-start justify-between gap-4">
            <span>
              <span className="block font-semibold">
                {dayLabel(slot.date, true)}, {timeLabel(slot.startTime)} to {timeLabel(slot.endTime)}
              </span>
              <span className="text-sm text-muted-foreground">{slot.mode === "Online" ? "Video call. The link appears in your dashboard." : `In person at ${clinic}`}</span>
            </span>
            <span className="font-mono text-xl font-semibold">{money(slot.fee)}</span>
          </p>
        ) : (
          <p className="text-muted-foreground">Choose a time above to continue.</p>
        )}

        {slot && role === null && (
          <Link href={`/login?redirect=${encodeURIComponent(`${pathname}?slot=${slot._id}`)}`} className={cn(buttonVariants({ size: "lg" }), "mt-5 w-full")}>
            <Lock /> Log in to book this time
          </Link>
        )}
        {slot && role && role !== "patient" && <p className="mt-4 rounded-[6px] bg-muted px-4 py-3 text-sm">Booking is for patient accounts. You are signed in as {role === "admin" ? "an admin" : "a doctor"}.</p>}
        {slot && role === "patient" && (
          <div className="mt-5 space-y-4">
            <Area id="symptoms" label="What is bothering you?" hint="What, where, since when. Only your doctor sees this." value={form.symptoms} error={errors.symptoms} onChange={(symptoms) => setForm({ ...form, symptoms })} rows={3} />
            <Area id="history" label="Medical history (optional)" hint="Past conditions, allergies, current medicines." value={form.medicalHistory} onChange={(medicalHistory) => setForm({ ...form, medicalHistory })} rows={2} />
            <div>
              <label htmlFor="phone" className="mb-1.5 block text-sm font-semibold">
                Contact phone
              </label>
              <input id="phone" type="tel" autoComplete="tel" className="field" value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} placeholder="+880 1700 000 000" aria-invalid={Boolean(errors.contactPhone)} aria-describedby={errors.contactPhone ? "phone-error" : undefined} />
              {errors.contactPhone && (
                <p id="phone-error" className="mt-1.5 text-sm text-destructive">
                  {errors.contactPhone}
                </p>
              )}
            </div>
            <p className="text-sm text-muted-foreground">Payment runs through SSLCommerz (sandbox). We hold this time for 20 minutes while you pay.</p>
            {/* Stays in reach while the panel scrolls on short screens */}
            <div className="lg:sticky lg:bottom-0 lg:-mx-6 lg:-mb-6 lg:border-t lg:bg-card lg:px-6 lg:py-4">
              <Button type="submit" size="lg" className="w-full" disabled={busy}>
                {busy ? <Loader2 className="animate-spin" /> : <Lock />} {busy ? "Holding your time…" : `Confirm and pay ${money(slot.fee)}`}
              </Button>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}

function Area({ id, label, hint, value, error, onChange, rows }: { id: string; label: string; hint: string; value: string; error?: string; onChange: (v: string) => void; rows: number }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
      </label>
      <p id={`${id}-hint`} className="mb-1.5 text-sm text-muted-foreground">
        {hint}
      </p>
      <textarea id={id} rows={rows} maxLength={1500} className="field" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={Boolean(error)} aria-describedby={`${id}-hint`} />
      {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
    </div>
  );
}
