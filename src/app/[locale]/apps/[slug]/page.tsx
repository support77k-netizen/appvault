import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDownToLine, ArrowUpLeft, CheckCircle2, Download, ShieldCheck, Star } from "lucide-react";
import { getPublicAppBySlug } from "@/lib/apps";
import { getDictionary, isLocale } from "@/lib/i18n";
import { AppIcon } from "@/components/store/AppIcon";
import { ReviewForm } from "@/components/store/ReviewForm";
import { CopyTextButton } from "@/components/store/CopyTextButton";

type PageProps = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const app = await getPublicAppBySlug(slug);
  if (!app) return { title: locale === "en" ? "App not found" : "التطبيق غير موجود" };
  return {
    title: app.name,
    description: app.tagline,
    alternates: { canonical: `/${locale}/apps/${app.slug}`, languages: { ar: `/ar/apps/${app.slug}`, en: `/en/apps/${app.slug}` } },
    openGraph: { title: `${app.name} — AppVault`, description: app.tagline, images: app.iconUrl ? [{ url: app.iconUrl }] : [] },
  };
}

function formatBytes(bytes: number, locale: string) {
  if (!bytes) return locale === "ar" ? "غير محدد" : "Not specified";
  const units = ["B", "MB", "GB"];
  const value = bytes >= 1024 ** 3 ? bytes / 1024 ** 3 : bytes / 1024 ** 2;
  const unit = bytes >= 1024 ** 3 ? units[2] : units[1];
  return `${new Intl.NumberFormat(locale === "ar" ? "ar-IQ" : "en-US", { maximumFractionDigits: 1 }).format(value)} ${unit}`;
}

function formatDate(date: Date | string, locale: string) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-IQ" : "en-US", { year: "numeric", month: "short", day: "numeric" }).format(new Date(date));
}

export default async function AppDetailPage({ params }: PageProps) {
  const { locale: value, slug } = await params;
  if (!isLocale(value)) notFound();
  const locale = value;
  const ar = locale === "ar";
  const t = getDictionary(locale);
  const app = await getPublicAppBySlug(slug);
  if (!app) notFound();

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: app.name,
    operatingSystem: "Android",
    applicationCategory: app.category,
    softwareVersion: app.version,
    description: app.description,
    aggregateRating: { "@type": "AggregateRating", ratingValue: app.ratingAverage, ratingCount: app.ratingCount, bestRating: 5, worstRating: 1 },
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <div className="container-wide app-detail-page section-space">
      <script type="application/ld+json">{JSON.stringify(structuredData).replace(/</g, "\\u003c")}</script>
      <Link href={`/${locale}/store`} className="back-link"><ArrowUpLeft size={15} /> {t.app.back}</Link>
      <section className="app-hero surface">
        <div className="app-main-info">
          <div className="app-title-row">
            <AppIcon app={app} size="large" />
            <div><span className="category-pill">{app.category}</span><h1>{app.name}</h1><p>{app.tagline}</p></div>
          </div>
          <div className="app-rating-row"><span className="stars"><Star size={15} fill="currentColor" /> {app.ratingAverage.toFixed(1)}</span><span>{app.ratingCount} {ar ? "تقييم" : "ratings"}</span><span className="dot-sep" /><span><Download size={14} /> {app.downloads.toLocaleString(ar ? "ar-IQ" : "en-US")} {t.app.downloads}</span></div>
          <div className="app-actions">
            {app.apkAvailable ? (
              <Link className="button-primary download-button" href={`/api/download/${app.slug}`}><ArrowDownToLine size={18} /> {t.app.download}</Link>
            ) : (
              <span className="button-secondary unavailable"><Download size={17} /> {t.app.noFile}</span>
            )}
            {app.apkAvailable && <span className="verified-label"><ShieldCheck size={15} /> {t.app.verified}</span>}
          </div>
        </div>
        <div className="app-meta-grid">
          <div><small>{t.app.version}</small><strong>{app.version}</strong></div>
          <div><small>{t.app.size}</small><strong>{formatBytes(app.fileSizeBytes, locale)}</strong></div>
          <div><small>{t.app.updated}</small><strong>{formatDate(app.updatedAt, locale)}</strong></div>
          <div><small>{t.app.android}</small><strong>{app.minAndroidVersion}</strong></div>
        </div>
      </section>

      {app.apkSha256 && (
        <section className="checksum surface">
          <div className="checksum-title"><CheckCircle2 size={17} /><div><strong>{t.app.checksum}</strong><small>{ar ? "قارن هذه البصمة بعد تنزيل الملف." : "Compare this value after downloading the APK."}</small></div></div>
          <code>{app.apkSha256}</code>
          <CopyTextButton value={app.apkSha256} label={t.app.copy} />
        </section>
      )}

      <div className="detail-columns">
        <div className="detail-main">
          <section className="detail-section"><div className="eyebrow">{ar ? "نظرة عامة" : "Overview"}</div><h2>{t.app.about}</h2><p className="description-text">{app.description}</p></section>
          {app.screenshots.length > 0 && (
            <section className="detail-section"><div className="eyebrow">{ar ? "داخل التطبيق" : "Inside the app"}</div><h2>{t.app.screenshots}</h2>
              <div className="screenshots-grid">{app.screenshots.map((shot) => <figure key={shot.id}><Image src={shot.url} alt={shot.alt} fill sizes="(max-width: 700px) 90vw, 360px" /><figcaption>{shot.alt}</figcaption></figure>)}</div>
            </section>
          )}
          <section className="detail-section"><div className="eyebrow">{ar ? "سجل الإصدارات" : "Release history"}</div><h2>{t.app.changelog}</h2>
            {app.changelogs.length ? <div className="timeline">{app.changelogs.map((entry) => <article key={entry.id}><div className="timeline-dot" /><div className="timeline-head"><strong>v{entry.version}</strong><time>{formatDate(entry.releasedAt, locale)}</time></div><p>{entry.notes}</p></article>)}</div> : <p className="muted">{ar ? "لا توجد تحديثات مسجلة." : "No release notes have been published."}</p>}
          </section>
          <section className="detail-section"><div className="eyebrow">{ar ? "من المجتمع" : "Community"}</div><h2>{t.app.reviews}</h2>
            {app.reviews.length ? <div className="reviews-list">{app.reviews.map((review) => <article className="review-card" key={review.id}><div className="review-head"><strong>{review.displayName}</strong><span className="stars"><Star size={13} fill="currentColor" /> {review.rating}.0</span></div><p>{review.comment}</p><time>{formatDate(review.createdAt, locale)}</time></article>)}</div> : <p className="muted">{ar ? "لا توجد تقييمات منشورة بعد. كن أول من يشارك رأيه." : "No reviews yet. Be the first to share your thoughts."}</p>}
          </section>
        </div>
        <aside className="detail-aside"><ReviewForm slug={app.slug} locale={locale} /><div className="trust-note"><ShieldCheck size={18} /><div><strong>{ar ? "تحميل أكثر وعياً" : "Download with confidence"}</strong><p>{ar ? "تحقق من مصدر التطبيق وبصمة SHA-256 قبل التثبيت." : "Check the publisher and SHA-256 checksum before installing."}</p></div></div></aside>
      </div>
      <style jsx>{`
        .app-detail-page { padding-top: 42px; }
        .back-link { display: inline-flex; align-items: center; gap: 7px; margin-bottom: 20px; color: var(--muted); font-size: 12px; }
        .back-link:hover { color: var(--text); }
        .app-hero { border-radius: 25px; padding: 30px; display: grid; grid-template-columns: 1.1fr .9fr; gap: 30px; }
        .app-title-row { display: flex; align-items: center; gap: 20px; }
        h1 { margin: 10px 0 5px; font-size: clamp(2rem, 4vw, 3.2rem); font-weight: 900; letter-spacing: -.05em; }
        .app-title-row p { margin: 0; color: var(--muted); font-size: 13px; }
        .app-rating-row { display: flex; align-items: center; gap: 11px; margin-top: 24px; color: var(--muted); font-size: 11px; }
        .app-rating-row > span { display: inline-flex; align-items: center; gap: 5px; }
        .stars { color: #f4be64 !important; }
        .dot-sep { width: 3px; height: 3px; border-radius: 50%; background: var(--subtle); }
        .app-actions { display: flex; align-items: center; gap: 13px; margin-top: 26px; flex-wrap: wrap; }
        .download-button { min-width: 160px; }
        .verified-label { display: inline-flex; align-items: center; gap: 6px; color: var(--accent-2); font-size: 11px; }
        .unavailable { color: var(--muted); }
        .app-meta-grid { display: grid; grid-template-columns: repeat(2,1fr); gap: 10px; align-content: center; }
        .app-meta-grid > div { display: grid; gap: 7px; min-height: 82px; padding: 15px; border: 1px solid var(--line); border-radius: 14px; background: rgba(255,255,255,.025); }
        .app-meta-grid small { color: var(--muted); font-size: 10px; }
        .app-meta-grid strong { font-size: 14px; }
        .checksum { display: flex; align-items: center; gap: 17px; padding: 15px 18px; margin-top: 14px; border-radius: 15px; }
        .checksum-title { display: flex; align-items: center; gap: 9px; flex-shrink: 0; }
        .checksum-title svg { color: var(--accent-2); }
        .checksum-title strong, .checksum-title small { display: block; }
        .checksum-title strong { font-size: 11px; }
        .checksum-title small { margin-top: 3px; color: var(--muted); font-size: 9px; }
        .checksum code { min-width: 0; flex: 1; overflow-wrap: anywhere; color: var(--muted); font-size: 10px; }
        .detail-columns { display: grid; grid-template-columns: minmax(0,1fr) 330px; gap: 34px; margin-top: 48px; align-items: start; }
        .detail-section { padding-block: 26px; border-bottom: 1px solid var(--line); }
        .detail-section:first-child { padding-top: 0; }
        .detail-section h2 { margin: 8px 0 15px; font-size: 1.55rem; font-weight: 850; }
        .description-text { color: var(--muted); line-height: 2; white-space: pre-line; }
        .screenshots-grid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 14px; }
        .screenshots-grid figure { position: relative; margin: 0; aspect-ratio: 9 / 16; overflow: hidden; border: 1px solid var(--line); border-radius: 16px; background: var(--panel-solid); }
        .screenshots-grid figure :global(img) { object-fit: cover; }
        .screenshots-grid figcaption { position: absolute; inset-inline: 0; bottom: 0; padding: 18px 12px 10px; color: white; font-size: 10px; background: linear-gradient(transparent,rgba(0,0,0,.75)); }
        .timeline { display: grid; gap: 20px; }
        .timeline article { position: relative; padding-inline-start: 19px; border-inline-start: 1px solid var(--line); }
        .timeline-dot { position: absolute; top: 3px; inset-inline-start: -5px; width: 9px; height: 9px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 5px rgba(139,124,255,.13); }
        .timeline-head { display: flex; justify-content: space-between; gap: 16px; }
        .timeline-head strong { font-size: 13px; }
        .timeline-head time, .review-card time { color: var(--subtle); font-size: 10px; }
        .timeline p { color: var(--muted); font-size: 12px; line-height: 1.8; white-space: pre-line; }
        .reviews-list { display: grid; gap: 10px; }
        .review-card { padding: 15px; border: 1px solid var(--line); border-radius: 14px; background: var(--panel); }
        .review-head { display: flex; justify-content: space-between; gap: 12px; }
        .review-head strong { font-size: 12px; }
        .review-card p { color: var(--muted); font-size: 12px; line-height: 1.8; }
        .detail-aside { display: grid; gap: 14px; position: sticky; top: 100px; }
        .trust-note { display: flex; gap: 12px; padding: 17px; border: 1px solid rgba(89,215,201,.22); border-radius: 17px; background: rgba(89,215,201,.055); }
        .trust-note svg { color: var(--accent-2); flex-shrink: 0; }
        .trust-note strong { font-size: 12px; }
        .trust-note p { margin: 6px 0 0; color: var(--muted); font-size: 10px; line-height: 1.8; }
        @media(max-width:900px) { .app-hero { grid-template-columns: 1fr; } .detail-columns { grid-template-columns: 1fr; } .detail-aside { position: static; } }
        @media(max-width:600px) { .app-hero { padding: 20px; } .app-title-row { align-items: start; gap: 14px; } .app-rating-row { flex-wrap: wrap; } .checksum { flex-wrap: wrap; } .checksum code { flex-basis: 100%; order: 3; } .screenshots-grid { grid-template-columns: repeat(2, minmax(0,1fr)); gap: 9px; } }
      `}</style>
    </div>
  );
}
