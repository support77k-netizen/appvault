import type { Metadata, Viewport } from "next";
import "./globals.css";
import { headers } from "next/headers";
import { StyledJsxRegistry } from "@/components/layout/StyledJsxRegistry";

const siteUrl = process.env.SITE_URL ?? "https://example.com";
const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "AppVault";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${appName} — تطبيقات أندرويد مستقلة`,
    template: `%s | ${appName}`,
  },
  description: "اكتشف تطبيقات أندرويد مستقلة، موثوقة، ومصممة بعناية.",
  applicationName: appName,
  alternates: { languages: { ar: "/ar", en: "/en" } },
  openGraph: {
    type: "website",
    siteName: appName,
    title: `${appName} — تطبيقات أندرويد مستقلة`,
    description: "مجموعة تطبيقات أندرويد مستقلة بتجربة استخدام واضحة.",
    locale: "ar_IQ",
  },
  twitter: { card: "summary_large_image", title: appName, description: "تطبيقات أندرويد مستقلة." },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [{ media: "(prefers-color-scheme: dark)", color: "#080b12" }, { media: "(prefers-color-scheme: light)", color: "#f4f6fb" }],
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const requestHeaders = await headers();
  const locale = requestHeaders.get("x-locale") === "en" ? "en" : "ar";
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} suppressHydrationWarning>
      <body>
        <StyledJsxRegistry>{children}</StyledJsxRegistry>
      </body>
    </html>
  );
}
