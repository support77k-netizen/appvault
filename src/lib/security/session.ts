import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { hashSessionToken, safeStringEqual } from "@/lib/security/crypto";

export const ADMIN_COOKIE = "__Host-appvault_admin";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

export type AdminSessionContext = {
  sessionId: string;
  adminId: string;
  email: string;
  csrfToken: string;
};

export async function createAdminSession(adminId: string) {
  const { createOpaqueToken } = await import("@/lib/security/crypto");
  const token = createOpaqueToken(32);
  const csrfToken = createOpaqueToken(24);
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);
  const session = await prisma.adminSession.create({
    data: { adminId, tokenHash: hashSessionToken(token), csrfToken, expiresAt },
  });
  return { token, session, maxAge: SESSION_MAX_AGE_SECONDS };
}

export async function getAdminSession(): Promise<AdminSessionContext | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.adminSession.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    include: { admin: { select: { id: true, email: true, isActive: true, lockedUntil: true } } },
  });

  if (
    !session ||
    session.expiresAt <= new Date() ||
    !session.admin.isActive ||
    (session.admin.lockedUntil && session.admin.lockedUntil > new Date())
  ) {
    return null;
  }

  return {
    sessionId: session.id,
    adminId: session.admin.id,
    email: session.admin.email,
    csrfToken: session.csrfToken,
  };
}

export async function requireAdmin(): Promise<AdminSessionContext> {
  const session = await getAdminSession();
  if (!session) throw new Error("UNAUTHORIZED");
  return session;
}

export async function verifyAdminMutation(request: Request): Promise<AdminSessionContext> {
  const { assertSameOrigin } = await import("@/lib/security/origin");
  assertSameOrigin(request);
  const session = await requireAdmin();
  const csrfToken = request.headers.get("x-csrf-token") ?? "";
  if (!csrfToken || !safeStringEqual(csrfToken, session.csrfToken)) {
    throw new Error("CSRF_CHECK_FAILED");
  }
  return session;
}

export function adminCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: true,
    sameSite: "strict" as const,
    path: "/",
    maxAge,
  };
}
