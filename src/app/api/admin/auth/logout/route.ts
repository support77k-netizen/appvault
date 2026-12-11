import { NextResponse } from "next/server";
import { ADMIN_COOKIE, verifyAdminMutation } from "@/lib/security/session";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const session = await verifyAdminMutation(request);
    await prisma.adminSession.delete({ where: { id: session.sessionId } });
    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE, "", { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 0 });
    return response;
  } catch {
    return NextResponse.json({ error: "تعذر تنفيذ الطلب." }, { status: 403 });
  }
}
