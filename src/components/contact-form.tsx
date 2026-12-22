"use client";

import { Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Field } from "@/components/auth/form-bits";
import { Button } from "@/components/ui/button";
import { api, errorMessage } from "@/lib/api";
import { emailProblem, nameProblem } from "@/lib/validation";

export function ContactForm({ name, email }: { name: string; email: string }) {
  const empty = { name, email, subject: "", message: "" };
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  const [ticket, setTicket] = useState<string | null>(null);
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next = {
      name: nameProblem(form.name) ?? undefined,
      email: emailProblem(form.email) ?? undefined,
      subject: form.subject.trim().length < 3 ? "Enter a subject." : undefined,
      message: form.message.trim().length < 15 ? "Write at least 15 characters so we can help." : undefined,
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    try {
      const res = await api<{ ticketNumber: string; message: string }>("/api/contact", { method: "POST", auth: false, body: form });
      setTicket(res.ticketNumber);
      setForm(empty);
      toast.success(res.message);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  if (ticket) {
    return (
      <div className="chart-paper rounded-xl border p-8" role="status">
        <h2 className="text-3xl font-semibold">We have your message</h2>
        <p className="mt-3">
          Your support ticket is <strong className="font-mono">{ticket}</strong>. Keep the number: our team will ask for it when you call.
        </p>
        <Button variant="outline" className="mt-6" onClick={() => setTicket(null)}>
          Send another message
        </Button>
      </div>
    );
  }
  return (
    <form onSubmit={submit} noValidate className="space-y-4 rounded-xl border bg-card p-6 sm:p-8">
      <h2 className="text-2xl font-semibold">Open a support ticket</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="name" label="Name" autoComplete="name" value={form.name} onChange={set("name")} error={errors.name} />
        <Field id="email" label="Email" type="email" autoComplete="email" value={form.email} onChange={set("email")} error={errors.email} />
      </div>
      <Field id="subject" label="Subject" value={form.subject} onChange={set("subject")} error={errors.subject} placeholder="Payment, booking, account…" maxLength={120} />
      <div>
        <label htmlFor="message" className="mb-1.5 block text-sm font-semibold">
          Message
        </label>
        <textarea id="message" rows={6} maxLength={2000} className="field" value={form.message} onChange={(e) => set("message")(e.target.value)} aria-invalid={Boolean(errors.message)} placeholder="Include your appointment reference if you have one." />
        {errors.message && <p className="mt-1 text-sm text-destructive">{errors.message}</p>}
      </div>
      <Button type="submit" size="lg" disabled={busy}>
        {busy && <Loader2 className="animate-spin" />} {busy ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
