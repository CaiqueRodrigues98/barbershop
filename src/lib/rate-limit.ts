import "server-only";

import { createHmac } from "node:crypto";
import { prisma } from "@/lib/prisma";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_RETENTION_MS = 24 * 60 * 60 * 1000;
const RATE_LIMIT_CLEANUP_INTERVAL_MS = 60 * 60 * 1000;
let lastCleanupAt = 0;

type HeadersInput =
  | Headers
  | Readonly<Record<string, string | string[] | undefined>>;

function getHeader(headers: HeadersInput, name: string): string | null {
  if (headers instanceof Headers) {
    return headers.get(name);
  }

  const value = headers[name] ?? headers[name.toLowerCase()];
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
}

export function getClientIp(headers: HeadersInput): string {
  const realIp = getHeader(headers, "x-real-ip");
  if (realIp) {
    return realIp.trim();
  }

  // Production proxies must overwrite forwarded headers before they reach the app.
  const forwardedFor = getHeader(headers, "x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim();
  }

  return "unknown";
}

function hashRateLimitKey(namespace: string, value: string): string {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) {
    throw new Error("A variável NEXTAUTH_SECRET não foi definida.");
  }

  return createHmac("sha256", secret)
    .update(`${namespace}:${value}`)
    .digest("hex");
}

export async function consumeRateLimit(
  namespace: string,
  value: string,
  limit: number,
  windowMs = RATE_LIMIT_WINDOW_MS,
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const key = hashRateLimitKey(namespace, value);
  const rows = await prisma.$queryRaw<
    Array<{ attempts: number; windowStartedAt: Date }>
  >`
    INSERT INTO "AuthRateLimit" ("key", "windowStartedAt", "attempts")
    VALUES (${key}, NOW(), 1)
    ON CONFLICT ("key") DO UPDATE
    SET
      "attempts" = CASE
        WHEN "AuthRateLimit"."windowStartedAt" <= NOW() - (${windowMs} * INTERVAL '1 millisecond')
        THEN 1
        ELSE "AuthRateLimit"."attempts" + 1
      END,
      "windowStartedAt" = CASE
        WHEN "AuthRateLimit"."windowStartedAt" <= NOW() - (${windowMs} * INTERVAL '1 millisecond')
        THEN NOW()
        ELSE "AuthRateLimit"."windowStartedAt"
      END
    RETURNING "attempts", "windowStartedAt"
  `;

  const bucket = rows[0];
  if (!bucket) {
    throw new Error("Não foi possível atualizar o limite de tentativas.");
  }

  const now = Date.now();
  if (now - lastCleanupAt >= RATE_LIMIT_CLEANUP_INTERVAL_MS) {
    lastCleanupAt = now;
    await prisma.authRateLimit.deleteMany({
      where: {
        windowStartedAt: {
          lt: new Date(now - RATE_LIMIT_RETENTION_MS),
        },
      },
    });
  }

  const expiresAt = bucket.windowStartedAt.getTime() + windowMs;
  return {
    allowed: bucket.attempts <= limit,
    retryAfterSeconds: Math.max(1, Math.ceil((expiresAt - Date.now()) / 1000)),
  };
}

export async function isLoginRateLimited(
  headers: HeadersInput,
  email: string,
): Promise<boolean> {
  const ipResult = await consumeRateLimit("login-ip", getClientIp(headers), 20);
  const emailResult = await consumeRateLimit("login-email", email, 10);
  return !ipResult.allowed || !emailResult.allowed;
}
