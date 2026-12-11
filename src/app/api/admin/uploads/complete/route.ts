import { DeleteObjectCommand, GetObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { fileTypeFromBuffer } from "file-type";
import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminMutation } from "@/lib/security/session";
import { uploadCompleteSchema } from "@/lib/validation/admin";
import { getPublicAssetUrl, getR2Bucket, getR2Client } from "@/lib/storage/r2";

const IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(request: Request) {
  let objectKey: string | null = null;
  try {
    const admin = await verifyAdminMutation(request);
    const body: unknown = await request.json();
    const parsed = uploadCompleteSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "معرّف الرفع غير صحيح." }, { status: 400 });

    const media = await prisma.media.findFirst({
      where: {
        id: parsed.data.mediaId,
        uploadedById: admin.adminId,
        isVerified: false,
        createdAt: { gt: new Date(Date.now() - 60 * 60 * 1000) },
      },
    });
    if (!media) return NextResponse.json({ error: "عملية الرفع غير موجودة أو منتهية." }, { status: 404 });
    objectKey = media.key;

    const client = getR2Client();
    const bucket = media.bucketName;
    const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: media.key }));
    if (!head.ContentLength || BigInt(head.ContentLength) !== media.expectedSize) {
      throw new Error("UPLOAD_SIZE_MISMATCH");
    }

    const object = await client.send(new GetObjectCommand({ Bucket: bucket, Key: media.key }));
    if (!object.Body) throw new Error("UPLOAD_BODY_MISSING");

    const hash = createHash("sha256");
    const headParts: Buffer[] = [];
    let headLength = 0;
    let totalBytes = 0;
    for await (const rawChunk of object.Body as AsyncIterable<Uint8Array>) {
      const chunk = Buffer.from(rawChunk);
      totalBytes += chunk.byteLength;
      if (totalBytes > Number(media.expectedSize)) throw new Error("UPLOAD_SIZE_MISMATCH");
      hash.update(chunk);
      if (headLength < 4100) {
        const part = chunk.subarray(0, Math.min(chunk.length, 4100 - headLength));
        headParts.push(part);
        headLength += part.length;
      }
    }

    if (BigInt(totalBytes) !== media.expectedSize) throw new Error("UPLOAD_SIZE_MISMATCH");
    const header = Buffer.concat(headParts);
    const detected = await fileTypeFromBuffer(header);
    let valid = false;

    if (media.kind === "APK") {
      const hasZipMagic = header.length >= 4 && header[0] === 0x50 && header[1] === 0x4b;
      valid = media.declaredMime === "application/vnd.android.package-archive" && detected?.mime === "application/zip" && hasZipMagic;
    } else {
      valid = Boolean(detected && IMAGE_MIMES.has(detected.mime) && detected.mime === media.declaredMime);
    }
    if (!valid || !detected) throw new Error("UPLOAD_FILE_SIGNATURE_INVALID");

    const sha256 = hash.digest("hex");
    await prisma.media.update({
      where: { id: media.id },
      data: {
        detectedMime: detected.mime,
        actualSize: BigInt(totalBytes),
        sha256,
        isVerified: true,
        verifiedAt: new Date(),
      },
    });

    return NextResponse.json({
      mediaId: media.id,
      kind: media.kind,
      size: totalBytes,
      sha256,
      assetUrl: media.kind === "APK" ? null : getPublicAssetUrl(media.key),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (objectKey && ["UPLOAD_SIZE_MISMATCH", "UPLOAD_BODY_MISSING", "UPLOAD_FILE_SIGNATURE_INVALID"].includes(message)) {
      try {
        await getR2Client().send(new DeleteObjectCommand({ Bucket: (await prisma.media.findFirst({ where: { key: objectKey }, select: { bucketName: true } }))?.bucketName ?? getR2Bucket("APK"), Key: objectKey }));
        await prisma.media.deleteMany({ where: { key: objectKey, isVerified: false } });
      } catch (cleanupError) {
        console.error("Invalid upload cleanup failed", cleanupError instanceof Error ? cleanupError.name : "unknown");
      }
    }
    const status = message === "UNAUTHORIZED" ? 401 : message.includes("ORIGIN") || message.includes("CSRF") ? 403 : 400;
    if (status === 400) console.warn("Upload verification rejected", message);
    return NextResponse.json({ error: "تعذر التحقق من الملف. تأكد من النوع والحجم ثم أعد المحاولة." }, { status });
  }
}
