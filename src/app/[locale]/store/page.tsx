import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpLeft, PackageSearch } from "lucide-react";
import { getPublicApps } from "@/lib/apps";
import { getDictionary, isLocale } from "@/lib/i18n";
import { StoreFilters } from "@/components/store/StoreFilters";
import { AppGrid } from "@/components/store/AppGrid";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string | string[]; category?: string | string[]; sort?: string | string[] }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en"
    ? { title: "Android app store", description: "Browse independent Android apps by category, rating, or update date." }
    : { title: "متجر تطبيقات أندرويد", description: "تصفّح التطبيقات المستقلة حسب التصنيف والتقييم وتاريخ التحديث." };
}

export default async function StorePage({ params, searchParams }: PageProps) {
  const { locale: value } = await params;
  if (!isLocale(value)) notFound();
  const locale = value;
  const ar = locale === "ar";
  const t = getDictionary(locale);
  const query = await searchParams;
  const q = (Array.isArray(query.q) ? query.q[0] : query.q ?? "").trim().slice(0, 80);
  const category = (Array.isArray(query.category) ? query.category[0] : query.category ?? "").slice(0, 60);
  const sort = (Array.isArray(query.sort) ? query.sort[0] : query.sort ?? "latest");
  const allApps = await getPublicApps();
  const categories = [...new Set(allApps.map((app) => app.category))].sort();

  let apps = allApps.filter((app) => {
    const matchesCategory = !category || app.category === category;
    const search = q.toLocaleLowerCase(locale);
    const matchesQuery = !search || [app.name, app.tagline, app.description, app.category].some((field) => field.toLocaleLowerCase(locale).includes(search));
    return matchesCategory && matchesQuery;
  });
  if (sort === "popular") apps = [...apps].sort((a, b) => b.downloads - a.downloads);
  else if (sort === "rated") apps = [...apps].sort((a, b) => b.ratingAverage - a.ratingAverage);
  else apps = [...apps].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  return (
    <div className="container-wide store-page section-space">
      <div className="store-intro">
        <div>
          <div className="eyebrow">{t.store.eyebrow}</div>
          <h1>{t.store.title}</h1>
          <p>{t.store.description}</p>
        </div>
        <div className="store-count surface"><PackageSearch size={20} /><strong>{apps.length.toString().padStart(2, "0")}</strong><span>{t.store.count}</span></div>
      </div>

      <StoreFilters locale={locale} categories={categories} initialQuery={q} initialCategory={category} initialSort={sort} />
      <div className="results-row">
        <span>{ar ? "النتائج المتاحة" : "Available results"} <strong>{apps.length}</strong></span>
        {(q || category) && <Link href={`/${locale}/store`} className="clear-link">{t.store.reset} <ArrowUpLeft size={13} /></Link>}
      </div>
      <AppGrid apps={apps} locale={locale} emptyText={t.store.empty} />
      <style jsx>{`
        .store-page { padding-top: 74px; }
        .store-intro { display: flex; align-items: end; justify-content: space-between; gap: 24px; margin-bottom: 30px; }
        h1 { margin: 14px 0 10px; font-size: clamp(2.3rem, 5vw, 4.2rem); line-height: 1.15; font-weight: 900; letter-spacing: -.055em; }
        .store-intro p { margin: 0; color: var(--muted); line-height: 1.8; max-width: 580px; }
        .store-count { display: flex; align-items: center; gap: 10px; padding: 16px 18px; border-radius: 16px; white-space: nowrap; }
        .store-count svg { color: var(--accent-2); }
        .store-count strong { font-size: 23px; }
        .store-count span { color: var(--muted); font-size: 11px; }
        .results-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; color: var(--muted); font-size: 11px; }
        .results-row strong { color: var(--text); margin-inline-start: 5px; }
        .clear-link { display: inline-flex; align-items: center; gap: 5px; color: var(--accent-2); }
        @media(max-width:650px) { .store-page { padding-top: 48px; } .store-intro { display: grid; } .store-count { width: fit-content; } }
      `}</style>
    </div>
  );
}
