"use client";

import { Bookmark } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

// Saved ids are loaded once and shared by every card on the page
let saved: Set<string> | null = null;
let loading = false;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const update = (next: Set<string> | null) => {
  saved = next;
  listeners.forEach((fn) => fn());
};

/** Lets a page that already holds the saved list fill the store, so its bookmarks are right from the first paint. */
export const rememberSaved = (ids: string[]) => update(new Set(ids));

export function SaveButton({ doctorId, name, withLabel = false, className }: { doctorId: string; name: string; withLabel?: boolean; className?: string }) {
  const router = useRouter();
  const { data: session } = useSession();
  const role = session ? ((session.user as { role?: string }).role ?? "patient") : null;
  const ids = useSyncExternalStore(subscribe, () => saved, () => null);
  const isSaved = role === "patient" && Boolean(ids?.has(doctorId));

  useEffect(() => {
    if (role !== "patient" || saved || loading) return;
    loading = true;
    api<{ ids: string[] }>("/api/users/saved")
      .then((r) => saved ?? update(new Set(r.ids)))
      .catch(() => {})
      .finally(() => {
        loading = false;
      });
  }, [role]);

  if (role === "operator" || role === "admin") return null;

  async function toggle() {
    if (!session) {
      toast.info("Log in as a patient to save specialists.");
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      return;
    }
    const before = new Set(saved ?? []);
    const next = new Set(before);
    if (isSaved) next.delete(doctorId);
    else next.add(doctorId);
    update(next);
    try {
      const res = await api<{ message: string }>(`/api/users/saved/${doctorId}`, { method: isSaved ? "DELETE" : "PUT" });
      toast.success(res.message);
    } catch (err) {
      update(before);
      toast.error(errorMessage(err));
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={isSaved}
      aria-label={isSaved ? `Remove ${name} from saved specialists` : `Save ${name}`}
      className={cn("inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-[6px] border border-border bg-card px-3 text-sm font-semibold hover:border-primary hover:text-primary", isSaved && "text-primary", className)}
    >
      <Bookmark className={cn("size-4.5", isSaved && "fill-current")} />
      {withLabel && (isSaved ? "Saved" : "Save")}
    </button>
  );
}
