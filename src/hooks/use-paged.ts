"use client";

import { useCallback, useState } from "react";
import type { Paged } from "@/lib/types";
import { useApi } from "./use-api";

/** Server-side search, filter and paging for the admin tables. */
export function usePaged<T>(path: string, filterName = "status") {
  const [query, setQuery] = useState({ search: "", filter: "", page: 1 });
  const params = new URLSearchParams({ page: String(query.page), limit: "10", ...(query.search && { search: query.search }), ...(query.filter && { [filterName]: query.filter }) });
  const result = useApi<Paged<T>>(`${path}?${params}`);
  return {
    ...result,
    query,
    setSearch: useCallback((search: string) => setQuery((q) => (q.search === search ? q : { ...q, search, page: 1 })), []),
    setFilter: useCallback((filter: string) => setQuery((q) => ({ ...q, filter, page: 1 })), []),
    setPage: useCallback((page: number) => setQuery((q) => ({ ...q, page })), []),
  };
}
