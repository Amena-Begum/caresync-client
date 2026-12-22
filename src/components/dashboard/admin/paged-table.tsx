"use client";

import { Choices, DataTable, LoadError, SearchBox, TableSkeleton, type Column } from "@/components/dashboard/ui";
import { EmptyState } from "@/components/shared/bits";
import { Pagination } from "@/components/shared/pagination";
import type { usePaged } from "@/hooks/use-paged";
import { plural } from "@/lib/format";

/** Search, filter, table and pages in the same arrangement on every admin screen. */
export function PagedTable<T extends { _id: string }>({ list, columns, caption, noun, placeholder, filters }: { list: ReturnType<typeof usePaged<T>>; columns: Column<T>[]; caption: string; noun: string; placeholder: string; filters?: { value: string; label: string }[] }) {
  const { data, loading, error, reload, query } = list;
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        {filters ? <Choices label={`Filter ${caption.toLowerCase()}`} value={query.filter} options={filters} onChange={list.setFilter} /> : <span />}
        <SearchBox onSearch={list.setSearch} placeholder={placeholder} />
      </div>
      {loading ? (
        <TableSkeleton rows={6} />
      ) : !data ? (
        <LoadError message={error ?? "Could not load this list."} retry={reload} />
      ) : data.data.length === 0 ? (
        <EmptyState title="Nothing matches">Try another filter or search term.</EmptyState>
      ) : (
        <>
          <DataTable rows={data.data} columns={columns} caption={caption} />
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">{plural(data.meta.total, noun)}</p>
            <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onPage={list.setPage} />
          </div>
        </>
      )}
    </>
  );
}
