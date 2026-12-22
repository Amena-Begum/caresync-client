"use client";

import { Loader2, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { STATUS_LABEL } from "@/lib/constants";
import type { AppointmentStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PageTitle({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
        {text && <p className="mt-2 max-w-[62ch] text-muted-foreground">{text}</p>}
      </div>
      {action}
    </div>
  );
}

const TONE = {
  good: "bg-good/12 text-good",
  warn: "bg-warn/12 text-warn",
  bad: "bg-destructive/10 text-destructive",
  info: "bg-accent text-accent-foreground",
  mute: "bg-muted text-muted-foreground",
};
export function Tag({ tone, children }: { tone: keyof typeof TONE; children: React.ReactNode }) {
  return <span className={cn("inline-flex items-center rounded-[3px] px-2 py-1 text-xs leading-none font-semibold whitespace-nowrap", TONE[tone])}>{children}</span>;
}
const STATUS_TONE: Record<AppointmentStatus, keyof typeof TONE> = { pending: "warn", confirmed: "info", "in-progress": "warn", completed: "good", cancelled: "bad" };
export const StatusTag = ({ status }: { status: AppointmentStatus }) => <Tag tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Tag>;
export const PaidTag = ({ status }: { status: "Paid" | "Unpaid" }) => <Tag tone={status === "Paid" ? "good" : "warn"}>{status}</Tag>;

export interface Column<T> {
  head: string;
  cell: (row: T) => React.ReactNode;
  className?: string;
  /** Hidden label on phones, where every row becomes a card */
  bare?: boolean;
}

/** Ten rows at a time for lists that arrive whole. */
export function useRows<T>(rows: T[], size = 10) {
  const [wanted, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(rows.length / size));
  const page = Math.min(wanted, totalPages);
  return { shown: rows.slice((page - 1) * size, page * size), pager: totalPages > 1 && <div className="mt-5"><Pagination page={page} totalPages={totalPages} onPage={setPage} /></div> };
}

/** A table on wide screens; on phones each row turns into a labelled card, so nothing scrolls sideways. */
export function DataTable<T extends { _id: string }>({ rows, columns, caption }: { rows: T[]; columns: Column<T>[]; caption: string }) {
  const { shown, pager } = useRows(rows);
  return (
    <>
    <div className="overflow-hidden rounded-xl border bg-card">
      <table className="block w-full text-[0.95rem] md:table">
        <caption className="sr-only">{caption}</caption>
        <thead className="hidden md:table-header-group">
          <tr className="border-b bg-secondary/60 text-left">
            {columns.map((c) => (
              <th key={c.head} scope="col" className={cn("px-4 py-3 text-sm font-semibold", c.className)}>
                {c.bare ? <span className="sr-only">{c.head}</span> : c.head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block divide-y md:table-row-group">
          {shown.map((row) => (
            <tr key={row._id} className="block p-4 md:table-row md:p-0">
              {columns.map((c) => (
                <td key={c.head} className={cn("flex items-start justify-between gap-4 py-1.5 md:table-cell md:px-4 md:py-3.5 md:align-middle", c.bare && "pt-3 md:pt-3.5", c.className)}>
                  {!c.bare && <span className="shrink-0 text-sm text-muted-foreground md:hidden">{c.head}</span>}
                  <div className={cn("min-w-0", c.bare ? "w-full" : "text-right md:text-left")}>{c.cell(row)}</div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {pager}
    </>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading" className="space-y-2">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  );
}

export function LoadError({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div role="alert" className="rounded-xl border border-destructive/40 p-8 text-center">
      <p className="font-semibold">{message}</p>
      <Button variant="outline" className="mt-4" onClick={retry}>
        Try again
      </Button>
    </div>
  );
}

/** Filter tabs as plain toggle buttons. */
export function Choices<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)} className={cn("min-h-11 rounded-[6px] border px-3.5 text-sm font-semibold", o.value === value ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary")}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Waits until typing stops before searching. */
export function SearchBox({ onSearch, placeholder }: { onSearch: (v: string) => void; placeholder: string }) {
  const [value, setValue] = useState<string | null>(null);
  useEffect(() => {
    if (value === null) return;
    const timer = setTimeout(() => onSearch(value.trim()), 350);
    return () => clearTimeout(timer);
  }, [value, onSearch]);
  return (
    <label className="relative block w-full sm:w-72">
      <span className="sr-only">{placeholder}</span>
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <input type="search" className="field pl-10" placeholder={placeholder} value={value ?? ""} onChange={(e) => setValue(e.target.value)} />
    </label>
  );
}

/** Replaces the browser's confirm() everywhere. */
export function ConfirmDialog({ open, title, text, action, danger = true, busy, onConfirm, onClose, children }: { open: boolean; title: string; text: string; action: string; danger?: boolean; busy: boolean; onConfirm: () => void; onClose: () => void; children?: React.ReactNode }) {
  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && !busy && onClose()}>
      <AlertDialogContent className="max-w-md! gap-0 p-6">
        <AlertDialogTitle className="text-xl font-semibold">{title}</AlertDialogTitle>
        <AlertDialogDescription className="mt-2 text-[0.95rem] text-muted-foreground">{text}</AlertDialogDescription>
        {children}
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Go back
          </Button>
          <Button onClick={onConfirm} disabled={busy} className={danger ? "bg-destructive text-white hover:bg-destructive/90 dark:text-black" : undefined}>
            {busy && <Loader2 className="animate-spin" />} {action}
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function Stat({ label, value, note }: { label: string; value: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div className="flex flex-col bg-monitor p-5">
      <dt className="text-sm text-monitor-dim">{label}</dt>
      <dd className="mt-1 font-heading text-[2.1rem] leading-tight font-bold tracking-tight text-phosphor">{value}</dd>
      {note && <dd className="text-sm text-monitor-dim">{note}</dd>}
    </div>
  );
}
/** Key figures shown like the vitals on a bedside screen. */
export const StatRow = ({ children }: { children: React.ReactNode }) => <dl className="monitor grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2 lg:grid-cols-4">{children}</dl>;
