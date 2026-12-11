import { z } from "zod";

export const safeText = (max: number, min = 1) =>
  z
    .string()
    .trim()
    .min(min)
    .max(max)
    .transform((value) => value.replace(/[<>]/g, "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ""));

export const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const httpsUrlSchema = z.string().url().refine((value) => new URL(value).protocol === "https:", {
  message: "Only HTTPS URLs are accepted.",
});

export const publicAssetUrlSchema = httpsUrlSchema.refine((value) => {
  const hostname = new URL(value).hostname.toLowerCase();
  const configuredHost = process.env.R2_PUBLIC_BASE_URL
    ? new URL(process.env.R2_PUBLIC_BASE_URL).hostname.toLowerCase()
    : null;
  return hostname === "images.unsplash.com" || hostname === configuredHost;
}, "Asset URL must use the configured public R2 domain or the approved demo image host.");
