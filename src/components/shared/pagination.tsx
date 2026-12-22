import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Works with links (public pages) or with a callback (dashboard tables). */
export function Pagination({ page, totalPages, href, onPage }: { page: number; totalPages: number; href?: (page: number) => string; onPage?: (page: number) => void }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1);
  const item = (target: number, children: React.ReactNode, label: string, disabled = false, current = false) => {
    const cls = cn(buttonVariants({ variant: current ? "default" : "outline", size: "sm" }), "h-11 min-w-11 px-3", disabled && "pointer-events-none opacity-45");
    if (href)
      return (
        <Link href={href(target)} aria-label={label} aria-current={current ? "page" : undefined} aria-disabled={disabled || undefined} tabIndex={disabled ? -1 : undefined} className={cls}>
          {children}
        </Link>
      );
    return (
      <button type="button" onClick={() => onPage?.(target)} aria-label={label} aria-current={current ? "page" : undefined} disabled={disabled} className={cls}>
        {children}
      </button>
    );
  };
  return (
    <nav aria-label="Pages">
      <ul className="flex flex-wrap items-center justify-center gap-2">
        <li>{item(page - 1, <ChevronLeft />, "Previous page", page <= 1)}</li>
        {pages.map((p, i) => (
          <li key={p} className="flex items-center gap-2">
            {i > 0 && p - pages[i - 1] > 1 && <span className="text-muted-foreground">…</span>}
            {item(p, p, `Page ${p}`, false, p === page)}
          </li>
        ))}
        <li>{item(page + 1, <ChevronRight />, "Next page", page >= totalPages)}</li>
      </ul>
    </nav>
  );
}
