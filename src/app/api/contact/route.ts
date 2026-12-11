import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contactSchema } from "@/lib/validation/public";
import { assertSameOrigin } from "@/lib/security/origin";
import { getClientIp } from "@/lib/security/ip";
import { rateLimit } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const ip = getClientIp(request);
    const limit = await rateLimit("contact-form", ip, 5, 60 * 60);
    if (!limit.allowed) return NextResponse.json({ error: "عدد الرسائل كبير. حاول لاحقاً." }, { status: 429 });

    const body: unknown = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "تحقق من جميع الحقول." }, { status: 400 });
    await prisma.contactMessage.create({ data: parsed.data });
    return NextResponse.json({ ok: true, message: "وصلت رسالتك بنجاح." }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const status = message === "ORIGIN_CHECK_FAILED" ? 403 : 503;
    if (status === 503) console.error("Contact form failed", message);
    return NextResponse.json({ error: "تعذر إرسال الرسالة حالياً." }, { status });
  }
}
