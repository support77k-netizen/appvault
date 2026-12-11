import Link from "next/link";
import { Github, ArrowUpRight } from "lucide-react";
import { getDictionary, type Locale } from "@/lib/i18n";

export function SiteFooter({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="container-wide footer-main">
        <div>
          <Link href={`/${locale}`} className="footer-brand">APPVAULT<span>●</span></Link>
          <p>{t.footer.note}</p>
        </div>
        <div className="footer-links">
          <Link href={`/${locale}/store`}>{t.nav.store}</Link>
          <Link href={`/${locale}/about`}>{t.nav.about}</Link>
          <Link href={`/${locale}/contact`}>{t.nav.contact}</Link>
          <Link href={`/${locale}/privacy`}>{locale === "ar" ? "الخصوصية" : "Privacy"}</Link>
          <Link href={`/${locale}/terms`}>{locale === "ar" ? "الشروط" : "Terms"}</Link>
        </div>
      </div>
      <div className="container-wide footer-bottom">
        <span>© {year} AppVault. {t.footer.rights}</span>
        <span className="footer-credit">BUILT WITH INTENTION <ArrowUpRight size={13} /></span>
      </div>
      <style jsx>{`
        .site-footer { border-top: 1px solid var(--line); margin-top: 64px; background: color-mix(in srgb, var(--bg-soft) 65%, transparent); }
        .footer-main { display: flex; justify-content: space-between; align-items: start; gap: 30px; padding-block: 42px; }
        .footer-brand { font-size: 15px; font-weight: 900; letter-spacing: .14em; }
        .footer-brand span { margin-inline-start: 8px; color: var(--accent-2); font-size: 10px; }
        .footer-main p { color: var(--muted); font-size: 13px; margin: 10px 0 0; }
        .footer-links { display: flex; flex-wrap: wrap; gap: 20px; color: var(--muted); font-size: 12px; }
        .footer-links a:hover { color: var(--text); }
        .footer-bottom { display: flex; justify-content: space-between; gap: 20px; padding-block: 17px; border-top: 1px solid var(--line); color: var(--subtle); font-size: 11px; }
        .footer-credit { display: flex; align-items: center; gap: 6px; letter-spacing: .12em; }
        @media(max-width:650px) { .footer-main { display: grid; } .footer-links { gap: 14px; } .footer-bottom { display: grid; } }
      `}</style>
    </footer>
  );
}
