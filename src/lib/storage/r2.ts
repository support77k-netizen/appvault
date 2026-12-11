import { S3Client } from "@aws-sdk/client-s3";
import { env, assertR2Configured } from "@/lib/env";

let cachedClient: S3Client | null = null;

export function getR2Client(): S3Client {
  assertR2Configured();
  if (!cachedClient) {
    cachedClient = new S3Client({
      region: env.R2_REGION,
      endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: env.R2_ACCESS_KEY_ID!,
        secretAccessKey: env.R2_SECRET_ACCESS_KEY!,
      },
      forcePathStyle: true,
    });
  }
  return cachedClient;
}

export function getR2Bucket(kind: "APK" | "ICON" | "SCREENSHOT" = "APK"): string {
  assertR2Configured();
  return kind === "APK" ? env.R2_APK_BUCKET! : env.R2_ASSETS_BUCKET!;
}

export function getPublicAssetUrl(key: string): string | null {
  if (!env.R2_PUBLIC_BASE_URL) return null;
  const base = env.R2_PUBLIC_BASE_URL.replace(/\/$/, "");
  return `${base}/${key.split("/").map(encodeURIComponent).join("/")}`;
}
