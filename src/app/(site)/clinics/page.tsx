import { Clock, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { DepartmentGrid } from "@/components/home/departments";
import { PageIntro } from "@/components/shared/bits";
import { buttonVariants } from "@/components/ui/button";
import { serverApiSafe } from "@/lib/server-api";
import type { Clinic, Department } from "@/lib/types";

export const metadata: Metadata = { title: "Clinics & Departments", description: "Medical departments on CareSync and the partner hospitals, clinics and diagnostic centers behind them." };

export default async function ClinicsPage() {
  const [departments, clinics] = await Promise.all([
    serverApiSafe<{ data: Department[] }>("/api/departments", { data: [] }, 60),
    serverApiSafe<{ data: Clinic[] }>("/api/clinics", { data: [] }, 300),
  ]);
  const names = Object.fromEntries(departments.data.map((d) => [d.slug, d.name]));
  const cities = [...new Set(clinics.data.map((c) => c.city))];
  return (
    <div className="wrap py-12 lg:py-16">
      <PageIntro title="Clinics and departments">Choose the kind of care first, or start from a hospital near you.</PageIntro>
      <div className="mt-10">
        <DepartmentGrid departments={departments.data} />
      </div>
      <h2 className="mt-20 text-[clamp(2rem,4vw,3rem)] font-bold">Partner centers by city</h2>
      <div className="mt-8 divide-y border-y">
        {cities.map((city) => (
          <section key={city} className="grid gap-6 py-10 lg:grid-cols-[14rem_1fr]">
            <div>
              <h3 className="text-3xl font-semibold">{city}</h3>
              <Link href={`/specialists?location=${encodeURIComponent(city)}`} className="mt-2 inline-block py-1 font-semibold text-primary underline underline-offset-4">
                Doctors in {city}
              </Link>
            </div>
            <ul className="grid gap-5 md:grid-cols-2">
              {clinics.data
                .filter((c) => c.city === city)
                .map((c) => (
                  <li key={c._id} className="flex flex-col rounded-xl border bg-card p-6">
                    <p className="text-sm text-muted-foreground">{c.kind}</p>
                    <h4 className="mt-1 text-xl font-semibold">{c.name}</h4>
                    <ul className="mt-4 space-y-2 text-[0.95rem]">
                      <li className="flex gap-2.5">
                        <MapPin className="mt-1 size-4 shrink-0 text-muted-foreground" /> {c.address}
                      </li>
                      <li className="flex gap-2.5">
                        <Clock className="mt-1 size-4 shrink-0 text-muted-foreground" /> {c.hours}
                      </li>
                      <li className="flex gap-2.5">
                        <Phone className="mt-1 size-4 shrink-0 text-muted-foreground" />
                        <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="hover:text-primary">
                          {c.phone}
                        </a>
                      </li>
                    </ul>
                    <p className="mt-4 text-[0.95rem] text-muted-foreground">{c.services.join(", ")}</p>
                    {c.departments.length > 0 && (
                      <div className="mt-auto flex flex-wrap gap-2 pt-5">
                        {c.departments.map((d) => (
                          <Link key={d} href={`/specialists?department=${d}&location=${encodeURIComponent(c.city)}`} className={buttonVariants({ variant: "soft", size: "sm" })}>
                            {names[d] ?? d}
                          </Link>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
