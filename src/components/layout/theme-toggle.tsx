"use client";

import { MonitorDot, StickyNote } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

/** Light is chart paper, dark is a bedside monitor. next-themes keeps the choice between visits. */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label="Switch between light and dark theme"
      title="Switch theme"
      className={cn("inline-flex size-11 items-center justify-center rounded-[6px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground", className)}
    >
      <MonitorDot className="size-5 dark:hidden" />
      <StickyNote className="hidden size-5 dark:block" />
    </button>
  );
}
