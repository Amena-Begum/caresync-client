import { MapPin, Video } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Rating, Verified } from "@/components/shared/bits";
import { buttonVariants } from "@/components/ui/button";
import { dayLabel, money, timeLabel } from "@/lib/format";
import type { Doctor } from "@/lib/types";
import { cn } from "@/lib/utils";
import { SaveButton } from "./save-button";

/** Shaped like a clinic ticket: who on top, when and how much below the tear line. */
export function DoctorCard({ doctor }: { doctor: Doctor }) {
  const href = `/specialists/${doctor._id}`;
  return (
    <article className="group flex h-full flex-col rounded-xl border bg-card transition-[border-color,translate] duration-200 hover:-translate-y-1 hover:border-primary">
      <div className="relative m-2 mb-0 aspect-[5/4] overflow-hidden rounded-[6px] bg-secondary">
        {doctor.image ? (
          <Image src={doctor.image} alt={`Portrait of ${doctor.name}`} fill sizes="(min-width:1024px) 25rem, (min-width:640px) 50vw, 100vw" className="object-cover object-top" unoptimized={!doctor.image.includes("images.unsplash.com")} />
        ) : (
          <span className="chart-paper absolute inset-0 flex items-center justify-center font-heading text-6xl font-bold text-primary/50">{doctor.name.replace(/^Dr\.?\s*/i, "")[0]}</span>
        )}
        <SaveButton doctorId={doctor._id} name={doctor.name} className="absolute top-2 right-2" />
      </div>
      <div className="flex flex-1 flex-col px-5 pt-4 pb-4">
        <div className="flex items-center justify-between gap-3">
          <Rating value={doctor.rating} count={doctor.reviewCount} />
          {doctor.isVerified && <Verified />}
        </div>
        <h3 className="mt-2 text-xl font-semibold">
          <Link href={href} className="hover:text-primary">
            {doctor.name}
          </Link>
        </h3>
        <p className="mt-1 text-[0.95rem] text-muted-foreground">
          {doctor.title}, {doctor.experienceYears} years
        </p>
        <p className="mt-3 flex items-start gap-2 text-[0.95rem]">
          <MapPin className="mt-1 size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span>
            {doctor.clinicName}, {doctor.city}
          </span>
        </p>
      </div>
      <div className="perforation mx-5" />
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <div className="min-w-0">
          <p className="font-mono text-lg font-semibold tracking-tight">{money(doctor.fee)}</p>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            {doctor.nextSlot === undefined ? (
              "per consultation"
            ) : doctor.nextSlot ? (
              <>
                {doctor.nextSlot.mode === "Online" && <Video className="size-3.5" aria-label="Online" />}
                {dayLabel(doctor.nextSlot.date)}, {timeLabel(doctor.nextSlot.startTime)}
              </>
            ) : (
              "No open time yet"
            )}
          </p>
        </div>
        <Link href={href} className={cn(buttonVariants({ size: "sm" }), "h-11")}>
          Book visit
        </Link>
      </div>
    </article>
  );
}
