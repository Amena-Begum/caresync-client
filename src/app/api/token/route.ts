import { NextResponse } from "next/server";
import { SUSPENDED_MESSAGE } from "@/lib/auth";
import { signApiToken } from "@/lib/jwt";
import { getSession, roleOf } from "@/lib/session";

export const dynamic = "force-dynamic";

/** Exchanges the Better Auth session cookie for a 10-minute API token (kept in memory by the browser). */
export async function GET() {
  const session = await getSession();
  const noStore = { "Cache-Control": "no-store" };
  if (!session) {
    return NextResponse.json({ message: "Unauthorized: please sign in first." }, { status: 401, headers: noStore });
  }
  if (session.user.isSuspended) {
    return NextResponse.json({ message: SUSPENDED_MESSAGE }, { status: 403, headers: noStore });
  }
  const { token, expiresAt } = await signApiToken(session.user.id);
  return NextResponse.json({ token, expiresAt, role: roleOf(session.user) }, { headers: noStore });
}
