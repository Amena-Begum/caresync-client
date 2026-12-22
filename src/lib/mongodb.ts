import "server-only";
import { MongoClient, type Db } from "mongodb";

// The driver connects on first use, so a missing URI never breaks `next build`
const uri = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017";
export const DB_NAME = process.env.DB_NAME || "caresync";

interface Connection {
  client: MongoClient;
  db: Db;
  closed: boolean;
  ready: Promise<MongoClient>;
}

const store = globalThis as typeof globalThis & { _caresyncMongo?: Connection };

function open(): Connection {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 15_000, maxIdleTimeMS: 60_000 });
  const conn: Connection = { client, db: client.db(DB_NAME), closed: false, ready: Promise.resolve(client) };
  // A serverless instance can lose its connection (cold start timeout, network blip). Once the
  // driver closes the topology it never reopens it, so remember that and build a new client.
  client.on("topologyClosed", () => {
    conn.closed = true;
  });
  conn.ready = client.connect().catch((err) => {
    conn.closed = true;
    throw err;
  });
  conn.ready.catch(() => {}); // handled by whoever awaits it
  return conn;
}

/** The current connection, replaced automatically if the previous one was closed. */
export function getMongo(): Connection {
  if (!store._caresyncMongo || store._caresyncMongo.closed) store._caresyncMongo = open();
  return store._caresyncMongo;
}

/** Waits until MongoDB is connected, retrying once on a fresh client. */
export async function connectedMongo(): Promise<Connection> {
  let conn = getMongo();
  try {
    await conn.ready;
  } catch {
    conn.closed = true;
    conn = getMongo();
    await conn.ready;
  }
  return conn;
}

export function markMongoClosed() {
  if (store._caresyncMongo) store._caresyncMongo.closed = true;
}

export function isConnectionError(err: unknown) {
  const text = `${(err as { name?: string })?.name ?? ""} ${(err as { message?: string })?.message ?? String(err)}`;
  return /MongoTopologyClosedError|MongoServerSelectionError|MongoNetwork|MongoNotConnectedError|Topology is closed/i.test(text);
}
