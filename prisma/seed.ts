import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("Set DATABASE_URL before running the seed script.");
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

const seedApps = [
  ["orbit-notes", "Orbit Notes", "أفكارك في مدار واحد", "Productivity", true, 4.9],
  ["focus-flow", "FocusFlow", "مساحة هادئة لإنجاز أكثر", "Productivity", true, 4.8],
  ["pulse-fit", "PulseFit", "لياقتك، بإيقاعك الخاص", "Health", true, 4.7],
  ["vault-scan", "VaultScan", "حوّل مستنداتك إلى ملفات واضحة", "Utilities", false, 4.8],
  ["pixel-tasks", "Pixel Tasks", "خطط يومك خطوة بخطوة", "Productivity", false, 4.6],
  ["nova-weather", "Nova Weather", "طقس واضح دون ضجيج", "Lifestyle", false, 4.7],
  ["cine-pocket", "CinePocket", "قائمتك السينمائية في جيبك", "Entertainment", false, 4.5],
  ["budget-bloom", "Budget Bloom", "نظرة أهدأ على مصروفاتك", "Finance", false, 4.8],
  ["code-pocket", "CodePocket", "ملاحظاتك البرمجية أينما كنت", "Developer Tools", false, 4.6],
  ["sleep-atlas", "Sleep Atlas", "روتين بسيط لنوم أفضل", "Health", false, 4.7],
] as const;

async function main() {
  for (const [slug, name, tagline, category, isFeatured, ratingAverage] of seedApps) {
    await prisma.app.upsert({
      where: { slug },
      update: { name, tagline, category, isFeatured, ratingAverage },
      create: {
        slug,
        name,
        tagline,
        category,
        isFeatured,
        ratingAverage,
        ratingCount: 30 + slug.length * 7,
        downloads: BigInt(1000 + slug.length * 917),
        description: `${name} is a fictional demonstration app created to populate the starter catalogue. Replace this text, screenshots, and APK file with your own app information before publishing.`,
        version: "1.0.0",
        minAndroidVersion: "Android 8.0+",
        fileSizeBytes: BigInt(18_400_000),
        iconUrl: "https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&w=256&q=80",
        isPublished: true,
        changelogs: {
          create: {
            version: "1.0.0",
            notes: "Initial demonstration release. Replace with the actual release notes.",
          },
        },
      },
    });
  }
  console.log(`Seeded ${seedApps.length} demonstration apps.`);
}

main()
  .catch((error: unknown) => {
    console.error("Seed failed:", error instanceof Error ? error.message : "unknown error");
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
