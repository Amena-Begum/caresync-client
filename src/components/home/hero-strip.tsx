"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ecgPath, R_AT } from "@/lib/ecg";
import { dayLabel, money, timeLabel } from "@/lib/format";
import type { HeroSlot } from "@/lib/types";

const HEIGHT = 230;
const BASELINE = 186;
const AMPLITUDE = 126;

/**
 * The signature of the site: an ECG strip built from the real schedule. Every beat is the next
 * open slot of a specialist, and the height of the beat follows the consultation fee.
 */
export function HeroStrip({ slots }: { slots: HeroSlot[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1440);

  useEffect(() => {
    if (!box.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const count = Math.min(slots.length, Math.max(2, Math.floor(width / (width < 700 ? 165 : 215))));
  const shown = slots.slice(0, count);
  const beat = width / Math.max(1, count);
  const fees = shown.map((s) => s.fee);
  const min = Math.min(...fees);
  const max = Math.max(...fees);
  const heights = fees.map((f) => (max === min ? 0.8 : 0.55 + (0.45 * (f - min)) / (max - min)));
  const path = ecgPath(heights, beat, BASELINE, AMPLITUDE);

  return (
    <div ref={box} className="chart-paper relative overflow-hidden border-y">
      <h2 className="sr-only">Next open consultation times</h2>
      <svg key={count} width={width} height={HEIGHT} className="pointer-events-none absolute inset-x-0 top-0" aria-hidden>
        <path d={path} pathLength={1} className="trace draw" style={{ "--draw-time": "2.8s" } as React.CSSProperties} />
      </svg>
      <span aria-hidden className="absolute top-0 left-0 size-2.5 rounded-full bg-primary motion-reduce:hidden" style={{ offsetPath: `path("${path}")`, offsetRotate: "0deg", animation: "travel 9s linear 2.8s infinite both" }} />
      <ul className="relative flex">
        {shown.map((s, i) => {
          const top = BASELINE - AMPLITUDE * heights[i];
          return (
            <li key={s._id} style={{ width: beat }} className="shrink-0">
              <Link href={`/specialists/${s.doctorId}?slot=${s._id}`} className="group block h-full pb-5 transition-colors hover:bg-primary/[0.06] focus-visible:-outline-offset-2">
                <span className="relative block" style={{ height: HEIGHT }}>
                  <span className="absolute -translate-x-1/2 -translate-y-full pb-3 text-center" style={{ left: `${R_AT * 100}%`, top }}>
                    <span className="block font-mono text-sm font-semibold whitespace-nowrap">{timeLabel(s.startTime)}</span>
                  </span>
                  <span className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-background transition-transform group-hover:scale-150 group-hover:bg-primary" style={{ left: `${R_AT * 100}%`, top }} />
                </span>
                <span className="block px-3 text-center">
                  <span className="block truncate font-semibold group-hover:text-primary">{s.doctorName}</span>
                  <span className="block truncate text-sm text-muted-foreground capitalize">{s.department.replace(/-/g, " ")}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {dayLabel(s.date)}, {money(s.fee)}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
