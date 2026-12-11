import { z } from "zod";

const optionalUrl = z.string().url().optional().or(z.literal(""));

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  SITE_URL: z.string().url().default("http://localhost:3000"),
  DATABASE_URL: z.string().min(1).optional(),
  SESSION_PEPPER: z.string().min(32).optional(),
  TOTP_ENCRYPTION_KEY: z.string().optional(),
  R2_ACCOUNT_ID: z.string().optional(),
  R2_ACCESS_KEY_ID: z.string().optional(),
  R2_SECRET_ACCESS_KEY: z.string().optional(),
  R2_APK_BUCKET: z.string().optional(),
  R2_ASSETS_BUCKET: z.string().optional(),
  R2_PUBLIC_BASE_URL: optionalUrl,
  R2_REGION: z.string().default("auto"),
});

export const env = envSchema.parse(process.env);
if (env.NODE_ENV === "production" && new URL(env.SITE_URL).protocol !== "https:") {
  throw new Error("SITE_URL must use HTTPS in production.");
}

export function assertDatabaseConfigured(): void {
  if (!env.DATABASE_URL) throw new Error("DATABASE_URL is not configured.");
}

export function assertR2Configured(): void {
  const ready =
    env.R2_ACCOUNT_ID &&
    env.R2_ACCESS_KEY_ID &&
    env.R2_SECRET_ACCESS_KEY &&
    env.R2_APK_BUCKET &&
    env.R2_ASSETS_BUCKET;
  if (!ready) throw new Error("Cloudflare R2 storage is not configured.");
}
