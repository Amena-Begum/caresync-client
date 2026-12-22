import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DoctorCard } from "@/components/doctors/doctor-card";
import { DoctorFilters, type FilterValues } from "@/components/doctors/filters";
import { EmptyState, PageIntro } from "@/components/shared/bits";
import { Pagination } from "@/components/shared/pagination";
import { buttonVariants } from "@/components/ui/button";
import { plural } from "@/lib/format";
import { serverApi, serverApiSafe } from "@/lib/server-api";
import type { Department, Doctor, Paged } from "@/lib/types";

export const metadata: Metadata = { title: "Find Specialists", description: "Search verified specialists by department, condition, city and consultation fee, and book an open time." };

const KEYS = ["search", "department", "location", "minFee", "maxFee", "mode", "sort"] as const;

export default async function SpecialistsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const one = (k: string) => String((Array.isArray(params[k]) ? params[k]?.[0] : params[k]) ?? "");
  const values = Object.fromEntries(KEYS.map((k) => [k, one(k)])) as unknown as FilterValues;
  // A hand-typed link such as ?minFee=abc should not break the page
  if (!(Number(values.minFee) >= 0)) values.minFee = "";
  if (!(Number(values.maxFee) >= 0)) values.maxFee = "";
  const query = new URLSearchParams(Object.entries(values).filter(([, v]) => v));
  const page = Math.max(1, Number.parseInt(one("page"), 10) || 1);

  const [result, departments, home] = await Promise.all([
    serverApi<Paged<Doctor>>(`/api/doctors?${new URLSearchParams({ ...Object.fromEntries(query), page: String(page), limit: "6" })}`),
    serverApiSafe<{ data: Department[] }>("/api/departments", { data: [] }, 60),
    serverApiSafe<{ data: { stats: { cities: string[] } } }>("/api/home", { data: { stats: { cities: [] } } }, 60),
  ]);
  const { data: doctors, meta } = result;
  const href = (p: number) => {
    const q = new URLSearchParams(query);
    if (p > 1) q.set("page", String(p));
    return `/specialists${q.size ? `?${q}` : ""}`;
  };

  if (meta.total > 0 && page > meta.totalPages) redirect(href(meta.totalPages));

  return (
    <div className="wrap py-12 lg:py-16">
      <PageIntro title="Find a specialist">Every doctor here has passed a license check. Filter by what matters to you, then pick a time.</PageIntro>
      <div className="mt-8">
        <DoctorFilters values={{ ...values, sort: values.sort || "rating" }} departments={departments.data} cities={home.data.stats.cities} />
      </div>
      <p className="mt-8 mb-4 flex flex-wrap justify-between gap-2 text-muted-foreground" role="status">
        <span>
          <strong className="text-foreground">{plural(meta.total, "specialist")}</strong> found
        </span>
        {meta.totalPages > 1 && (
          <span>
            Page {meta.page} of {meta.totalPages}
          </span>
        )}
      </p>
      {doctors.length ? (
        <>
        <h2 className="sr-only">Results</h2>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((d) => (
            <li key={d._id}>
              <DoctorCard doctor={d} />
            </li>
          ))}
        </ul>
        </>
      ) : (
        <EmptyState
          title="No specialist matches this search"
          action={
            <Link href="/specialists" className={buttonVariants()}>
              Show all specialists
            </Link>
          }
        >
          Try a wider fee range or another city. You can also describe your symptoms to the AI Health Assistant.
        </EmptyState>
      )}
      <div className="mt-10">
        <Pagination page={meta.page} totalPages={meta.totalPages} href={href} />
      </div>
    </div>
  );
}
