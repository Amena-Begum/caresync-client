import { toNextJsHandler } from "better-auth/next-js";
import { getAuth, isConnectionErrorResponse } from "@/lib/auth";
import { isConnectionError, markMongoClosed } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

/**
 * Better Auth route handler. The request is cloned first so it can be replayed once on a fresh
 * MongoDB connection if the previous serverless connection was closed.
 */
async function handle(method: "GET" | "POST", request: Request) {
  const copy = request.clone();
  try {
    const res = await toNextJsHandler(await getAuth())[method](request);
    if (res.status >= 500 && (await isConnectionErrorResponse(res.clone()))) throw new Error("Topology is closed");
    return res;
  } catch (err) {
    if (!isConnectionError(err)) throw err;
    markMongoClosed();
    return toNextJsHandler(await getAuth())[method](copy);
  }
}

export const GET = (request: Request) => handle("GET", request);
export const POST = (request: Request) => handle("POST", request);
