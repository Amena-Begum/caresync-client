"use client";

import { useCallback, useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/api";

interface State<T> {
  key: string | null;
  data: T | null;
  error: string | null;
}

/**
 * Loads data from the API with loading and error states, plus reload() for after mutations.
 * After the first load, reloads keep showing the previous data instead of a skeleton.
 */
export function useApi<T>(path: string | null) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<State<T>>({ key: null, data: null, error: null });
  const key = path ? `${path}#${version}` : null;

  useEffect(() => {
    if (!path || !key) return;
    const controller = new AbortController();
    api<T>(path, { signal: controller.signal })
      .then((json) => setState({ key, data: json, error: null }))
      .catch((err) => {
        if ((err as Error)?.name !== "AbortError") setState((s) => ({ key, data: s.data, error: errorMessage(err) }));
      });
    return () => controller.abort();
  }, [path, key]);

  const settled = state.key === key;
  const loading = Boolean(path) && !settled && (state.data === null || state.key?.split("#")[0] !== path);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const setData = useCallback((update: T | null | ((prev: T | null) => T | null)) => {
    setState((s) => ({ ...s, data: typeof update === "function" ? (update as (p: T | null) => T | null)(s.data) : update }));
  }, []);

  return {
    data: path ? state.data : null,
    error: settled ? state.error : null,
    loading,
    reload,
    setData,
  };
}
