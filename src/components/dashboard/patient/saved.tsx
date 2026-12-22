"use client";

import Link from "next/link";
import { useEffect } from "react";
import { LoadError, PageTitle, TableSkeleton } from "@/components/dashboard/ui";
import { DoctorCard } from "@/components/doctors/doctor-card";
import { rememberSaved } from "@/components/doctors/save-button";
import { EmptyState } from "@/components/shared/bits";
import { buttonVariants } from "@/components/ui/button";
import { useApi } from "@/hooks/use-api";
import type { Doctor } from "@/lib/types";

export function SavedSpecialists() {
  const { data, loading, error, reload } = useApi<{ data: Doctor[] }>("/api/users/saved");
  useEffect(() => {
    if (data) rememberSaved(data.data.map((d) => d._id));
  }, [data]);
  return (
    <>
      <PageTitle title="Saved specialists" text="Doctors you bookmarked, ready for a quick booking." />
      {loading ? (
        <TableSkeleton />
      ) : !data ? (
        <LoadError message={error ?? "Could not load your list."} retry={reload} />
      ) : data.data.length === 0 ? (
        <EmptyState title="No saved specialists" action={<Link href="/specialists" className={buttonVariants()}>Browse specialists</Link>}>
          Tap the bookmark on any doctor to keep them here.
        </EmptyState>
      ) : (
        <>
        <h2 className="sr-only">Your specialists</h2>
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {data.data.map((d) => (
            <li key={d._id}>
              <DoctorCard doctor={d} />
            </li>
          ))}
        </ul>
        </>
      )}
    </>
  );
}
