import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { hashIdentifier } from "@/lib/security/crypto";

export async function logSecurityEvent(input: {
  eventType: string;
  subject?: string;
  ip?: string;
  details?: Prisma.InputJsonValue;
}): Promise<void> {
  try {
    await prisma.securityEvent.create({
      data: {
        eventType: input.eventType.slice(0, 80),
        subjectKey: input.subject ? hashIdentifier(input.subject) : null,
        ipHash: input.ip ? hashIdentifier(input.ip) : null,
        details: input.details,
      },
    });
  } catch (error) {
    // Logging failures must not leak request data or crash the response path.
    console.error("Security audit write failed", error instanceof Error ? error.name : "unknown");
  }
}
