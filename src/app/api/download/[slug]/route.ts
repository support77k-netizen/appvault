import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getR2Bucket, getR2Client } from "@/lib/storage/r2";
import { getClientIp } from "@/lib/security/ip";
import { rateLimit } from "@/lib/security/rate-limit";
import { logSecurityEvent } from "@/lib/security/audit";

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const ip = getClientIp(request);
  try {
    const limit = await rateLimit("apk-download", `${ip}:${slug}`, 20, 60);
    if (!limit.allowed) {
      await logSecurityEvent({ eventType: "DOWNLOAD_RATE_LIMITED", subject: slug, ip });
      return NextResponse.json({ error: "طلبات تحميل كثيرة. حاول بعد قليل." }, { status: 429, headers: { "Retry-After": "60" } });
    }

    const app = await prisma.app.findFirst({
      where: { slug, isPublished: true },
      include: { apkMedia: true },
    });
    const media = app?.apkMedia;
    if (!app || !media || !media.isVerified || media.kind !== "APK" || !media.sha256 || !media.key.startsWith("private/apks/")) {
      return NextResponse.json({ error: "ملف التحميل غير متاح." }, { status: 404 });
    }

    const command = new GetObjectCommand({
      Bucket: media.bucketName || getR2Bucket("APK"),
      Key: media.key,
      ResponseContentType: "application/vnd.android.package-archive",
      ResponseContentDisposition: `attachment; filename="${slug}.apk"`,
      ResponseCacheControl: "private, no-store",
    });
    const signedUrl = await getSignedUrl(getR2Client(), command, { expiresIn: 90 });
    await prisma.app.update({ where: { id: app.id }, data: { downloads: { increment: 1 } } });
    return NextResponse.redirect(signedUrl, {
      status: 302,
      headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" },
    });
  } catch (error) {
    console.error("APK download route failed", error instanceof Error ? error.name : "unknown");
    return NextResponse.json({ error: "تعذر بدء التحميل حالياً." }, { status: 503 });
  }
}
