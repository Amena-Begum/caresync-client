"use client";

import { RotateCcw, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Department } from "@/lib/types";

export interface FilterValues {
  search: string;
  department: string;
  location: string;
  minFee: string;
  maxFee: string;
  mode: string;
  sort: string;
}

/** Every filter lives in the URL, so results can be shared and survive a reload. */
export function DoctorFilters({ values, departments, cities }: { values: FilterValues; departments: Department[]; cities: string[] }) {
  const router = useRouter();
  const [form, setForm] = useState(values);
  const [applied, setApplied] = useState(values);
  const [pending, start] = useTransition();
  const label = "mb-1.5 block text-sm font-semibold";

  // When the URL changes, take over only the fields that changed, so text still being typed is not lost
  const changed = Object.entries(values).filter(([k, v]) => applied[k as keyof FilterValues] !== v);
  if (changed.length) {
    setApplied(values);
    setForm({ ...form, ...Object.fromEntries(changed) });
  }

  function go(next: FilterValues) {
    if (next.minFee && next.maxFee && Number(next.minFee) > Number(next.maxFee)) {
      toast.error("The minimum fee is higher than the maximum fee.");
      return;
    }
    const q = new URLSearchParams(Object.entries(next).filter(([k, v]) => v.trim() && !(k === "sort" && v === "rating")).map(([k, v]) => [k, v.trim()]));
    start(() => router.push(`/specialists${q.size ? `?${q}` : ""}`, { scroll: false }));
  }
  // Dropdowns apply at once; text and fee fields wait for the button or Enter
  const choose = (key: keyof FilterValues) => (e: React.ChangeEvent<HTMLSelectElement>) => {
    const next = { ...form, [key]: e.target.value };
    setForm(next);
    go(next);
  };
  const type = (key: keyof FilterValues) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value });

  return (
    <form
      role="search"
      aria-busy={pending}
      onSubmit={(e) => {
        e.preventDefault();
        go(form);
      }}
      className="grid grid-cols-2 gap-4 rounded-xl border bg-card p-5 lg:grid-cols-12"
    >
      <label className="col-span-2 lg:col-span-5">
        <span className={label}>Doctor, condition or clinic</span>
        <input className="field" value={form.search} onChange={type("search")} placeholder="Try migraine or Dr. Farhana" maxLength={80} />
      </label>
      <label className="col-span-2 sm:col-span-1 lg:col-span-4">
        <span className={label}>Department</span>
        <select className="field" value={form.department} onChange={choose("department")}>
          <option value="">All departments</option>
          {departments.map((d) => (
            <option key={d.slug} value={d.slug}>
              {d.name}
            </option>
          ))}
        </select>
      </label>
      <label className="col-span-2 sm:col-span-1 lg:col-span-3">
        <span className={label}>City</span>
        <select className="field" value={form.location} onChange={choose("location")}>
          <option value="">Any city</option>
          {[...new Set([...cities, ...(form.location ? [form.location] : [])])].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label className="lg:col-span-2">
        <span className={label}>Min fee (৳)</span>
        <input className="field" type="number" inputMode="numeric" min={0} step={100} value={form.minFee} onChange={type("minFee")} placeholder="0" />
      </label>
      <label className="lg:col-span-2">
        <span className={label}>Max fee (৳)</span>
        <input className="field" type="number" inputMode="numeric" min={0} step={100} value={form.maxFee} onChange={type("maxFee")} placeholder="2000" />
      </label>
      <label className="lg:col-span-2">
        <span className={label}>Visit type</span>
        <select className="field" value={form.mode} onChange={choose("mode")}>
          <option value="">Any</option>
          <option>Online</option>
          <option>In-Person</option>
        </select>
      </label>
      <label className="lg:col-span-3">
        <span className={label}>Sort by</span>
        <select className="field" value={form.sort} onChange={choose("sort")}>
          <option value="rating">Top rated</option>
          <option value="fee-asc">Lowest fee</option>
          <option value="fee-desc">Highest fee</option>
          <option value="experience">Most experienced</option>
        </select>
      </label>
      <div className="col-span-2 flex items-end gap-2 lg:col-span-3">
        <Button type="submit" className="flex-1" disabled={pending}>
          <Search /> {pending ? "Searching…" : "Search"}
        </Button>
        <Button
          type="button"
          variant="outline"
          aria-label="Clear all filters"
          title="Clear all filters"
          onClick={() => {
            const empty = { search: "", department: "", location: "", minFee: "", maxFee: "", mode: "", sort: "rating" };
            setForm(empty);
            go(empty);
          }}
        >
          <RotateCcw />
        </Button>
      </div>
    </form>
  );
}
