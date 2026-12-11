import argon2 from "argon2";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation/admin";
import { createAdminSession, ADMIN_COOKIE, adminCookieOptions } from "@/lib/security/session";
import { decryptTotpSecret } from "@/lib/security/crypto";
import { verifyTotp } from "@/lib/security/totp";
import { assertSameOrigin } from "@/lib/security/origin";
import { getClientIp } from "@/lib/security/ip";
import { rateLimit } from "@/lib/security/rate-limit";
import { logSecurityEvent } from "@/lib/security/audit";

const GENERIC_FAILURE = { error: "تعذر تسجيل الدخول. تحقق من البيانات أو حاول لاحقاً." };

export async function POST(request: Request) {
  const ip = getClientIp(request);
  try {
    assertSameOrigin(request);
    const limit = await rateLimit("admin-login", ip, 8, 15 * 60);
    if (!limit.allowed) {
      await logSecurityEvent({ eventType: "ADMIN_LOGIN_RATE_LIMITED", ip });
      return NextResponse.json(GENERIC_FAILURE, { status: 429, headers: { "Retry-After": String(Math.ceil((limit.resetAt.getTime() - Date.now()) / 1000)) } });
    }

    const body: unknown = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json(GENERIC_FAILURE, { status: 400 });

    const { email, password, totp } = parsed.data;
    const admin = await prisma.adminUser.findUnique({ where: { email } });

    if (!admin) {
      // Perform a comparable memory-hard operation to reduce account-enumeration timing signals.
      await argon2.hash(password, { type: argon2.argon2id, memoryCost: 65_536, timeCost: 3, parallelism: 1 });
      await logSecurityEvent({ eventType: "ADMIN_LOGIN_UNKNOWN_ACCOUNT", subject: email, ip });
      return NextResponse.json(GENERIC_FAILURE, { status: 401 });
    }

    if (!admin.isActive || (admin.lockedUntil && admin.lockedUntil > new Date())) {
      await logSecurityEvent({ eventType: "ADMIN_LOGIN_LOCKED_ACCOUNT", subject: email, ip });
      return NextResponse.json(GENERIC_FAILURE, { status: 401 });
    }

    const passwordValid = await argon2.verify(admin.passwordHash, password);
    let totpValid = false;
    if (passwordValid) {
      try {
        totpValid = verifyTotp(decryptTotpSecret(admin.totpSecretEncrypted), totp);
      } catch {
        totpValid = false;
      }
    }

    if (!passwordValid || !totpValid) {
      const nextAttempts = admin.failedAttempts + 1;
      const locked = nextAttempts >= 5;
      await prisma.adminUser.update({
        where: { id: admin.id },
        data: {
          failedAttempts: locked ? 0 : { increment: 1 },
          lockedUntil: locked ? new Date(Date.now() + 15 * 60 * 1000) : undefined,
        },
      });
      await logSecurityEvent({
        eventType: locked ? "ADMIN_ACCOUNT_LOCKED" : "ADMIN_LOGIN_FAILED",
        subject: email,
        ip,
        details: { passwordValid, lockoutMinutes: locked ? 15 : 0 },
      });
      return NextResponse.json(GENERIC_FAILURE, { status: 401 });
    }

    await prisma.adminUser.update({ where: { id: admin.id }, data: { failedAttempts: 0, lockedUntil: null, lastLoginAt: new Date() } });
    const { token, maxAge } = await createAdminSession(admin.id);
    const response = NextResponse.json({ ok: true, redirectTo: "/ar/admin/dashboard" });
    response.cookies.set(ADMIN_COOKIE, token, adminCookieOptions(maxAge));
    await logSecurityEvent({ eventType: "ADMIN_LOGIN_SUCCESS", subject: email, ip });
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown";
    const status = message === "ORIGIN_CHECK_FAILED" ? 403 : 500;
    if (status === 500) console.error("Admin login failed", message);
    return NextResponse.json({ error: GENERIC_FAILURE.error }, { status });
  }
}
