import "server-only";
import { API_URL } from "./constants";
import { signApiToken } from "./jwt";

export class ServerApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Fetches the Express API from a Server Component. Pass userId to call private routes as that user. */
export async function serverApi<T>(path: string, opts: { userId?: string; revalidate?: number } = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (opts.userId) headers.Authorization = `Bearer ${(await signApiToken(opts.userId)).token}`;
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      headers,
      ...(opts.userId || opts.revalidate === undefined ? { cache: "no-store" as const } : { next: { revalidate: opts.revalidate } }),
    });
  } catch {
    throw new ServerApiError(503, "The CareSync server is not reachable right now.");
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new ServerApiError(res.status, json.message ?? "Request failed.");
  return json as T;
}

/** Like serverApi but returns a fallback instead of throwing, for optional home page sections. */
export async function serverApiSafe<T>(path: string, fallback: T, revalidate = 60): Promise<T> {
  try {
    return await serverApi<T>(path, { revalidate });
  } catch {
    return fallback;
  }
}
