"use client";

import { Check, ImageUp, Loader2, Stethoscope, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { signIn, signUp } from "@/lib/auth-client";
import { safeRedirect } from "@/lib/redirect";
import type { Department } from "@/lib/types";
import { uploadImage } from "@/lib/upload";
import { cn } from "@/lib/utils";
import { applicationProblems, emailProblem, GOOGLE_ROLE_COOKIE, imageUrlProblem, nameProblem, passwordProblem, type SignupRole } from "@/lib/validation";
import { Field, FormError, GoogleIcon, Or, PasswordField } from "./form-bits";

const ROLES = [
  { value: "patient", title: "Patient", text: "Book visits and keep your records", icon: UserRound },
  { value: "operator", title: "Doctor / Clinic", text: "Open slots and see patients", icon: Stethoscope },
] as const;

export function RegisterForm({ departments, initialRole, redirectTo }: { departments: Pick<Department, "slug" | "name">[]; initialRole: SignupRole; redirectTo: string | null }) {
  const router = useRouter();
  const file = useRef<HTMLInputElement>(null);
  const [role, setRole] = useState<SignupRole>(initialRole);
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", image: "" });
  const [app, setApp] = useState({ department: "", title: "", licenseNumber: "", fee: "", clinicName: "", city: "" });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [loading, setLoading] = useState<"email" | "google" | "upload" | null>(null);
  const set = (key: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [key]: v }));
  const setA = (key: keyof typeof app) => (v: string) => setApp((f) => ({ ...f, [key]: v }));
  const doctor = role === "operator";
  const rules = [
    { ok: form.password.length >= 6, label: "6 characters" },
    { ok: /[A-Z]/.test(form.password), label: "one uppercase letter" },
    { ok: /[a-z]/.test(form.password), label: "one lowercase letter" },
  ];

  async function upload(picked?: File) {
    if (!picked) return;
    setLoading("upload");
    try {
      set("image")(await uploadImage(picked, "avatar"));
      toast.success("Photo uploaded.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setLoading(null);
      if (file.current) file.current.value = "";
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string | undefined> = {
      name: nameProblem(form.name) ?? undefined,
      email: emailProblem(form.email) ?? undefined,
      password: passwordProblem(form.password) ?? undefined,
      image: imageUrlProblem(form.image) ?? undefined,
      phone: form.phone && !/^\+?[\d\s-]{8,18}$/.test(form.phone.trim()) ? "Enter a valid phone number." : undefined,
      ...(doctor ? applicationProblems({ ...app, fee: Number(app.fee) }) : {}),
    };
    setErrors(next);
    const first = Object.keys(next).find((k) => next[k]);
    if (first) {
      toast.error("Please fix the highlighted fields.");
      document.getElementById(first)?.focus();
      return;
    }
    setLoading("email");
    const payload = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      image: form.image.trim() || undefined,
      phone: form.phone.trim(),
      role,
      ...(doctor && { application: { ...app, fee: Number(app.fee) } }),
    };
    const { error } = await signUp.email(payload);
    setLoading(null);
    if (error) {
      const message = /exist/i.test(error.message ?? "") ? "This email already has an account. Please log in instead." : error.message || "Could not create your account.";
      setErrors({ form: message });
      toast.error(message);
      return;
    }
    toast.success(doctor ? "Application sent. Log in to add your documents." : "Account created. Please log in.");
    router.push(redirectTo ? `/login?redirect=${encodeURIComponent(redirectTo)}` : "/login");
  }

  async function google() {
    setLoading("google");
    // A brand new Google account gets the role chosen here
    document.cookie = `${GOOGLE_ROLE_COOKIE}=${role}; Max-Age=600; Path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    const { error } = await signIn.social({ provider: "google", callbackURL: safeRedirect(redirectTo) ?? "/dashboard", errorCallbackURL: "/register?oauth=failed" });
    if (error) {
      setLoading(null);
      toast.error(error.message || "Google sign-up is not available right now.");
    }
  }

  return (
    <>
      <h1 className="text-4xl font-bold">Create your account</h1>
      <fieldset className="mt-6">
        <legend className="mb-2 text-sm font-semibold">I am joining as</legend>
        <div className="grid grid-cols-2 gap-3">
          {ROLES.map((r) => (
            <label key={r.value} className={cn("cursor-pointer rounded-[6px] border bg-card p-4 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring", role === r.value ? "border-primary bg-accent text-accent-foreground ring-1 ring-primary" : "hover:border-primary")}>
              <input type="radio" name="role" value={r.value} checked={role === r.value} onChange={() => setRole(r.value)} className="sr-only" />
              <r.icon className="size-5" />
              <span className="mt-2 block font-semibold">{r.title}</span>
              <span className="block text-sm opacity-80">{r.text}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Button type="button" variant="outline" size="lg" className="mt-5 w-full" onClick={google} disabled={loading !== null}>
        {loading === "google" ? <Loader2 className="animate-spin" /> : <GoogleIcon />} Continue with Google
      </Button>
      <Or />
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field id="name" label="Full name" autoComplete="name" value={form.name} onChange={set("name")} error={errors.name} placeholder={doctor ? "Dr. Ayesha Rahman" : "Ayesha Rahman"} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="email" label="Email" type="email" autoComplete="email" value={form.email} onChange={set("email")} error={errors.email} placeholder="you@example.com" />
          <Field id="phone" label="Phone (optional)" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} error={errors.phone} placeholder="+880 1700 000 000" />
        </div>
        <PasswordField id="password" label="Password" autoComplete="new-password" value={form.password} onChange={set("password")} error={errors.password}>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {rules.map((r) => (
              <li key={r.label} className={cn("flex items-center gap-1", r.ok ? "text-good" : "text-muted-foreground")}>
                <Check className={cn("size-3.5", !r.ok && "opacity-30")} /> {r.label}
              </li>
            ))}
          </ul>
        </PasswordField>
        <div className="flex items-end gap-3">
          <UserAvatar name={form.name || "?"} image={/^https:\/\//.test(form.image) ? form.image : null} className="size-11" />
          <Field id="image" label="Profile image URL (optional)" type="url" value={form.image} onChange={set("image")} placeholder="https://" className="flex-1" />
          <Button type="button" variant="outline" onClick={() => file.current?.click()} disabled={loading !== null}>
            {loading === "upload" ? <Loader2 className="animate-spin" /> : <ImageUp />} Upload
          </Button>
          <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" aria-label="Upload a profile photo" onChange={(e) => upload(e.target.files?.[0])} />
        </div>
        {errors.image && <p className="text-sm text-destructive">{errors.image}</p>}

        {doctor && (
          <fieldset className="chart-paper rounded-xl border p-5">
            <legend className="bg-background px-2 font-heading text-lg font-semibold">Professional details</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="department" className="mb-1.5 block text-sm font-semibold">
                  Department
                </label>
                <select id="department" className="field" value={app.department} onChange={(e) => setA("department")(e.target.value)} aria-invalid={Boolean(errors.department)}>
                  <option value="">Choose one</option>
                  {departments.map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.name}
                    </option>
                  ))}
                </select>
                {errors.department && <p className="mt-1.5 text-sm text-destructive">{errors.department}</p>}
              </div>
              <Field id="title" label="Specialty title" value={app.title} onChange={setA("title")} error={errors.title} placeholder="Consultant Cardiologist" />
              <Field id="licenseNumber" label="BMDC / license number" value={app.licenseNumber} onChange={setA("licenseNumber")} error={errors.licenseNumber} placeholder="BMDC A-00000" />
              <Field id="fee" label="Consultation fee (৳)" type="number" inputMode="numeric" min={100} value={app.fee} onChange={setA("fee")} error={errors.fee} placeholder="1000" />
              <Field id="clinicName" label="Clinic or hospital" value={app.clinicName} onChange={setA("clinicName")} error={errors.clinicName} />
              <Field id="city" label="City" value={app.city} onChange={setA("city")} error={errors.city} placeholder="Dhaka" />
            </div>
            <p className="mt-4 text-sm">An admin checks every license before a profile goes public.</p>
          </fieldset>
        )}
        <FormError>{errors.form}</FormError>
        <Button type="submit" size="lg" className="w-full" disabled={loading !== null}>
          {loading === "email" && <Loader2 className="animate-spin" />} {loading === "email" ? "Creating your account…" : doctor ? "Send application" : "Create account"}
        </Button>
      </form>
      <p className="mt-6 text-muted-foreground">
        Already registered?{" "}
        <Link href={redirectTo ? `/login?redirect=${encodeURIComponent(redirectTo)}` : "/login"} className="font-semibold text-primary underline underline-offset-4">
          Log in
        </Link>
      </p>
    </>
  );
}
