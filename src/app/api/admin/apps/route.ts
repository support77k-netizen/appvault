import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { appSchema } from "@/lib/validation/admin";
import { verifyAdminMutation, requireAdmin } from "@/lib/security/session";

export async function GET() {
  try {
    await requireAdmin();
    const apps = await prisma.app.findMany({
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        slug: true,
        name: true,
        category: true,
        version: true,
        isPublished: true,
        isFeatured: true,
        updatedAt: true,
        downloads: true,
        apkMedia: { select: { id: true, isVerified: true, sha256: true } },
      },
    });
    return NextResponse.json({ apps: apps.map((app) => ({ ...app, downloads: Number(app.downloads) })) }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }
}

export async function POST(request: Request) {
  try {
    await verifyAdminMutation(request);
    const body: unknown = await request.json();
    const parsed = appSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "تحقق من حقول التطبيق." }, { status: 400 });
    const data = parsed.data;

    let media: { id: string; actualSize: bigint | null; isVerified: boolean; kind: string } | null = null;
    if (data.apkMediaId) {
      media = await prisma.media.findUnique({ where: { id: data.apkMediaId }, select: { id: true, actualSize: true, isVerified: true, kind: true } });
      if (!media || !media.isVerified || media.kind !== "APK") {
        return NextResponse.json({ error: "ملف APK غير موثّق." }, { status: 400 });
      }
    }
    if (data.isPublished && !media) {
      return NextResponse.json({ error: "ارفع ملف APK موثّقاً قبل نشر التطبيق." }, { status: 400 });
    }

    const app = await prisma.app.create({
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
        apkMediaId: media?.id,
        fileSizeBytes: media?.actualSize ?? BigInt(0),
        isFeatured: data.isFeatured,
        isPublished: data.isPublished,
        screenshots: {
          create: data.screenshotUrls.map((url, index) => ({ url, alt: `${data.name} screenshot ${index + 1}`, sortOrder: index })),
        },
        ...(data.changelog ? { changelogs: { create: { version: data.version, notes: data.changelog } } } : {}),
      },
      select: { id: true, slug: true, name: true },
    });
    return NextResponse.json({ app }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const status = message === "UNAUTHORIZED" ? 401 : message.includes("ORIGIN") || message.includes("CSRF") ? 403 : 500;
    if (status === 500) console.error("Admin app creation failed", message);
    return NextResponse.json({ error: status === 500 ? "تعذر حفظ التطبيق." : "غير مصرح." }, { status });
  }
}
