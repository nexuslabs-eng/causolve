import { PrismaClient } from "./generated/prisma/index.js";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL!;
// Plain TCP/SSL `pg` Pool, not Neon's WebSocket-based serverless driver — the
// latter exists for edge/serverless runtimes that can't open a raw socket at
// all, which this app (a normal long-running Node process, both locally and
// on Render) isn't. The WebSocket handshake to Neon's proxy was an extra
// point of failure a plain TCP connection doesn't have.
const adapter = new PrismaPg(connectionString);
const isDev = process.env.NODE_ENV === "development";

export const prisma = new PrismaClient({
  adapter,
  log: isDev
    ? ([
        { emit: "event", level: "query" },
        { emit: "stdout", level: "error" },
        { emit: "stdout", level: "info" },
        { emit: "stdout", level: "warn" },
      ] as const)
    : ([{ emit: "stdout", level: "error" }] as const),
});

export * from "./generated/prisma/index.js";
