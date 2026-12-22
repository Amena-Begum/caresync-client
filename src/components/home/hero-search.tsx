"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const line = "min-w-0 border-0 border-b-2 border-primary/50 bg-transparent px-1 pb-0.5 font-heading font-semibold text-primary placeholder:font-medium placeholder:text-primary/55 focus:border-primary focus:outline-none";

/** Search written as a sentence, so there is nothing to decode. */
export function HeroSearch({ specialties, cities }: { specialties: string[]; cities: string[] }) {
  const router = useRouter();
  const [need, setNeed] = useState("");
  const [city, setCity] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = new URLSearchParams();
    if (need.trim()) q.set("search", need.trim());
    if (city.trim()) q.set("location", city.trim());
    router.push(`/specialists${q.size ? `?${q}` : ""}`);
  }

  return (
    <form onSubmit={submit} role="search" className="rounded-xl border bg-card p-5 sm:p-6">
      <div className="flex flex-col gap-4 text-xl leading-snug sm:text-2xl md:flex-row md:items-end">
        <label className="flex flex-1 items-end gap-2">
          <span className="shrink-0">I need help with</span>
          <input value={need} onChange={(e) => setNeed(e.target.value)} list="hero-specialties" placeholder="migraine" autoComplete="off" maxLength={80} className={`${line} w-full flex-1`} aria-label="Specialty, condition or doctor" />
        </label>
        <label className="flex items-end gap-2 md:w-56">
          <span className="shrink-0">in</span>
          <input value={city} onChange={(e) => setCity(e.target.value)} list="hero-cities" placeholder="any city" autoComplete="off" maxLength={60} className={`${line} w-full flex-1`} aria-label="City" />
        </label>
        <Button type="submit" size="lg">
          Find a doctor <ArrowRight />
        </Button>
      </div>
      <datalist id="hero-specialties">
        {specialties.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
      <datalist id="hero-cities">
        {cities.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
    </form>
  );
}
