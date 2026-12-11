import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpLeft, ArrowDownLeft, Download, ShieldCheck, Sparkles, WandSparkles, Activity, LayoutGrid, Code2 } from "lucide-react";
import { notFound } from "next/navigation";
import { getPublicApps } from "@/lib/apps";
import { getDictionary, isLocale } from "@/lib/i18n";
import { AppGrid } from "@/components/store/AppGrid";
import { HeroVisual } from "@/components/3d/HeroVisual";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const ar = locale !== "en";
  return {
    title: ar ? "تطبيقات أندرويد مستقلة، مصممة بعناية" : "Independent Android apps, thoughtfully made",
    description: ar ? "اكتشف أدوات أندرويد عملية بواجهة واضحة وملفات تحميل موثوقة." : "Discover useful Android tools with clear design and trusted downloads.",
  };
}

export default async function HomePage({ params }: PageProps) {
  const { locale: localeValue } = await params;
  if (!isLocale(localeValue)) notFound();
  const locale = localeValue;
  const t = getDictionary(locale);
  const ar = locale === "ar";
  const apps = await getPublicApps();
  const featured = apps.filter((app) => app.isFeatured).slice(0, 4);
  const latest = [...apps].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 4);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "AppVault",
    applicationCategory: "MobileApplication",
    operatingSystem: "Android",
    description: t.hero.description,
    url: `${process.env.SITE_URL ?? "https://example.com"}/${locale}`,
  };

  return (
    <>
      <script type="application/ld+json">{JSON.stringify(structuredData).replace(/</g, "\\u003c")}</script>
      <section className="hero-section">
        <div className="hero-backdrop grid-overlay" />
        <div className="hero-glow hero-glow-a" />
        <div className="hero-glow hero-glow-b" />
        <div className="container-wide hero-layout">
          <div className="hero-copy">
            <div className="eyebrow"><Sparkles size={13} /> {t.hero.eyebrow}</div>
            <h1>{t.hero.title.split("\n").map((line, index) => <span key={line} className={index === 1 ? "gradient-text" : ""}>{line}{index === 0 ? <br /> : null}</span>)}</h1>
            <p className="hero-description">{t.hero.description}</p>
            <div className="hero-actions">
              <Link href={`/${locale}/store`} className="button-primary">{t.hero.cta} {ar ? <ArrowUpLeft size={17} /> : <ArrowDownLeft size={17} />}</Link>
              <Link href={`/${locale}/about`} className="button-secondary">{t.hero.secondary}</Link>
            </div>
            <div className="hero-proof">
              <span><ShieldCheck size={15} /> {ar ? "ملفات موثوقة" : "Trusted files"}</span>
              <span><Activity size={15} /> {ar ? "تحديثات متواصلة" : "Ongoing updates"}</span>
              <span><WandSparkles size={15} /> {ar ? "تجربة بلا ازدحام" : "Clutter-free UX"}</span>
            </div>
          </div>
          <div className="hero-visual-wrap">
            <div className="hero-orbit hero-orbit-large" />
            <div className="hero-orbit hero-orbit-small" />
            <HeroVisual />
            <div className="floating-note note-top surface">
              <span className="note-indicator" />
              <div><strong>{ar ? "تفاصيل مدروسة" : "Thoughtful details"}</strong><small>{ar ? "كل نقرة لها سبب" : "Every interaction matters"}</small></div>
            </div>
            <div className="floating-note note-bottom surface">
              <span className="note-icon"><Download size={16} /></span>
              <div><strong>SHA-256</strong><small>{ar ? "تحقق من سلامة الملف" : "Verify every release"}</small></div>
            </div>
          </div>
        </div>
        <div className="container-wide hero-stats">
          <div><strong>10<span>+</span></strong><small>{t.home.statsApps}</small></div>
          <div><strong>24<span>/7</span></strong><small>{t.home.statsUpdates}</small></div>
          <div><strong><ShieldCheck size={22} /></strong><small>{t.home.statsFocus}</small></div>
          <div className="stats-caption">{ar ? "مكتبة صغيرة تنمو مع كل إصدار جديد." : "A focused library that grows with every release."}</div>
        </div>
      </section>

      <section className="container-wide section-space">
        <div className="section-heading">
          <div><div className="eyebrow">{ar ? "مختارة بعناية" : "Curated selection"}</div><h2>{t.home.featured}</h2><p>{t.home.featuredDescription}</p></div>
          <Link className="button-secondary" href={`/${locale}/store`}>{t.home.all} {ar ? <ArrowUpLeft size={15} /> : <ArrowDownLeft size={15} />}</Link>
        </div>
        <AppGrid apps={featured.length ? featured : apps.slice(0, 4)} locale={locale} />
      </section>

      <section className="container-wide section-space latest-section">
        <div className="section-heading">
          <div><div className="eyebrow">{ar ? "آخر الإصدارات" : "Latest releases"}</div><h2>{t.home.latest}</h2><p>{t.home.latestDescription}</p></div>
          <span className="live-marker"><i /> {ar ? "تحديثات حديثة" : "Recently updated"}</span>
        </div>
        <AppGrid apps={latest} locale={locale} />
      </section>

      <section className="container-wide category-strip">
        <div className="category-heading"><div className="eyebrow">{ar ? "استكشف حسب احتياجك" : "Explore by intent"}</div><h2>{ar ? "كل أداة في مكانها." : "A tool for every workflow."}</h2></div>
        <div className="category-tiles">
          {[
            { title: ar ? "الإنتاجية" : "Productivity", count: apps.filter((app) => app.category === "Productivity").length, Icon: LayoutGrid, color: "violet", key: "Productivity" },
            { title: ar ? "الأدوات" : "Utilities", count: apps.filter((app) => app.category === "Utilities").length, Icon: WandSparkles, color: "mint", key: "Utilities" },
            { title: ar ? "الصحة" : "Health", count: apps.filter((app) => app.category === "Health").length, Icon: Activity, color: "orange", key: "Health" },
            { title: ar ? "للمطورين" : "Developer tools", count: apps.filter((app) => app.category === "Developer Tools").length, Icon: Code2, color: "blue", key: "Developer Tools" },
          ].map(({ title, count, Icon, color, key }) => (
            <Link key={key} href={`/${locale}/store?category=${encodeURIComponent(key)}`} className={`category-tile ${color}`}>
              <span className="category-icon"><Icon size={19} /></span><span><strong>{title}</strong><small>{count} {ar ? "تطبيقات" : "apps"}</small></span><ArrowUpLeft size={16} className="category-arrow" />
            </Link>
          ))}
        </div>
      </section>
      <style jsx>{`
        .hero-section { position: relative; padding: 72px 0 20px; isolation: isolate; }
        .hero-backdrop { position: absolute; z-index: -3; inset: 0 0 15%; opacity: .52; }
        .hero-glow { position: absolute; z-index: -2; width: 470px; height: 470px; border-radius: 50%; filter: blur(90px); opacity: .17; pointer-events: none; }
        .hero-glow-a { top: 5%; inset-inline-end: 12%; background: #7464ee; }
        .hero-glow-b { bottom: 6%; inset-inline-start: 17%; background: #3bbbac; opacity: .1; }
        .hero-layout { display: grid; grid-template-columns: 1.05fr .95fr; align-items: center; gap: 25px; min-height: 515px; }
        .hero-copy { position: relative; z-index: 3; padding-block: 30px; }
        .hero-copy h1 { margin: 25px 0 20px; font-size: clamp(2.8rem, 5.5vw, 5.35rem); line-height: 1.18; font-weight: 900; letter-spacing: -.055em; white-space: pre-line; }
        .hero-description { max-width: 520px; color: var(--muted); font-size: 1rem; line-height: 2; }
        .hero-actions { display: flex; flex-wrap: wrap; gap: 11px; margin-top: 28px; }
        .hero-proof { display: flex; flex-wrap: wrap; gap: 18px; margin-top: 38px; color: var(--subtle); font-size: 11px; }
        .hero-proof span { display: inline-flex; align-items: center; gap: 7px; }
        .hero-proof svg { color: var(--accent-2); }
        .hero-visual-wrap { position: relative; height: 535px; display: grid; place-items: center; isolation: isolate; }
        .hero-orbit { position: absolute; border: 1px solid rgba(160,164,220,.18); border-radius: 50%; transform: rotate(-25deg); }
        .hero-orbit-large { width: 445px; height: 445px; }
        .hero-orbit-small { width: 350px; height: 350px; border-style: dashed; opacity: .6; }
        .floating-note { position: absolute; z-index: 8; display: flex; align-items: center; gap: 11px; padding: 13px 15px; border-radius: 15px; box-shadow: 0 15px 40px rgba(0,0,0,.2); }
        .floating-note strong { display: block; font-size: 11px; }
        .floating-note small { display: block; color: var(--muted); margin-top: 4px; font-size: 9px; }
        .note-top { top: 90px; inset-inline-end: 4px; }
        .note-bottom { bottom: 94px; inset-inline-start: -3px; }
        .note-indicator { width: 9px; height: 9px; border-radius: 50%; background: #59d7c9; box-shadow: 0 0 0 5px rgba(89,215,201,.12); }
        .note-icon { width: 32px; height: 32px; display: grid; place-items: center; border-radius: 10px; color: #a79cff; background: rgba(139,124,255,.14); }
        .hero-stats { display: grid; grid-template-columns: repeat(3, 1fr) 1.7fr; align-items: center; gap: 20px; margin-top: 24px; padding: 22px 0 0; border-top: 1px solid var(--line); }
        .hero-stats > div:not(.stats-caption) { display: grid; gap: 5px; }
        .hero-stats strong { display: flex; align-items: center; gap: 3px; font-size: 24px; font-weight: 900; letter-spacing: -.04em; }
        .hero-stats strong span { color: var(--accent-2); font-size: 15px; }
        .hero-stats small { color: var(--muted); font-size: 10px; }
        .hero-stats svg { color: var(--accent-2); }
        .stats-caption { justify-self: end; max-width: 230px; color: var(--subtle); font-size: 11px; line-height: 1.8; }
        .live-marker { display: inline-flex; align-items: center; gap: 8px; color: var(--muted); font-size: 11px; }
        .live-marker i { width: 7px; height: 7px; border-radius: 50%; background: var(--accent-2); box-shadow: 0 0 0 4px rgba(89,215,201,.1); }
        .category-strip { padding: 34px; margin-block: 30px 84px; border: 1px solid var(--line); border-radius: 26px; background: linear-gradient(120deg, rgba(139,124,255,.08), rgba(89,215,201,.035)); }
        .category-heading { display: flex; align-items: end; justify-content: space-between; margin-bottom: 25px; }
        .category-heading h2 { margin: 10px 0 0; font-size: 1.65rem; font-weight: 850; }
        .category-tiles { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
        .category-tile { display: flex; align-items: center; gap: 12px; padding: 14px; border: 1px solid var(--line); border-radius: 17px; background: var(--panel); transition: transform .18s ease, border-color .18s ease; }
        .category-tile:hover { transform: translateY(-3px); border-color: var(--accent); }
        .category-icon { width: 39px; height: 39px; display: grid; place-items: center; border-radius: 12px; }
        .category-tile strong, .category-tile small { display: block; }
        .category-tile strong { font-size: 12px; }
        .category-tile small { margin-top: 5px; color: var(--muted); font-size: 10px; }
        .category-arrow { margin-inline-start: auto; color: var(--subtle); }
        .violet .category-icon { color: #a69cff; background: rgba(139,124,255,.14); }
        .mint .category-icon { color: #69decb; background: rgba(89,215,201,.13); }
        .orange .category-icon { color: #f5a47e; background: rgba(253,157,116,.13); }
        .blue .category-icon { color: #7eafff; background: rgba(100,155,255,.13); }
        @media(max-width:900px) { .hero-layout { grid-template-columns: 1fr 0.8fr; } .hero-visual-wrap { height: 455px; } .hero-orbit-large { width: 340px; height: 340px; } .hero-orbit-small { width: 275px; height: 275px; } .hero-stats { grid-template-columns: repeat(3, 1fr); } .stats-caption { display: none; } }
        @media(max-width:700px) { .hero-section { padding-top: 44px; } .hero-layout { display: flex; flex-direction: column; align-items: stretch; gap: 0; } .hero-copy { padding-bottom: 0; } .hero-copy h1 { font-size: clamp(2.6rem, 12vw, 4rem); } .hero-description { font-size: .91rem; } .hero-proof { gap: 12px; margin-top: 26px; } .hero-visual-wrap { height: 390px; margin-top: -10px; } .hero-orbit-large { width: 310px; height: 310px; } .hero-orbit-small { width: 250px; height: 250px; } .note-top { top: 32px; inset-inline-end: 0; } .note-bottom { bottom: 30px; inset-inline-start: 0; } .hero-stats { gap: 10px; padding-top: 17px; } .hero-stats strong { font-size: 20px; } .hero-stats small { font-size: 9px; } .category-strip { padding: 20px; } .category-heading { display: block; } .category-tiles { grid-template-columns: repeat(2,1fr); } }
        @media(max-width:390px) { .category-tiles { grid-template-columns: 1fr; } .hero-visual-wrap { height: 350px; } }
      `}</style>
    </>
  );
}
