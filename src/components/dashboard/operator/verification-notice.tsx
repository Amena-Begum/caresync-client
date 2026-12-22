import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import type { OwnDoctor } from "@/lib/types";

/** Tells a doctor who is not approved yet what happens next. */
export function VerificationNotice({ status, reason, onCredentials = false }: { status: OwnDoctor["verificationStatus"]; reason?: string; onCredentials?: boolean }) {
  if (status === "approved") return null;
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border-2 border-warn bg-card p-5">
      <div className="max-w-[60ch]">
        <p className="text-lg font-semibold">{status === "pending" ? "Your credentials are waiting for review" : "Your application was not approved"}</p>
        <p className="mt-1 text-muted-foreground">{status === "pending" ? "Complete your profile and upload your BMDC certificate. After approval you can open slots and patients can find you." : reason || "Please correct your details and save again to send them for another review."}</p>
      </div>
      {!onCredentials && (
        <Link href="/dashboard/operator/credentials" className={buttonVariants()}>
          Complete my profile
        </Link>
      )}
    </div>
  );
}
