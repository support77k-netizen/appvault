import { z } from "zod";
import { publicAssetUrlSchema, safeText, slugSchema } from "@/lib/validation/common";

export const loginSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(12).max(200),
  totp: z.string().regex(/^\d{6}$/),
});

export const appSchema = z.object({
  slug: slugSchema,
  name: safeText(120, 2),
  tagline: safeText(180, 2),
  description: safeText(8000, 20),
  category: safeText(60, 2),
  version: safeText(40, 1),
  minAndroidVersion: safeText(40, 1).default("Android 8.0+"),
  packageName: z.string().trim().max(180).optional().nullable(),
  iconUrl: publicAssetUrlSchema,
  screenshotUrls: z.array(publicAssetUrlSchema).max(8).default([]),
  apkMediaId: z.string().cuid().nullable().optional(),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(false),
  changelog: safeText(3000, 1).optional(),
});

export const uploadIntentSchema = z.object({
  kind: z.enum(["APK", "ICON", "SCREENSHOT"]),
  fileName: safeText(255, 1),
  size: z.number().int().positive(),
  contentType: z.string().min(3).max(120),
}).superRefine((value, context) => {
  const extension = value.fileName.toLowerCase().split(".").pop();
  if (value.kind === "APK" && (extension !== "apk" || value.contentType !== "application/vnd.android.package-archive")) {
    context.addIssue({ code: "custom", message: "APK MIME type and extension must match.", path: ["contentType"] });
  }
  if (value.kind !== "APK") {
    const pairs: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
    if (!pairs[value.contentType] || pairs[value.contentType] !== extension) {
      context.addIssue({ code: "custom", message: "Image MIME type and extension must match.", path: ["contentType"] });
    }
  }
});

export const uploadCompleteSchema = z.object({ mediaId: z.string().cuid() });
