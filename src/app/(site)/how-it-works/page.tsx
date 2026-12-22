import type { Metadata } from "next";
import Link from "next/link";
import { Steps } from "@/components/home/steps";
import { PageIntro } from "@/components/shared/bits";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "How It Works", description: "How booking, payment, video visits and prescriptions work on CareSync." };

const QUESTIONS = [
  ["What happens to my time while I pay?", "The moment you confirm, the slot is held for you for 20 minutes and nobody else can take it. If you do not pay in that time it opens again for other patients."],
  ["Can two people book the same slot?", "No. The system checks for a confirmed booking before it saves yours, and the database itself refuses a second one for the same doctor, date and time."],
  ["Can I cancel?", "You can cancel a pending appointment from your dashboard at any time, and the slot opens again at once. For a confirmed and paid visit, please contact support."],
  ["How does a video visit work?", "After payment, a Join button appears next to your appointment. It opens a private video room in your browser. There is nothing to install on a computer."],
  ["Where do I find my prescription?", "Open the appointment in your dashboard. When the doctor issues a prescription or notes, you can read them there and download them as PDF files."],
  ["Is the AI assistant a doctor?", "No. It helps you choose a department and tells you when something sounds urgent. Only a doctor can diagnose and treat you."],
];

const DOCTORS = [
  ["Apply", "Register as a doctor with your BMDC number, clinic and fee, then upload your certificate."],
  ["Get verified", "An admin compares your documents with the register and approves the profile."],
  ["Open your hours", "Add slots with a date, time, fee and visit type. Overlapping slots are refused."],
  ["See patients", "Read symptoms before the visit, issue prescriptions during it and follow your earnings after it."],
];

export default function HowItWorksPage() {
  return (
    <>
      <div className="wrap py-12 lg:py-16">
        <PageIntro title="How CareSync works">Four steps for patients. No phone queues and no surprise fees.</PageIntro>
        <div className="mt-14">
          <h2 className="sr-only">For patients</h2>
          <Steps />
        </div>
        <div className="mt-12 flex flex-wrap gap-3 lg:justify-center">
          <Link href="/specialists" className={buttonVariants({ size: "lg" })}>
            Find a specialist
          </Link>
          <Link href="/ai-assistant" className={buttonVariants({ size: "lg", variant: "outline" })}>
            Ask the AI assistant
          </Link>
        </div>
      </div>
      <section className="monitor chart-paper">
        <div className="wrap grid gap-10 py-20 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className="text-4xl font-bold">For doctors and clinics</h2>
            <p className="mt-3 max-w-[36ch] text-monitor-dim">You keep your own hours and set your own fee.</p>
            <Link href="/register?role=doctor" className={`${buttonVariants({ variant: "phosphor" })} mt-6`}>
              Apply as a doctor
            </Link>
          </div>
          <dl className="divide-y border-y">
            {DOCTORS.map(([k, v]) => (
              <div key={k} className="grid gap-1 py-5 sm:grid-cols-[12rem_1fr]">
                <dt className="font-heading text-xl font-semibold text-phosphor">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <section className="wrap grid gap-10 py-20 lg:grid-cols-[1fr_1.6fr]">
        <h2 className="text-4xl font-bold">Questions people ask first</h2>
        <div className="divide-y border-y">
          {QUESTIONS.map(([q, a]) => (
            <details key={q} className="group">
              <summary className="flex list-none items-center justify-between gap-4 py-5 text-lg font-semibold hover:text-primary [&::-webkit-details-marker]:hidden">
                {q}
                <span aria-hidden className="text-2xl leading-none font-normal text-primary transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="max-w-[65ch] pb-6 text-muted-foreground">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
