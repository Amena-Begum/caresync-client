/** Only allow same-site relative paths, so ?redirect= can never send someone to another website. */
export function safeRedirect(value: string | null | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return null;
  if (value.startsWith("/login") || value.startsWith("/register") || value.startsWith("/api")) return null;
  return value;
}
