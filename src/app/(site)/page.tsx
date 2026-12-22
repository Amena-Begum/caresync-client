import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { DoctorCard } from "@/components/doctors/doctor-card";
import { DepartmentGrid } from "@/components/home/departments";
import { Hero } from "@/components/home/hero";
import { Steps } from "@/components/home/steps";
import { Trust } from "@/components/home/trust";
import { buttonVariants } from "@/components/ui/button";
import { plural } from "@/lib/format";
import { serverApiSafe } from "@/lib/server-api";
import type { Department, Doctor, HeroSlot, Review } from "@/lib/types";

interface HomeData {
  featured: Doctor[];
  reviews: Review[];
  openSlots: HeroSlot[];
  stats: { specialists: number; cities: string[]; openSlots: number };
}

export default async function HomePage() {
  const [home, departments] = await Promise.all([
    serverApiSafe<{ data: HomeData }>("/api/home", { data: { featured: [], reviews: [], openSlots: [], stats: { specialists: 0, cities: [], openSlots: 0 } } }, 30),
    serverApiSafe<{ data: Department[] }>("/api/departments", { data: [] }, 60),
  ]);
  const { featured, reviews, openSlots, stats } = home.data;
  const specialties = [...departments.data.map((d) => d.name), ...departments.data.flatMap((d) => d.conditions)];

  return (
    <>
      <Hero slots={openSlots} specialties={specialties} cities={stats.cities} />

      <section className="wrap py-20 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="max-w-[20ch] text-[clamp(2rem,4vw,3.25rem)] font-bold">Start with the part that hurts</h2>
          <p className="max-w-[42ch] text-muted-foreground">Each department reads differently on a chart. Choose one to see its specialists and their next open times.</p>
        </div>
        <div className="mt-10">
          <DepartmentGrid departments={departments.data} />
        </div>
      </section>

      {featured.length > 0 && (
        <section className="border-t bg-secondary/50 py-20 lg:py-28">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <h2 className="text-[clamp(2rem,4vw,3.25rem)] font-bold">Highest rated by patients</h2>
                <p className="mt-3 text-muted-foreground">Verified specialists, ranked by reviews from completed visits.</p>
              </div>
              <Link href="/specialists" className={buttonVariants({ variant: "outline" })}>
                See all {plural(stats.specialists, "specialist")} <ArrowRight />
              </Link>
            </div>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {featured.map((d) => (
                <li key={d._id}>
                  <DoctorCard doctor={d} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="wrap py-20 lg:py-28">
        <h2 className="max-w-[22ch] text-[clamp(2rem,4vw,3.25rem)] font-bold">From symptom to consultation in four steps</h2>
        <div className="mt-12">
          <Steps />
        </div>
      </section>

      <Trust reviews={reviews} specialists={stats.specialists} cities={stats.cities.length} />
    </>
  );
}
