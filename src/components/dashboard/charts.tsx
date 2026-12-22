"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface Point {
  label: string;
  value: number;
}

const niceMax = (n: number) => {
  if (n <= 5) return 5;
  const base = 10 ** Math.floor(Math.log10(n));
  return [1, 2, 2.5, 5, 10].map((m) => m * base).find((m) => m >= n) ?? n;
};

/** Monthly columns: one measure, one axis from zero. Hover or focus shows the exact value. */
export function ColumnChart({ title, data, format = (n) => n.toLocaleString("en-US") }: { title: string; data: Point[]; format?: (n: number) => string }) {
  const [active, setActive] = useState<number | null>(null);
  const top = niceMax(Math.max(0, ...data.map((d) => d.value)));
  return (
    <figure className="rounded-xl border bg-card p-5">
      <figcaption className="text-lg font-semibold">{title}</figcaption>
      {data.length ? (
        <div className="mt-6 grid grid-cols-[auto_1fr] gap-x-3">
          <div className="flex h-52 flex-col justify-between text-right text-xs text-muted-foreground" aria-hidden>
            {[top, top / 2, 0].map((t) => (
              <span key={t} className="first:-translate-y-1/2 last:translate-y-1/2">
                {format(t)}
              </span>
            ))}
          </div>
          <div className="relative h-52" onMouseLeave={() => setActive(null)}>
            {[0, 50, 100].map((p) => (
              <span key={p} className="absolute inset-x-0 border-t" style={{ top: `${p}%` }} aria-hidden />
            ))}
            <ul className="absolute inset-0 flex">
              {data.map((d, i) => (
                <li key={d.label} className="relative flex flex-1 items-end justify-center">
                  <button type="button" onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)} className="flex size-full cursor-default items-end justify-center" aria-label={`${d.label}: ${format(d.value)}`}>
                    <span className={cn("w-full max-w-9 rounded-t-[4px] bg-primary transition-opacity", active !== null && active !== i && "opacity-45")} style={{ height: `${(d.value / top) * 100}%`, minHeight: d.value ? 2 : 0 }} />
                  </button>
                  {active === i && (
                    <span className="pointer-events-none absolute z-10 mb-2 rounded-[4px] bg-foreground px-2.5 py-1.5 text-center text-sm whitespace-nowrap text-background" style={{ bottom: `min(${(d.value / top) * 100}%, 75%)` }}>
                      <strong className="block">{format(d.value)}</strong>
                      <span className="text-xs">{d.label}</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <span />
          <ul className="mt-2 flex text-center text-xs text-muted-foreground" aria-hidden>
            {data.map((d) => (
              <li key={d.label} className="flex-1">
                {d.label}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-4 text-muted-foreground">Nothing to show yet.</p>
      )}
    </figure>
  );
}

/** Ranked bars with the value written beside each one. */
export function BarList({ title, data, format = (n) => n.toLocaleString("en-US"), empty = "Nothing to show yet." }: { title: string; data: (Point & { note?: string })[]; format?: (n: number) => string; empty?: string }) {
  const top = Math.max(1, ...data.map((d) => d.value));
  return (
    <figure className="rounded-xl border bg-card p-5">
      <figcaption className="text-lg font-semibold">{title}</figcaption>
      {data.length ? (
        <ul className="mt-5 space-y-4">
          {data.map((d) => (
            <li key={d.label}>
              <span className="flex justify-between gap-4 text-[0.95rem]">
                <span>{d.label}</span>
                <span className="font-semibold">
                  {format(d.value)}
                  {d.note && <span className="ml-2 font-normal text-muted-foreground">{d.note}</span>}
                </span>
              </span>
              <span className="mt-1.5 block h-2 bg-muted" aria-hidden>
                <span className="block h-full rounded-r-[4px] bg-primary" style={{ width: `${(d.value / top) * 100}%` }} />
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-muted-foreground">{empty}</p>
      )}
    </figure>
  );
}
