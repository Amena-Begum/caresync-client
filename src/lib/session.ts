import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { withAuth, type SessionUser } from "./auth";
import type { Role } from "./types";

export type { Role };

/** The current Better Auth session, read once per request. */
export const getSession = cache(async () => {
  try {
    const h = await headers();
    return await withAuth((auth) => auth.api.getSession({ headers: h }));
  } catch {
    return null;
  }
});

export function roleOf(user: Pick<SessionUser, "role"> | null | undefined): Role {
  const role = user?.role;
  return role === "admin" || role === "operator" ? role : "patient";
}

export function dashboardHome(role: Role) {
  return `/dashboard/${role}`;
}

/**
 * Server-side page guard. Signed-out visitors go to Login with a return path; a signed-in user
 * with the wrong role goes to their own dashboard. The API repeats these checks on every call.
 */
export async function requireUser(returnTo: string, roles?: Role[]) {
  const session = await getSession();
  if (!session) redirect(`/login?redirect=${encodeURIComponent(returnTo)}`);
  if (session.user.isSuspended) redirect("/login?suspended=1");
  const role = roleOf(session.user);
  if (roles && !roles.includes(role)) redirect(dashboardHome(role));
  return { ...session, role };
}
