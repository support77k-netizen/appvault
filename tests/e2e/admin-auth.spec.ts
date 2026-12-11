import { test, expect } from "@playwright/test";

const email = process.env.E2E_ADMIN_EMAIL;
const password = process.env.E2E_ADMIN_PASSWORD;
const totp = process.env.E2E_ADMIN_TOTP;

test("unauthenticated visitors are redirected away from the admin dashboard", async ({ page }) => {
  await page.goto("/ar/admin/dashboard");
  await expect(page).toHaveURL(/\/ar\/admin\/login/);
  await expect(page.getByRole("heading", { name: /مرحباً بعودتك|welcome back/i })).toBeVisible();
});

test("admin requires password and a valid one-time code", async ({ page }) => {
  test.skip(!email || !password || !totp, "Set E2E_ADMIN_EMAIL, E2E_ADMIN_PASSWORD and E2E_ADMIN_TOTP for the authenticated flow.");
  await page.goto("/ar/admin/login");
  await page.getByLabel(/البريد الإلكتروني|email address/i).fill(email!);
  await page.getByLabel(/كلمة المرور|password/i).fill(password!);
  await page.getByLabel(/رمز المصادقة الثنائية|two-factor code/i).fill(totp!);
  await page.getByRole("button", { name: /دخول آمن|secure sign in/i }).click();
  await expect(page).toHaveURL(/\/ar\/admin\/dashboard/);
  await expect(page.getByRole("heading", { name: /إدارة التطبيقات|app management/i })).toBeVisible();
});
