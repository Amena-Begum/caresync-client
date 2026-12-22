import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { safeRedirect } from "@/lib/redirect";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ redirect?: string; suspended?: string; oauth?: string }> }) {
  const params = await searchParams;
  const session = await getSession();
  const target = safeRedirect(params.redirect);
  if (session && !session.user.isSuspended) redirect(target ?? "/dashboard");
  const notice = params.suspended ? "This account is suspended. Please contact CareSync support." : params.oauth ? "Google login did not finish. Please try again or use your email." : null;
  return (
    <AuthShell title="Your care keeps its rhythm." points={["See what is next and join video visits.", "Read prescriptions and notes after each visit.", "Download a receipt for every payment."]}>
      <LoginForm redirectTo={target} notice={notice} />
    </AuthShell>
  );
}
