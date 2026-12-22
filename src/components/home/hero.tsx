"use client";

import { motion } from "motion/react";
import Link from "next/link";
import type { HeroSlot } from "@/lib/types";
import { HeroSearch } from "./hero-search";
import { HeroStrip } from "./hero-strip";

export function Hero({ slots, specialties, cities }: { slots: HeroSlot[]; specialties: string[]; cities: string[] }) {
  const rise = (delay: number) => ({ initial: { y: 18 }, animate: { y: 0 }, transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] as const } });
  return (
    <section className="pt-10 sm:pt-14">
      <div className="wrap">
        <motion.h1 {...rise(0)} className="max-w-[17ch] text-[clamp(2.6rem,7vw,5.5rem)] leading-[0.98] font-bold tracking-[-0.045em]">
          Every peak is a doctor who is free to see you.
        </motion.h1>
        <motion.p {...rise(0.05)} className="mt-5 max-w-[56ch] text-lg text-muted-foreground sm:text-xl">
          The chart below is our live schedule. Tap a beat to book that time, or tell us what you need. Not sure who to see?{" "}
          <Link href="/ai-assistant" className="font-semibold text-primary underline underline-offset-4">
            Ask the AI Health Assistant
          </Link>
          .
        </motion.p>
        <motion.div {...rise(0.1)} className="mt-8 mb-10">
          <HeroSearch specialties={specialties} cities={cities} />
        </motion.div>
      </div>
      {slots.length > 1 && <HeroStrip slots={slots} />}
    </section>
  );
}
