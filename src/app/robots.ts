import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.SITE_URL ?? "https://example.com";
  return {
    rules: [
      { userAgent: "*", allow: ["/ar", "/en", "/ar/store", "/en/store", "/ar/apps/", "/en/apps/"], disallow: ["/api/", "/*/admin/"] },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
