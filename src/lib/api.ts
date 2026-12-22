"use client";

import { API_URL } from "./constants";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

let cached: { token: string; expiresAt: number } | null = null;
let pending: Promise<string> | null = null;

/** Gets a short-lived API token for the current session. It lives in memory only. */
async function getToken(force = false): Promise<string> {
  if (!force && cached && cached.expiresAt - Date.now() > 30_000) return cached.token;
  if (!pending) {
    pending = fetch("/api/token", { cache: "no-store", credentials: "same-origin" })
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new ApiError(res.status, json.message ?? "Please sign in again.");
        cached = { token: json.token, expiresAt: json.expiresAt };
        return json.token as string;
      })
      .finally(() => {
        pending = null;
      });
  }
  return pending;
}

export function clearApiToken() {
  cached = null;
}

interface Options {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  auth?: boolean;
  signal?: AbortSignal;
}

/** Calls the Express API. Private calls send the token as a Bearer header and retry once on 401. */
export async function api<T = unknown>(path: string, { method = "GET", body, auth = true, signal }: Options = {}): Promise<T> {
  const run = async (forceToken: boolean) => {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (auth) headers.Authorization = `Bearer ${await getToken(forceToken)}`;
    return fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
      cache: "no-store",
    });
  };

  let res: Response;
  try {
    res = await run(false);
    if (res.status === 401 && auth) res = await run(true);
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if ((err as Error)?.name === "AbortError") throw err;
    throw new ApiError(0, "Could not reach CareSync. Check your connection and try again.");
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, json.message ?? "Something went wrong. Please try again.", json.details);
  return json as T;
}

export const errorMessage = (err: unknown, fallback = "Something went wrong. Please try again.") =>
  err instanceof Error && err.message ? err.message : fallback;
