import type { PublicApp } from "@/lib/types";

const screenshots = [
  "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9?auto=format&fit=crop&w=900&q=82",
  "https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&w=900&q=82",
  "https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&w=900&q=82",
];

const base = (input: Partial<PublicApp> & Pick<PublicApp, "slug" | "name" | "tagline" | "category">): PublicApp => ({
  id: input.slug,
  slug: input.slug,
  name: input.name,
  tagline: input.tagline,
  description:
    input.description ??
    `${input.name} is a thoughtfully designed independent Android app. It focuses on a clear workflow, dependable performance, and a calm interface that helps you get things done without unnecessary noise.`,
  category: input.category,
  version: input.version ?? "1.4.0",
  minAndroidVersion: input.minAndroidVersion ?? "Android 8.0+",
  fileSizeBytes: input.fileSizeBytes ?? 18_400_000,
  iconUrl: input.iconUrl ?? "",
  ratingAverage: input.ratingAverage ?? 4.8,
  ratingCount: input.ratingCount ?? 126,
  downloads: input.downloads ?? 12000,
  isFeatured: input.isFeatured ?? false,
  updatedAt: input.updatedAt ?? "2026-11-20T10:00:00.000Z",
  apkAvailable: input.apkAvailable ?? false,
  apkSha256: input.apkSha256 ?? null,
  screenshots: (input.screenshots ?? screenshots).map((url, index) => ({
    id: `${input.slug}-shot-${index + 1}`,
    url,
    alt: `${input.name} screen ${index + 1}`,
    sortOrder: index,
  })),
  changelogs: input.changelogs ?? [
    {
      id: `${input.slug}-change-1`,
      version: input.version ?? "1.4.0",
      notes: "تحسين الأداء وإصلاحات عامة وتجربة استخدام أكثر سلاسة.",
      releasedAt: "2026-11-20T10:00:00.000Z",
    },
  ],
  reviews: input.reviews ?? [],
});

export const demoApps: PublicApp[] = [
  base({ slug: "orbit-notes", name: "Orbit Notes", tagline: "أفكارك في مدار واحد", category: "Productivity", isFeatured: true, downloads: 25300, ratingCount: 312, ratingAverage: 4.9 }),
  base({ slug: "focus-flow", name: "FocusFlow", tagline: "مساحة هادئة لإنجاز أكثر", category: "Productivity", isFeatured: true, downloads: 19700, ratingCount: 228, ratingAverage: 4.8 }),
  base({ slug: "pulse-fit", name: "PulseFit", tagline: "لياقتك، بإيقاعك الخاص", category: "Health", isFeatured: true, downloads: 16200, ratingCount: 190, ratingAverage: 4.7 }),
  base({ slug: "vault-scan", name: "VaultScan", tagline: "حوّل مستنداتك إلى ملفات واضحة", category: "Utilities", downloads: 14100, ratingCount: 163, ratingAverage: 4.8 }),
  base({ slug: "pixel-tasks", name: "Pixel Tasks", tagline: "خطط يومك خطوة بخطوة", category: "Productivity", downloads: 11700, ratingCount: 144, ratingAverage: 4.6 }),
  base({ slug: "nova-weather", name: "Nova Weather", tagline: "طقس واضح دون ضجيج", category: "Lifestyle", downloads: 9800, ratingCount: 120, ratingAverage: 4.7 }),
  base({ slug: "cine-pocket", name: "CinePocket", tagline: "قائمتك السينمائية في جيبك", category: "Entertainment", downloads: 8700, ratingCount: 98, ratingAverage: 4.5 }),
  base({ slug: "budget-bloom", name: "Budget Bloom", tagline: "نظرة أهدأ على مصروفاتك", category: "Finance", downloads: 7600, ratingCount: 86, ratingAverage: 4.8 }),
  base({ slug: "code-pocket", name: "CodePocket", tagline: "ملاحظاتك البرمجية أينما كنت", category: "Developer Tools", downloads: 6100, ratingCount: 73, ratingAverage: 4.6 }),
  base({ slug: "sleep-atlas", name: "Sleep Atlas", tagline: "روتين بسيط لنوم أفضل", category: "Health", downloads: 5300, ratingCount: 61, ratingAverage: 4.7 }),
];
