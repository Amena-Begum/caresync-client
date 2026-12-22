"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { animate, AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Rating } from "@/components/shared/bits";
import type { Review } from "@/lib/types";

function Reading({ value, decimals = 0, suffix = "", label }: { value: number; decimals?: number; suffix?: string; label: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const still = useReducedMotion();
  const format = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView || still) return;
    const controls = animate(value * 0.7, value, { duration: 1.4, ease: "easeOut", onUpdate: (n) => (el.textContent = format(n)) });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, still, value]);

  return (
    <div className="flex flex-col-reverse justify-end border-t py-5 first:border-t-0">
      <dt className="text-monitor-dim">{label}</dt>
      <dd className="font-heading text-[clamp(2.75rem,5vw,4.25rem)] leading-none font-bold tracking-[-0.04em] text-phosphor tabular-nums">
        <span ref={ref}>{format(value)}</span>
      </dd>
    </div>
  );
}

/** A bedside monitor: readings on the left, what patients say on the right. */
export function Trust({ reviews, specialists, cities }: { reviews: Review[]; specialists: number; cities: number }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const still = useReducedMotion();
  const count = reviews.length;
  const go = (step: number) => setIndex((i) => (i + step + count) % count);

  useEffect(() => {
    if (paused || still || count < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), 6500);
    return () => clearInterval(timer);
  }, [paused, still, count]);

  const review = reviews[index];
  const arrow = "flex size-12 items-center justify-center rounded-[6px] border hover:border-phosphor hover:text-phosphor";
  return (
    <section className="monitor chart-paper" aria-labelledby="trust-title">
      <div className="wrap grid gap-12 py-20 lg:grid-cols-[1fr_1.5fr] lg:gap-20 lg:py-28">
        <dl>
          <Reading value={10000} suffix="+" label="consultations" />
          <Reading value={98.4} decimals={1} suffix="%" label="patient satisfaction" />
          <Reading value={specialists} label={`verified specialists in ${cities} cities`} />
        </dl>
        <div className="flex flex-col" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
          <h2 id="trust-title" className="text-3xl font-semibold sm:text-4xl">
            What patients tell us afterwards
          </h2>
          {review && (
            <>
              <div className="relative mt-8 min-h-72 flex-1 sm:min-h-60" aria-live={paused ? "polite" : "off"}>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.figure key={review._id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.28 }}>
                    <Rating value={review.rating} />
                    <blockquote className="mt-4 font-heading text-[clamp(1.5rem,3vw,2.25rem)] leading-snug font-medium tracking-tight">“{review.comment}”</blockquote>
                    <figcaption className="mt-5 text-monitor-dim">
                      <span className="font-semibold text-monitor-ink">{review.patientName}</span>, after a visit with {review.doctorName}
                    </figcaption>
                  </motion.figure>
                </AnimatePresence>
              </div>
              <div className="mt-6 flex items-center gap-3">
                <button type="button" onClick={() => go(-1)} aria-label="Previous review" className={arrow}>
                  <ArrowLeft className="size-5" />
                </button>
                <button type="button" onClick={() => go(1)} aria-label="Next review" className={arrow}>
                  <ArrowRight className="size-5" />
                </button>
                <span className="ml-2 font-mono text-sm text-monitor-dim">
                  {index + 1} of {count}
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
