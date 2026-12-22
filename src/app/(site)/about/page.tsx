import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageIntro } from "@/components/shared/bits";
import { buttonVariants } from "@/components/ui/button";
import { serverApiSafe } from "@/lib/server-api";
import type { Clinic, Doctor } from "@/lib/types";

export const metadata: Metadata = { title: "About Us", description: "Why CareSync exists, who advises us and the clinical standards every doctor on the platform agrees to." };

const STANDARDS = [
  ["License first", "No doctor is listed before an admin has checked the BMDC registration number against the uploaded certificate."],
  ["Clear prices", "The fee is shown before you choose a time, and it is the full amount you pay."],
  ["Written follow-up", "Diagnosis, medicines and advice are written down for every completed visit, so nothing depends on memory."],
  ["Private by default", "Symptoms and notes are visible to you and the doctor you booked. Admins see bookings, not medical details."],
  ["AI with limits", "The assistant suggests a department. It never diagnoses, never prescribes and sends emergencies to 999."],
];
const ADVISES: Record<string, string> = {
  cardiology: "Advises on heart care",
  neurology: "Advises on brain and nerve care",
  pediatrics: "Advises on child health",
  dermatology: "Advises on skin care",
  orthopedics: "Advises on bone and joint care",
  "general-medicine": "Advises on primary care and referrals",
};

export default async function AboutPage() {
  const [home, clinics] = await Promise.all([
    serverApiSafe<{ data: Doctor[] }>("/api/doctors?sort=experience&limit=4", { data: [] }, 300),
    serverApiSafe<{ data: Clinic[] }>("/api/clinics", { data: [] }, 300),
  ]);
  return (
    <>
      <div className="wrap py-12 lg:py-16">
        <PageIntro title="Good care should not depend on who you know">
          In much of Bangladesh, finding the right specialist still means asking a relative, calling a chamber and waiting in line. CareSync puts verified doctors, open times and fees in one place.
        </PageIntro>
        <div className="mt-14 grid gap-10 border-t pt-10 md:grid-cols-2">
          <section>
            <h2 className="text-3xl font-semibold">Our vision</h2>
            <p className="mt-3 max-w-[52ch] text-lg">A country where a farmer in Rajshahi and a banker in Gulshan reach the same specialist with the same three taps.</p>
          </section>
          <section>
            <h2 className="text-3xl font-semibold">Our mission</h2>
            <p className="mt-3 max-w-[52ch] text-lg">To keep patient and doctor in sync: honest schedules, secure payment, organised records and guidance that knows its limits.</p>
          </section>
        </div>
      </div>
      <section className="border-y bg-secondary/50 py-20">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <h2 className="text-4xl font-bold">Core clinical standards</h2>
          <dl className="divide-y border-y">
            {STANDARDS.map(([k, v]) => (
              <div key={k} className="grid gap-1 py-5 sm:grid-cols-[12rem_1fr]">
                <dt className="font-heading text-xl font-semibold">{k}</dt>
                <dd className="text-muted-foreground">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <section className="wrap py-20">
        <h2 className="text-4xl font-bold">Healthcare advisory team</h2>
        <p className="mt-3 max-w-[56ch] text-muted-foreground">Our most experienced doctors review how the platform works and what the assistant is allowed to say.</p>
        <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
          {home.data.map((d) => (
            <li key={d._id}>
              <Link href={`/specialists/${d._id}`} className="group block">
                <span className="relative block aspect-[4/5] overflow-hidden rounded-xl border bg-secondary">
                  {d.image && <Image src={d.image} alt={`Portrait of ${d.name}`} fill sizes="(min-width:1024px) 18rem, 50vw" className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />}
                </span>
                <span className="mt-4 block font-heading text-xl font-semibold group-hover:text-primary">{d.name}</span>
                <span className="block text-muted-foreground">{ADVISES[d.department] ?? d.title}</span>
                <span className="block text-sm text-muted-foreground">{d.experienceYears} years in practice</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="monitor chart-paper">
        <div className="wrap py-20">
          <h2 className="text-4xl font-bold">Partner medical centers</h2>
          <ul className="mt-8 grid gap-x-10 sm:grid-cols-2">
            {clinics.data.map((c) => (
              <li key={c._id} className="flex items-baseline justify-between gap-4 border-t py-4">
                <span className="font-heading text-xl font-semibold">{c.name}</span>
                <span className="shrink-0 text-monitor-dim">{c.city}</span>
              </li>
            ))}
          </ul>
          <Link href="/clinics" className={`${buttonVariants({ variant: "phosphor" })} mt-8`}>
            See addresses and services
          </Link>
        </div>
      </section>
    </>
  );
}
