import { prisma } from "@/lib/prisma";
import { demoApps } from "@/lib/demo-data";
import type { PublicApp } from "@/lib/types";

function mapDatabaseApp(app: {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  version: string;
  minAndroidVersion: string;
  fileSizeBytes: bigint;
  iconUrl: string;
  ratingAverage: number;
  ratingCount: number;
  downloads: bigint;
  isFeatured: boolean;
  updatedAt: Date;
  apkMedia: { sha256: string | null; isVerified: boolean } | null;
  screenshots: { id: string; url: string; alt: string; sortOrder: number }[];
  changelogs: { id: string; version: string; notes: string; releasedAt: Date }[];
  reviews: { id: string; displayName: string; rating: number; comment: string; createdAt: Date }[];
}): PublicApp {
  return {
    id: app.id,
    slug: app.slug,
    name: app.name,
    tagline: app.tagline,
    description: app.description,
    category: app.category,
    version: app.version,
    minAndroidVersion: app.minAndroidVersion,
    fileSizeBytes: Number(app.fileSizeBytes),
    iconUrl: app.iconUrl,
    ratingAverage: app.ratingAverage,
    ratingCount: app.ratingCount,
    downloads: Number(app.downloads),
    isFeatured: app.isFeatured,
    updatedAt: app.updatedAt,
    apkAvailable: Boolean(app.apkMedia?.isVerified),
    apkSha256: app.apkMedia?.sha256 ?? null,
    screenshots: app.screenshots,
    changelogs: app.changelogs,
    reviews: app.reviews,
  };
}

const publicInclude = {
  apkMedia: { select: { sha256: true, isVerified: true } },
  screenshots: { orderBy: { sortOrder: "asc" as const } },
  changelogs: { orderBy: { releasedAt: "desc" as const }, take: 8 },
  reviews: { where: { isApproved: true }, orderBy: { createdAt: "desc" as const }, take: 8 },
};

export async function getPublicApps(): Promise<PublicApp[]> {
  try {
    const apps = await prisma.app.findMany({
      where: { isPublished: true },
      include: publicInclude,
      orderBy: [{ isFeatured: "desc" }, { updatedAt: "desc" }],
    });
    if (apps.length > 0) return apps.map(mapDatabaseApp);
  } catch (error) {
    console.warn("Database app list unavailable; using demonstration catalogue.", error instanceof Error ? error.name : "unknown");
  }
  return process.env.NODE_ENV === "production" ? [] : demoApps;
}

export async function getPublicAppBySlug(slug: string): Promise<PublicApp | null> {
  try {
    const app = await prisma.app.findFirst({ where: { slug, isPublished: true }, include: publicInclude });
    if (app) return mapDatabaseApp(app);
  } catch (error) {
    console.warn("Database app detail unavailable; using demonstration catalogue.", error instanceof Error ? error.name : "unknown");
  }
  return process.env.NODE_ENV === "production" ? null : demoApps.find((app) => app.slug === slug) ?? null;
}
