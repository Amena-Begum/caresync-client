import Link from "next/link";
import { cn } from "@/lib/utils";

/** Two traces, patient and doctor, that meet in the same beat. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("size-9", className)} aria-hidden>
      <rect width="40" height="40" rx="7" className="fill-primary" />
      <path d="M4 25h8l3-4 5-14 5 26 3-8h8" fill="none" className="stroke-primary-foreground" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M4 15h7m18 0h7" fill="none" className="stroke-primary-foreground" strokeWidth="2.8" strokeLinecap="round" opacity=".5" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5 rounded-sm", className)} aria-label="CareSync home">
      <LogoMark />
      <span className="font-heading text-[1.4rem] leading-none font-bold tracking-[-0.04em]">CareSync</span>
    </Link>
  );
}
