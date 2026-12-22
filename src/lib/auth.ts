import "server-only";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { ObjectId } from "mongodb";
import type { Db, MongoClient } from "mongodb";
import { connectedMongo, getMongo, isConnectionError, markMongoClosed } from "./mongodb";
import { applicationProblems, GOOGLE_ROLE_COOKIE, imageUrlProblem, isSignupRole, nameProblem, passwordProblem, type DoctorApplication } from "./validation";

export const SUSPENDED_MESSAGE = "Your account has been suspended. Please contact CareSync support.";

function readCookie(headers: Headers | undefined, name: string) {
  const raw = headers?.get("cookie") ?? "";
  const match = raw.split(/;\s*/).find((part) => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

async function isSuspended(userId: string) {
  if (!ObjectId.isValid(userId)) return false;
  const user = await getMongo().db.collection("users").findOne({ _id: new ObjectId(userId) }, { projection: { isSuspended: 1 } });
  return user?.isSuspended === true;
}

function createAuth(db: Db, mongoClient: MongoClient) {
  return betterAuth({
  appName: "CareSync",
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, { client: mongoClient }),
  trustedOrigins: [process.env.BETTER_AUTH_URL, process.env.NEXT_PUBLIC_SITE_URL].filter(Boolean) as string[],

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
    // After registering, people sign in themselves (the register page sends them to Login)
    autoSignIn: false,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      prompt: "select_account",
    },
  },

  account: {
    accountLinking: { enabled: true, trustedProviders: ["google"] },
  },

  user: {
    // The brief's business collection is called "users"
    modelName: "users",
    additionalFields: {
      // role can be sent at sign-up, but the hook below only accepts patient or operator.
      // Admin access is never possible through registration.
      role: { type: "string", required: false, defaultValue: "patient", input: true },
      phone: { type: "string", required: false, defaultValue: "", input: true },
      isSuspended: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    cookieCache: { enabled: true, maxAge: 60 },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user, ctx) => {
          // Google sign-ups carry the role picked on our sign-up page in a short-lived cookie
          const requested = user.role ?? readCookie(ctx?.headers ?? ctx?.request?.headers, GOOGLE_ROLE_COOKIE);
          const role = isSignupRole(requested) ? requested : "patient";
          return { data: { ...user, role, phone: String(user.phone ?? "").trim().slice(0, 20), isSuspended: false, bio: "", city: "", savedDoctors: [] } };
        },
        // Every new doctor gets a pending profile at once, so admins see the application right away
        after: async (user, ctx) => {
          if ((user as { role?: string }).role !== "operator" || !ObjectId.isValid(user.id)) return;
          const a = ((ctx?.body as { application?: Partial<DoctorApplication> } | undefined)?.application ?? {}) as Partial<DoctorApplication>;
          const ok = Object.keys(applicationProblems(a)).length === 0;
          const text = (v: unknown) => (ok ? String(v).trim() : "");
          const now = new Date();
          await db.collection("doctors").updateOne(
            { userId: new ObjectId(user.id) },
            {
              $setOnInsert: {
                name: user.name, image: user.image ?? null, title: text(a.title), department: text(a.department), licenseNumber: text(a.licenseNumber), clinicName: text(a.clinicName), city: text(a.city),
                fee: ok ? Number(a.fee) : 0, address: "", bio: "", experienceYears: 0, documents: [], qualifications: [], conditions: [], languages: [],
                verificationStatus: "pending", rejectionReason: "", isVerified: false, isSuspended: false, rating: 0, reviewCount: 0, createdAt: now, updatedAt: now,
              },
            },
            { upsert: true },
          );
        },
      },
      update: {
        // Role and account flags can never be changed through Better Auth's own update endpoint
        before: async (data) => {
          const { role, isSuspended, ...rest } = data as Record<string, unknown>;
          void role;
          void isSuspended;
          return { data: rest };
        },
      },
    },
    session: {
      create: {
        // Suspended users cannot start a new session, with a password or with Google
        before: async (session) => {
          if (await isSuspended(String(session.userId))) {
            throw new APIError("FORBIDDEN", { message: SUSPENDED_MESSAGE });
          }
        },
      },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const body = (ctx.body ?? {}) as Record<string, unknown>;
      const problem = nameProblem(String(body.name ?? "")) ?? passwordProblem(String(body.password ?? ""));
      if (problem) throw new APIError("BAD_REQUEST", { message: problem });
      if (!isSignupRole(body.role)) throw new APIError("BAD_REQUEST", { message: "Please choose Patient or Doctor." });
      if (imageUrlProblem(String(body.image ?? ""))) throw new APIError("BAD_REQUEST", { message: "The photo link must start with https://" });
      if (body.role === "operator") {
        const [first] = Object.values(applicationProblems((body.application ?? {}) as Partial<DoctorApplication>));
        if (first) throw new APIError("BAD_REQUEST", { message: first });
      }
    }),
  },

  plugins: [nextCookies()],
  });
}

export type Auth = ReturnType<typeof createAuth>;
const holder = globalThis as typeof globalThis & { _caresyncAuth?: { auth: Auth; client: MongoClient } };

/** Better Auth bound to the current, connected MongoDB client (rebuilt if the client was replaced). */
export async function getAuth(): Promise<Auth> {
  const { client, db } = await connectedMongo();
  if (!holder._caresyncAuth || holder._caresyncAuth.client !== client) {
    holder._caresyncAuth = { auth: createAuth(db, client), client };
  }
  return holder._caresyncAuth.auth;
}

/** Runs an auth call and retries it once on a fresh connection if MongoDB dropped. */
export async function withAuth<T>(fn: (auth: Auth) => Promise<T>): Promise<T> {
  try {
    return await fn(await getAuth());
  } catch (err) {
    if (!isConnectionError(err)) throw err;
    markMongoClosed();
    return fn(await getAuth());
  }
}

export type Session = Auth["$Infer"]["Session"];
export type SessionUser = Session["user"];

/** Better Auth turns database errors into a 500 response; this spots the connection ones. */
export async function isConnectionErrorResponse(res: Response) {
  try {
    const text = await res.text();
    return isConnectionError(text) || text.length === 0;
  } catch {
    return false;
  }
}
