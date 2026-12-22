"use client";

import { Menu, X } from "lucide-react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";
import { NAV_LINKS } from "@/lib/constants";
import { ecgPath } from "@/lib/ecg";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu, type NavUser } from "./user-menu";

const TRACE = ecgPath([0.9, 0.6, 0.95, 0.7, 0.85, 0.65, 0.95, 0.75], 180, 13, 11);

export function Navbar({ user }: { user: NavUser | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  const clip = useTransform(progress, (v) => `inset(0 ${(1 - v) * 100}% 0 0)`);
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", close);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="no-print sticky top-0 z-40 bg-background">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
        Skip to content
      </a>
      <div className="wrap flex h-18 items-center gap-4">
        <Logo />
        <nav aria-label="Main" className="ml-auto hidden xl:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={active(l.href) ? "page" : undefined} className={cn("block rounded-[6px] px-3 py-2.5 text-[0.95rem] font-medium transition-colors", active(l.href) ? "text-primary" : "text-foreground/80 hover:bg-secondary hover:text-foreground")}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2 xl:ml-3">
          <ThemeToggle />
          {user ? (
            <UserMenu user={user} />
          ) : (
            <>
              <Link href="/login" className={cn(buttonVariants({ variant: "outline" }), "hidden sm:inline-flex")}>
                Login
              </Link>
              <Link href="/register" className={cn(buttonVariants(), "hidden sm:inline-flex")}>
                Register
              </Link>
            </>
          )}
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"} className="flex size-11 items-center justify-center rounded-[6px] hover:bg-secondary xl:hidden">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {/* The bottom edge is a chart strip: the trace is drawn as you read down the page */}
      <div className="relative h-4 overflow-hidden border-b" aria-hidden>
        <motion.svg viewBox="0 0 1440 16" preserveAspectRatio="none" className="absolute inset-0 size-full" style={{ clipPath: clip }}>
          <path d={TRACE} className="trace" style={{ strokeWidth: 1.5 }} />
        </motion.svg>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="absolute inset-x-0 top-full h-[calc(100dvh-5.5rem)] overflow-y-auto border-b bg-background xl:hidden">
          <ul className="wrap divide-y py-2">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)} aria-current={active(l.href) ? "page" : undefined} className={cn("block py-4 font-heading text-2xl font-semibold tracking-tight", active(l.href) && "text-primary")}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          {!user && (
            <div className="wrap grid grid-cols-2 gap-3 pt-4 pb-8 sm:hidden">
              <Link href="/login" onClick={() => setOpen(false)} className={buttonVariants({ variant: "outline", size: "lg" })}>
                Login
              </Link>
              <Link href="/register" onClick={() => setOpen(false)} className={buttonVariants({ size: "lg" })}>
                Register
              </Link>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
