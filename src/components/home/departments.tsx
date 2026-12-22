import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Waveform } from "@/components/shared/bits";
import { plural } from "@/lib/format";
import type { Department } from "@/lib/types";

/** Laid out like the leads of a full ECG printout: one sheet, one waveform per department. */
export function DepartmentGrid({ departments }: { departments: Department[] }) {
  return (
    <ul className="grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
      {departments.map((d) => (
        <li key={d.slug} className="bg-card">
          <Link href={`/specialists?department=${d.slug}`} className="redraw group flex h-full flex-col p-6 transition-colors hover:bg-accent focus-visible:-outline-offset-2">
            <Waveform slug={d.slug} />
            <span className="mt-6 flex items-center justify-between gap-3">
              <span className="font-heading text-2xl font-semibold tracking-tight">{d.name}</span>
              <ArrowUpRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
            </span>
            <span className="mt-2 text-[0.95rem] text-muted-foreground">{d.description}</span>
            <span className="mt-auto pt-5 text-sm font-semibold">{d.doctorCount ? plural(d.doctorCount, "specialist") : "Specialists joining soon"}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
