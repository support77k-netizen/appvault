import { describe, expect, it } from "vitest";
import { publicAssetUrlSchema, safeText, slugSchema } from "@/lib/validation/common";
import { loginSchema, uploadIntentSchema } from "@/lib/validation/admin";
import { reviewSchema } from "@/lib/validation/public";

describe("input validation", () => {
  it("accepts normalized URL slugs and rejects path traversal", () => {
    expect(slugSchema.safeParse("focus-flow-2").success).toBe(true);
    expect(slugSchema.safeParse("../admin").success).toBe(false);
    expect(slugSchema.safeParse("Upper Case").success).toBe(false);
  });

  it("removes control characters and markup delimiters from plain text", () => {
    const result = safeText(100).parse("<b>Hello</b>\u0000 world");
    expect(result).toBe("bHello/b world");
  });

  it("normalizes admin email and enforces a six-digit TOTP code", () => {
    const parsed = loginSchema.safeParse({ email: "ADMIN@EXAMPLE.COM", password: "correct-horse-battery", totp: "123456" });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.email).toBe("admin@example.com");
    expect(loginSchema.safeParse({ email: "admin@example.com", password: "short", totp: "12" }).success).toBe(false);
  });

  it("accepts only HTTPS demo images or the configured public R2 host", () => {
    expect(publicAssetUrlSchema.safeParse("https://images.unsplash.com/photo-1").success).toBe(true);
    expect(publicAssetUrlSchema.safeParse("https://untrusted.example/image.png").success).toBe(false);
    expect(publicAssetUrlSchema.safeParse("http://images.unsplash.com/photo-1").success).toBe(false);
  });

  it("rejects unsupported upload types and overlong public reviews", () => {
    expect(uploadIntentSchema.safeParse({ kind: "APK", fileName: "app.apk", size: 1000, contentType: "text/plain" }).success).toBe(false);
    expect(uploadIntentSchema.safeParse({ kind: "APK", fileName: "app.apk", size: 1000, contentType: "application/vnd.android.package-archive" }).success).toBe(true);
    expect(reviewSchema.safeParse({ appSlug: "orbit-notes", rating: 6, comment: "Nice app" }).success).toBe(false);
  });
});
