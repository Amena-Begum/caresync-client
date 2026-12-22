"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { clearApiToken } from "@/lib/api";
import { signIn } from "@/lib/auth-client";
import { safeRedirect } from "@/lib/redirect";
import { emailProblem } from "@/lib/validation";
import { Field, FormError, GoogleIcon, Or, PasswordField } from "./form-bits";

// The public demo accounts from the README, so reviewers can look around quickly
const DEMO = [
  { label: "Patient", email: "patient@caresync.com", password: "Patient@1234" },
  { label: "Doctor", email: "doctor@caresync.com", password: "Doctor@1234" },
  { label: "Admin", email: "admin@caresync.com", password: "Admin@1234" },
];

export function LoginForm({ redirectTo, notice }: { redirectTo: string | null; notice: string | null }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState<"email" | "google" | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next = { email: emailProblem(email) ?? undefined, password: password ? undefined : "Enter your password." };
    setErrors(next);
    if (next.email || next.password) return;
    setLoading("email");
    const { data, error } = await signIn.email({ email: email.trim(), password });
    if (error) {
      setLoading(null);
      const message = error.status === 401 || /invalid/i.test(error.message ?? "") ? "That email and password do not match. Please try again." : error.message || "Could not log you in.";
      setErrors({ form: message });
      toast.error(message);
      return;
    }
    clearApiToken();
    sessionStorage.setItem("caresync-toast", `Welcome back, ${data?.user.name ?? "friend"}.`);
    window.location.assign(safeRedirect(redirectTo) ?? "/dashboard");
  }

  async function google() {
    setLoading("google");
    const { error } = await signIn.social({ provider: "google", callbackURL: safeRedirect(redirectTo) ?? "/dashboard", errorCallbackURL: "/login?oauth=failed" });
    if (error) {
      setLoading(null);
      toast.error(error.message || "Google login is not available right now.");
    }
  }

  return (
    <>
      <h1 className="text-4xl font-bold">Log in</h1>
      <p className="mt-2 text-muted-foreground">{redirectTo ? "Log in to continue. We will take you right back." : "Appointments, prescriptions and receipts in one place."}</p>
      {notice && (
        <div className="mt-5">
          <FormError>{notice}</FormError>
        </div>
      )}
      <Button type="button" variant="outline" size="lg" className="mt-6 w-full" onClick={google} disabled={loading !== null}>
        {loading === "google" ? <Loader2 className="animate-spin" /> : <GoogleIcon />} Continue with Google
      </Button>
      <Or />
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field id="email" label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} error={errors.email} placeholder="you@example.com" />
        <PasswordField id="password" label="Password" autoComplete="current-password" value={password} onChange={setPassword} error={errors.password} />
        <FormError>{errors.form}</FormError>
        <Button type="submit" size="lg" className="w-full" disabled={loading !== null}>
          {loading === "email" && <Loader2 className="animate-spin" />} {loading === "email" ? "Logging in…" : "Log in"}
        </Button>
      </form>
      <div className="mt-6 rounded-[6px] border bg-card p-4">
        <p className="text-sm text-muted-foreground">Reviewing the project? Fill in a demo account:</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {DEMO.map((d) => (
            <Button
              key={d.label}
              type="button"
              variant="soft"
              size="sm"
              className="h-11"
              onClick={() => {
                setEmail(d.email);
                setPassword(d.password);
                setErrors({});
              }}
            >
              {d.label}
            </Button>
          ))}
        </div>
      </div>
      <p className="mt-6 text-muted-foreground">
        New here?{" "}
        <Link href={redirectTo ? `/register?redirect=${encodeURIComponent(redirectTo)}` : "/register"} className="font-semibold text-primary underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </>
  );
}
