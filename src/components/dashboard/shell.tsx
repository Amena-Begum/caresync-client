"use client";

import { ArrowLeft, Bookmark, Bot, Building2, CalendarClock, ChartNoAxesColumn, ClipboardList, CreditCard, FileBadge, LifeBuoy, LogOut, Menu, Search, ShieldCheck, UserCog, UsersRound, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import { logout } from "@/components/layout/logout";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UserMenu, type NavUser } from "@/components/layout/user-menu";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

type Item = { href: string; label: string; icon: LucideIcon };
const MENU: Record<Role, Item[]> = {
  patient: [
    { href: "/dashboard/patient", label: "My Appointments", icon: ClipboardList },
    { href: "/dashboard/patient/payments", label: "Payment History", icon: CreditCard },
    { href: "/dashboard/patient/saved", label: "Saved Specialists", icon: Bookmark },
  ],
  operator: [
    { href: "/dashboard/operator", label: "Analytics & Earnings", icon: ChartNoAxesColumn },
    { href: "/dashboard/operator/schedule", label: "Schedule & Slots", icon: CalendarClock },
    { href: "/dashboard/operator/queue", label: "My Patients Queue", icon: UsersRound },
    { href: "/dashboard/operator/credentials", label: "Credentials & Profile", icon: FileBadge },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: ChartNoAxesColumn },
    { href: "/dashboard/admin/doctors", label: "Doctor Verification", icon: ShieldCheck },
    { href: "/dashboard/admin/users", label: "Users & Roles", icon: UsersRound },
    { href: "/dashboard/admin/departments", label: "Departments", icon: Building2 },
    { href: "/dashboard/admin/appointments", label: "All Bookings", icon: ClipboardList },
    { href: "/dashboard/admin/transactions", label: "Transaction Audit", icon: CreditCard },
    { href: "/dashboard/admin/tickets", label: "Support Tickets", icon: LifeBuoy },
  ],
};
const COMMON: Item[] = [{ href: "/dashboard/profile", label: "Profile Settings", icon: UserCog }];
const SITE: Item[] = [
  { href: "/", label: "Back to site", icon: ArrowLeft },
  { href: "/specialists", label: "Find Specialists", icon: Search },
  { href: "/ai-assistant", label: "AI Health Assistant", icon: Bot },
];

export function DashboardShell({ user, children }: { user: NavUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === `/dashboard/${user.role}` ? pathname === href || pathname.startsWith("/dashboard/patient/appointments") : pathname.startsWith(href));

  const list = (items: Item[]) => (
    <ul className="space-y-0.5">
      {items.map((i) => {
        const current = i.href !== "/" && isActive(i.href);
        return (
          <li key={i.href}>
            <Link href={i.href} onClick={() => setOpen(false)} aria-current={current ? "page" : undefined} className={cn("flex min-h-11 items-center gap-3 rounded-[6px] px-3 text-[0.95rem] font-medium", current ? "bg-primary text-primary-foreground" : "hover:bg-secondary")}>
              <i.icon className="size-4.5 shrink-0" /> {i.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[16.5rem_1fr]">
      <aside className={cn("no-print z-50 flex-col border-r bg-card lg:sticky lg:top-0 lg:flex lg:h-dvh", open ? "fixed inset-0 flex overflow-y-auto" : "hidden")}>
        <div className="flex h-18 items-center justify-between px-5">
          <Logo />
          <button type="button" className="flex size-11 items-center justify-center lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
            <X className="size-5" />
          </button>
        </div>
        <nav aria-label="Dashboard" className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-3">
          {list([...MENU[user.role], ...COMMON])}
          <div className="border-t pt-5">{list(SITE)}</div>
          <button type="button" onClick={logout} className="mt-auto flex min-h-11 items-center gap-3 rounded-[6px] px-3 text-left font-medium text-destructive hover:bg-destructive/10">
            <LogOut className="size-4.5" /> Logout
          </button>
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-18 items-center gap-2 border-b bg-background px-4 sm:px-8">
          <button type="button" className="flex size-11 items-center justify-center rounded-[6px] hover:bg-secondary lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="size-5" />
          </button>
          <Logo className="lg:hidden [&>span]:hidden sm:[&>span]:inline" />
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <UserMenu user={user} />
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
