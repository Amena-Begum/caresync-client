import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BookingPanel } from "@/components/booking/booking-panel";
import { SaveButton } from "@/components/doctors/save-button";
import { Rating, Verified, Waveform } from "@/components/shared/bits";
import { buttonVariants } from "@/components/ui/button";
import { money, stamp } from "@/lib/format";
import { serverApi, ServerApiError } from "@/lib/server-api";
import { getSession, roleOf } from "@/lib/session";
import type { Department, Doctor, Review, Slot } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Detail {
  doctor: Doctor;
  slots: Slot[];
  reviews: Review[];
  department: Pick<Department, "name" | "slug"> | null;
}

const load = cache(async (id: string) => {
  try {
    return (await serverApi<{ data: Detail }>(`/api/doctors/${encodeURIComponent(id)}`)).data;
  } catch (err) {
    if (err instanceof ServerApiError && (err.status === 404 || err.status === 400)) notFound();
    throw err;
  }
});

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { doctor } = await load((await params).id);
  return { title: `${doctor.name}, ${doctor.title}`, description: doctor.bio?.slice(0, 155) };
}

export default async function DoctorPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ slot?: string }> }) {
  const [{ doctor, slots, reviews, department }, { slot }, session] = await Promise.all([load((await params).id), searchParams, getSession()]);
  const facts = [
    ["Consultation fee", money(doctor.fee)],
    ["Experience", `${doctor.experienceYears} years`],
    ["Registration", doctor.licenseNumber],
    ["Speaks", doctor.languages.join(", ") || "Bangla"],
  ];

  return (
    <div className="wrap grid gap-10 py-10 *:min-w-0 lg:grid-cols-[1fr_27rem] lg:gap-14 lg:py-14">
      <div className="min-w-0">
        <div className="grid gap-6 sm:grid-cols-[15rem_1fr] sm:gap-8">
          <div className="relative aspect-[4/5] w-full max-w-60 overflow-hidden rounded-xl border bg-secondary">
            {doctor.image && <Image src={doctor.image} alt={`Portrait of ${doctor.name}`} fill priority sizes="15rem" className="object-cover object-top" unoptimized={!doctor.image.includes("images.unsplash.com")} />}
          </div>
          <div className="flex flex-col">
            <h1 className="text-[clamp(2.25rem,5vw,3.5rem)] font-bold">{doctor.name}</h1>
            <p className="mt-2 text-xl text-muted-foreground">{doctor.title}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              <Rating value={doctor.rating} count={doctor.reviewCount} />
              {doctor.isVerified && <Verified />}
              {department && <span className="text-sm">{department.name}</span>}
            </div>
            <p className="mt-4">
              {doctor.clinicName}
              <span className="block text-muted-foreground">{[doctor.address, doctor.city].filter(Boolean).join(", ")}</span>
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a href="#book" className={cn(buttonVariants(), "lg:hidden")}>
                Book a time
              </a>
              <SaveButton doctorId={doctor._id} name={doctor.name} withLabel />
            </div>
          </div>
        </div>

        <Waveform slug={doctor.department} className="mt-8 h-14" />

        <dl className="grid grid-cols-2 gap-x-6 border-t sm:grid-cols-4">
          {facts.map(([k, v]) => (
            <div key={k} className="border-b py-4">
              <dt className="text-sm text-muted-foreground">{k}</dt>
              <dd className="mt-0.5 font-semibold">{v}</dd>
            </div>
          ))}
        </dl>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold">About the practice</h2>
          <p className="mt-3 max-w-[65ch] text-lg">{doctor.bio || "This specialist has not written an introduction yet."}</p>
        </section>

        <div className="mt-10 grid gap-8 sm:grid-cols-2">
          <section>
            <h2 className="text-xl font-semibold">Qualifications</h2>
            <ul className="mt-3 divide-y border-y">
              {doctor.qualifications.map((q) => (
                <li key={q} className="py-2.5">
                  {q}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="text-xl font-semibold">Often treats</h2>
            <ul className="mt-3 divide-y border-y">
              {doctor.conditions.map((c) => (
                <li key={c} className="py-2.5 first-letter:uppercase">
                  {c}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="mt-12">
          <h2 className="text-2xl font-semibold">Patient reviews</h2>
          {reviews.length ? (
            <ul className="mt-4 divide-y border-y">
              {reviews.map((r) => (
                <li key={r._id} className="py-5">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-semibold">{r.patientName}</span>
                    <Rating value={r.rating} />
                  </div>
                  <p className="mt-1.5 max-w-[65ch]">{r.comment}</p>
                  <p className="mt-1.5 text-sm text-muted-foreground">{stamp(r.createdAt, false)}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-muted-foreground">No reviews yet. Patients can leave one after a completed visit.</p>
          )}
        </section>
      </div>

      <aside id="book" className="scroll-mt-24 lg:sticky lg:top-28 lg:self-start">
        <BookingPanel slots={slots} role={session ? roleOf(session.user) : null} phone={session?.user.phone ?? ""} initialSlot={slot} place={`${doctor.clinicName}, ${doctor.city}`} />
      </aside>
    </div>
  );
}
