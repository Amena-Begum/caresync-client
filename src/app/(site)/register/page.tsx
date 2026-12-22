import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { safeRedirect } from "@/lib/redirect";
import { serverApiSafe } from "@/lib/server-api";
import { getSession } from "@/lib/session";
import type { Department } from "@/lib/types";

export const metadata: Metadata = { title: "Create an account" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ redirect?: string; role?: string }> }) {
  const params = await searchParams;
  const target = safeRedirect(params.redirect);
  const session = await getSession();
  if (session && !session.user.isSuspended) redirect(target ?? "/dashboard");
  const departments = await serverApiSafe<{ data: Department[] }>("/api/departments", { data: [] }, 60);
  return (
    <AuthShell title="One account, every visit on record." points={["Patients book in minutes and keep every prescription.", "Doctors open their own hours and see who is coming.", "Every doctor's license is checked by our team."]}>
      <RegisterForm departments={departments.data.map(({ slug, name }) => ({ slug, name }))} initialRole={params.role === "doctor" ? "operator" : "patient"} redirectTo={target} />
    </AuthShell>
  );
}
