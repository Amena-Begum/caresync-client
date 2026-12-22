import "server-only";
import { SignJWT } from "jose";

export const TOKEN_TTL_SECONDS = 10 * 60;

/**
 * Signs the short-lived token the Express API verifies. It carries only the user id: the API
 * reads role and blocked state from the database itself, so a token can never grant a role.
 */
export async function signApiToken(userId: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not configured");
  const expiresAt = Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS;
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(userId)
    .setIssuer("caresync-client")
    .setAudience("caresync-api")
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(new TextEncoder().encode(secret));
  return { token, expiresAt: expiresAt * 1000 };
}
