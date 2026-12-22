"use client";

import { ChevronDown, ClipboardList, LayoutDashboard, LogOut, UserCog } from "lucide-react";
import { useRouter } from "next/navigation";
import { UserAvatar } from "@/components/shared/user-avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ROLE_LABEL, ROLE_WORK } from "@/lib/constants";
import type { Role } from "@/lib/types";
import { logout } from "./logout";

export interface NavUser {
  name: string;
  email: string;
  image?: string | null;
  role: Role;
}

export function RoleBadge({ role }: { role: Role }) {
  return <span className="rounded-[3px] bg-accent px-1.5 py-0.5 text-xs leading-none font-semibold text-accent-foreground">{ROLE_LABEL[role]}</span>;
}

export function UserMenu({ user }: { user: NavUser }) {
  const router = useRouter();
  const item = "min-h-11 cursor-pointer gap-3 px-3 text-[0.95rem]";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex h-11 cursor-pointer items-center gap-2.5 rounded-[6px] border border-border bg-card py-1 pr-2.5 pl-1 text-left hover:border-primary" aria-label="Account menu">
        <UserAvatar name={user.name} image={user.image} className="size-8.5" />
        <span className="hidden max-w-32 truncate text-sm font-semibold sm:block">{user.name}</span>
        <RoleBadge role={user.role} />
        <ChevronDown className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-64">
        <div className="px-3 py-2">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem className={item} onClick={() => router.push(`/dashboard/${user.role}`)}>
          <LayoutDashboard /> Dashboard
        </DropdownMenuItem>
        <DropdownMenuItem className={item} onClick={() => router.push(ROLE_WORK[user.role].href)}>
          <ClipboardList /> {ROLE_WORK[user.role].label}
        </DropdownMenuItem>
        <DropdownMenuItem className={item} onClick={() => router.push("/dashboard/profile")}>
          <UserCog /> Profile Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className={item} variant="destructive" onClick={logout}>
          <LogOut /> Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
