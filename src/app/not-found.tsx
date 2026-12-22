import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="chart-paper flex flex-1 flex-col">
      <div className="wrap py-6">
        <Logo />
      </div>
      <div className="wrap flex flex-1 flex-col justify-center pb-24">
        <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="h-16 w-full" aria-hidden>
          <path d="M0 40h180l12-6 10 6h8l5 6 10-40 9 46 6-6h960" className="trace" />
        </svg>
        <h1 className="mt-8 text-[clamp(2.5rem,7vw,5rem)] font-bold">No signal on this page</h1>
        <p className="mt-4 max-w-[48ch] text-lg text-muted-foreground">The link may be old, or the specialist is no longer listed. Everything else is working.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className={buttonVariants({ size: "lg" })}>
            Back to home
          </Link>
          <Link href="/specialists" className={buttonVariants({ size: "lg", variant: "outline" })}>
            Find a specialist
          </Link>
        </div>
      </div>
    </main>
  );
}
