import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { prisma } from "@/lib/prisma";
import { verifyAdminMutation } from "@/lib/security/session";
import { uploadIntentSchema } from "@/lib/validation/admin";
import { getR2Bucket, getR2Client, getPublicAssetUrl } from "@/lib/storage/r2";

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const MAX_APK_BYTES = 250 * 1024 * 1024;
const MAX_IMAGE_BYTES = 12 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const admin = await verifyAdminMutation(request);
    const body: unknown = await request.json();
    const parsed = uploadIntentSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "بيانات الملف غير صحيحة." }, { status: 400 });

    const { kind, fileName, size, contentType } = parsed.data;
    const extension = fileName.toLowerCase().split(".").pop() ?? "";
    let key: string;

    if (kind === "APK") {
      if (extension !== "apk" || contentType !== "application/vnd.android.package-archive" || size > MAX_APK_BYTES) {
        return NextResponse.json({ error: "ملف APK غير مقبول أو يتجاوز الحد المسموح." }, { status: 400 });
      }
      key = `private/apks/${randomUUID()}.apk`;
    } else {
      const imageExtension = IMAGE_TYPES[contentType];
      if (!imageExtension || extension !== imageExtension || size > MAX_IMAGE_BYTES) {
        return NextResponse.json({ error: "نوع الصورة أو حجمها غير مسموح." }, { status: 400 });
      }
      if (!process.env.R2_PUBLIC_BASE_URL) {
        return NextResponse.json({ error: "اضبط R2_PUBLIC_BASE_URL قبل رفع الصور." }, { status: 503 });
      }
      key = `public/images/${randomUUID()}.${imageExtension}`;
    }

    const bucketName = getR2Bucket(kind);
    const media = await prisma.media.create({
      data: {
        key,
        bucketName,
        originalName: fileName.slice(0, 255),
        kind,
        declaredMime: contentType,
        expectedSize: BigInt(size),
        isPublic: kind !== "APK",
        uploadedById: admin.adminId,
      },
      select: { id: true },
    });

    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      ContentType: contentType,
      ContentLength: size,
      CacheControl: kind === "APK" ? "private, no-store" : "public, max-age=31536000, immutable",
    });
    const uploadUrl = await getSignedUrl(getR2Client(), command, { expiresIn: 10 * 60 });
    return NextResponse.json({
      mediaId: media.id,
      uploadUrl,
      method: "PUT",
      requiredHeaders: { "Content-Type": contentType },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const status = message === "UNAUTHORIZED" ? 401 : message.includes("ORIGIN") || message.includes("CSRF") ? 403 : 503;
    if (status === 503) console.error("R2 upload intent failed", message);
    return NextResponse.json({ error: "تعذر بدء رفع الملف." }, { status });
  }
}
