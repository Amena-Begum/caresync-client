import { BadgeCheck, Star } from "lucide-react";
import { DEFAULT_WAVE, WAVEFORMS } from "@/lib/ecg";
import { cn } from "@/lib/utils";

export function Rating({ value, count, className }: { value: number; count?: number; className?: string }) {
  if (!value) return <span className={cn("text-sm text-muted-foreground", className)}>New on CareSync</span>;
  return (
    <span className={cn("inline-flex items-center gap-1 text-sm", className)}>
      <Star className="size-4 fill-[#e59a1a] text-[#e59a1a]" aria-hidden />
      <span className="font-semibold">{value.toFixed(1)}</span>
      {count !== undefined && <span className="text-muted-foreground">({count})</span>}
      <span className="sr-only">out of 5</span>
    </span>
  );
}

export function Verified({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-sm font-semibold text-good", className)}>
      <BadgeCheck className="size-4" aria-hidden /> Verified
    </span>
  );
}

/** The waveform that stands for a department. It redraws when a parent with .redraw is hovered. */
export function Waveform({ slug, className }: { slug: string; className?: string }) {
  return (
    <svg viewBox="-2 0 244 64" preserveAspectRatio="none" className={cn("on-hover h-16 w-full overflow-visible", className)} aria-hidden>
      <path d={WAVEFORMS[slug] ?? DEFAULT_WAVE} className="trace" />
    </svg>
  );
}

export function PageIntro({ title, children, className }: { title: string; children?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("max-w-3xl", className)}>
      <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] font-bold">{title}</h1>
      {children && <div className="mt-4 max-w-[60ch] text-lg text-muted-foreground">{children}</div>}
    </div>
  );
}

export function EmptyState({ title, children, action }: { title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="chart-paper rounded-xl border px-6 py-14 text-center">
      <svg viewBox="0 0 240 20" className="mx-auto h-5 w-60" aria-hidden>
        <path d="M0 10h240" className="trace" />
      </svg>
      <h2 className="mt-5 text-2xl font-semibold">{title}</h2>
      {children && <p className="mx-auto mt-2 max-w-[48ch] text-muted-foreground">{children}</p>}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}
