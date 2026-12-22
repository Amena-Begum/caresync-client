"use client";

import { motion } from "motion/react";
import { ecgPath } from "@/lib/ecg";

export const STEPS = [
  { title: "Find Doctor", text: "Search by department, condition, city or fee. Or describe your symptoms and let the assistant point the way." },
  { title: "Pick Slot", text: "You only see times that are really open. The moment you choose one, we hold it for you for 20 minutes." },
  { title: "Instant Payment", text: "Pay by card, bKash or Nagad through SSLCommerz. The fee you saw is the fee you pay." },
  { title: "Get Consultation", text: "Join by video or walk in. Your prescription and notes are in your account when the visit ends." },
];

/** Four steps on one strip: the line passes through a beat for each of them. */
export function Steps() {
  return (
    // The wrapper is watched, not the line: a fully clipped element never counts as in view
    <motion.div initial="hidden" whileInView="drawn" viewport={{ once: true, amount: 0.4 }}>
      <motion.svg viewBox="0 0 1200 90" preserveAspectRatio="none" className="hidden h-24 w-full lg:block" aria-hidden variants={{ hidden: { clipPath: "inset(0 100% 0 0)" }, drawn: { clipPath: "inset(0 0% 0 0)" } }} transition={{ duration: 2.2, ease: "easeInOut" }}>
        <path d={ecgPath([0.7, 0.8, 0.9, 1], 300, 70, 62)} className="trace" />
      </motion.svg>
      <ol className="grid gap-x-8 gap-y-8 border-l-2 border-primary pl-6 lg:grid-cols-4 lg:border-0 lg:pl-0">
        {STEPS.map((s, i) => (
          <li key={s.title} className="lg:pr-4 lg:text-center">
            <h3 className="text-2xl font-semibold">
              <span className="text-primary">{i + 1}.</span> {s.title}
            </h3>
            <p className="mt-2 text-muted-foreground">{s.text}</p>
          </li>
        ))}
      </ol>
    </motion.div>
  );
}
