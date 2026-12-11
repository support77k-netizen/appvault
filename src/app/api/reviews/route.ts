import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { reviewSchema } from "@/lib/validation/public";
import { assertSameOrigin } from "@/lib/security/origin";
import { getClientIp } from "@/lib/security/ip";
import { rateLimit } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const ip = getClientIp(request);
    const limit = await rateLimit("public-review", ip, 5, 60 * 60);
    if (!limit.allowed) return NextResponse.json({ error: "وصلت إلى الحد المسموح من التقييمات." }, { status: 429 });

    const body: unknown = await request.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "تحقق من بيانات التقييم." }, { status: 400 });
    const app = await prisma.app.findFirst({ where: { slug: parsed.data.appSlug, isPublished: true }, select: { id: true } });
    if (!app) return NextResponse.json({ error: "التطبيق غير موجود." }, { status: 404 });

    await prisma.review.create({
      data: {
        appId: app.id,
        displayName: parsed.data.name,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
      },
    });
    return NextResponse.json({ ok: true, message: "تم استلام تقييمك وسيظهر بعد المراجعة." }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const status = message === "ORIGIN_CHECK_FAILED" ? 403 : 503;
    if (status === 503) console.error("Review submit failed", message);
    return NextResponse.json({ error: "تعذر إرسال التقييم حالياً." }, { status });
  }
}
