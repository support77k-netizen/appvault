import type { MetadataRoute } from "next";
import { getPublicApps } from "@/lib/apps";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL ?? "https://example.com";
  const staticPaths = ["", "/store", "/about", "/contact", "/privacy", "/terms"];
  const staticEntries: MetadataRoute.Sitemap = ["ar", "en"].flatMap((locale) =>
    staticPaths.map((path) => ({
      url: `${base}/${locale}${path}`,
      lastModified: new Date(),
      changeFrequency: path === "" ? "weekly" as const : "monthly" as const,
      priority: path === "" ? 1 : 0.6,
    })),
  );
  const apps = await getPublicApps();
  const appEntries: MetadataRoute.Sitemap = apps.flatMap((app) =>
    ["ar", "en"].map((locale) => ({
      url: `${base}/${locale}/apps/${app.slug}`,
      lastModified: new Date(app.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.75,
    })),
  );
  return [...staticEntries, ...appEntries];
}
