import { prisma } from "@/lib/prisma";
import { hashIdentifier } from "@/lib/security/crypto";

export type RateLimitResult = { allowed: boolean; remaining: number; resetAt: Date };

/** Persistent fixed-window limiter; counters are atomically incremented by PostgreSQL. */
export async function rateLimit(
  namespace: string,
  identity: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  const now = new Date();
  const windowMs = windowSeconds * 1000;
  const windowNumber = Math.floor(now.getTime() / windowMs);
  const bucketId = `${namespace}:${hashIdentifier(identity)}:${windowNumber}`;
  const resetAt = new Date((windowNumber + 1) * windowMs);

  const bucket = await prisma.rateLimitBucket.upsert({
    where: { id: bucketId },
    create: { id: bucketId, hits: 1, expiresAt: resetAt },
    update: { hits: { increment: 1 }, expiresAt: resetAt },
    select: { hits: true },
  });

  return {
    allowed: bucket.hits <= limit,
    remaining: Math.max(0, limit - bucket.hits),
    resetAt,
  };
}
