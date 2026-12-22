"use client";

import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";

/** Runs one API change with a busy flag and toasts. Resolves to true when it worked. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const sending = useRef(false); // state updates too late to stop a fast double click
  const run = useCallback(async (path: string, method: "POST" | "PATCH" | "PUT" | "DELETE", body?: unknown) => {
    if (sending.current) return false;
    sending.current = true;
    setBusy(true);
    try {
      const res = await api<{ message?: string }>(path, { method, body });
      if (res.message) toast.success(res.message);
      return true;
    } catch (err) {
      toast.error(errorMessage(err));
      return false;
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }, []);
  return { busy, run };
}
