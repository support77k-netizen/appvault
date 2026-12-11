import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { appSchema } from "@/lib/validation/admin";
import { verifyAdminMutation } from "@/lib/security/session";

type RouteContext = { params: Promise<{ id: string }> };


export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    await (await import("@/lib/security/session")).requireAdmin();
    const app = await prisma.app.findUnique({
      where: { id },
      include: { screenshots: { orderBy: { sortOrder: "asc" } }, apkMedia: { select: { id: true, isVerified: true, sha256: true } } },
    });
    if (!app) return NextResponse.json({ error: "التطبيق غير موجود." }, { status: 404 });
    return NextResponse.json({
      app: {
        ...app,
        fileSizeBytes: Number(app.fileSizeBytes),
        downloads: Number(app.downloads),
        apkMediaId: app.apkMediaId,
        screenshotUrls: app.screenshots.map((shot) => shot.url),
      },
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    await verifyAdminMutation(request);
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = appSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "تحقق من حقول التطبيق." }, { status: 400 });
    const data = parsed.data;

    const current = await prisma.app.findUnique({ where: { id }, select: { id: true, apkMediaId: true } });
    if (!current) return NextResponse.json({ error: "التطبيق غير موجود." }, { status: 404 });

    const targetMediaId = data.apkMediaId === undefined ? current.apkMediaId : data.apkMediaId;
    const media = targetMediaId
      ? await prisma.media.findFirst({ where: { id: targetMediaId, isVerified: true, kind: "APK" }, select: { id: true, actualSize: true } })
      : null;
    if (targetMediaId && !media) return NextResponse.json({ error: "ملف APK غير موثّق." }, { status: 400 });
    if (data.isPublished && !media) return NextResponse.json({ error: "ارفع ملف APK موثّقاً قبل نشر التطبيق." }, { status: 400 });

    const app = await prisma.app.update({
      where: { id },
      data: {
        slug: data.slug,
        name: data.name,
        tagline: data.tagline,
        description: data.description,
        category: data.category,
        version: data.version,
        minAndroidVersion: data.minAndroidVersion,
        packageName: data.packageName || null,
        iconUrl: data.iconUrl,
        apkMediaId: targetMediaId,
        fileSizeBytes: media?.actualSize ?? BigInt(0),
        isFeatured: data.isFeatured,
        isPublished: data.isPublished,
        screenshots: {
          deleteMany: {},
          create: data.screenshotUrls.map((url, index) => ({ url, alt: `${data.name} screenshot ${index + 1}`, sortOrder: index })),
        },
        ...(data.changelog ? { changelogs: { create: { version: data.version, notes: data.changelog } } } : {}),
      },
      select: { id: true, slug: true, name: true },
    });
    return NextResponse.json({ app });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const status = message === "UNAUTHORIZED" ? 401 : message.includes("ORIGIN") || message.includes("CSRF") ? 403 : 500;
    if (status === 500) console.error("Admin app update failed", message);
    return NextResponse.json({ error: status === 500 ? "تعذر تحديث التطبيق." : "غير مصرح." }, { status });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    await verifyAdminMutation(request);
    const { id } = await context.params;
    await prisma.app.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const status = message === "UNAUTHORIZED" ? 401 : message.includes("ORIGIN") || message.includes("CSRF") ? 403 : 404;
    return NextResponse.json({ error: status === 404 ? "التطبيق غير موجود." : "غير مصرح." }, { status });
  }
}
