"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowUpLeft, Globe2, Moon, Sun, Menu, X, ShieldCheck } from "lucide-react";
import { getDictionary, type Locale } from "@/lib/i18n";
import { useAppContext } from "@/components/layout/Providers";

export function SiteHeader({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useAppContext();
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [
    { href: `/${locale}`, label: t.nav.home },
    { href: `/${locale}/store`, label: t.nav.store },
    { href: `/${locale}/about`, label: t.nav.about },
    { href: `/${locale}/contact`, label: t.nav.contact },
  ];

  function switchLocale() {
    const next = locale === "ar" ? "en" : "ar";
    const updated = pathname.replace(/^\/(ar|en)(?=\/|$)/, `/${next}`);
    router.push(updated || `/${next}`);
    setMenuOpen(false);
  }

  return (
    <header className="site-header">
      <div className="container-wide header-inner">
        <Link href={`/${locale}`} className="brand-mark" aria-label="AppVault home">
          <span className="brand-symbol"><span /></span>
          <span className="brand-copy"><strong>APPVAULT</strong><small>INDEPENDENT ANDROID APPS</small></span>
        </Link>

        <nav className={`main-nav ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
          {links.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)} className={pathname === link.href ? "active" : ""}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <button type="button" className="icon-button" onClick={switchLocale} aria-label={locale === "ar" ? "Switch to English" : "التبديل إلى العربية"} title="Language">
            <Globe2 size={17} /><span>{locale === "ar" ? "EN" : "ع"}</span>
          </button>
          <button type="button" className="icon-button theme-button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={theme === "dark" ? "Enable light mode" : "Enable dark mode"}>
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <Link href={`/${locale}/admin/login`} className="admin-link" aria-label={t.nav.admin} title={t.nav.admin}><ShieldCheck size={16} /></Link>
          <button type="button" className="icon-button menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label={menuOpen ? "Close menu" : "Open menu"}>
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
      <style jsx>{`
        .site-header { position: sticky; z-index: 40; top: 0; border-bottom: 1px solid var(--line); background: color-mix(in srgb, var(--bg) 83%, transparent); backdrop-filter: blur(20px); }
        .header-inner { display: flex; height: 78px; align-items: center; justify-content: space-between; gap: 28px; }
        .brand-mark { display: inline-flex; align-items: center; gap: 11px; flex-shrink: 0; }
        .brand-symbol { width: 35px; height: 35px; display: grid; place-items: center; border: 1px solid rgba(139,124,255,.55); border-radius: 12px; background: linear-gradient(140deg, rgba(139,124,255,.3), rgba(89,215,201,.12)); transform: rotate(-8deg); }
        .brand-symbol span { width: 13px; height: 13px; border-radius: 4px; border: 2px solid #a99eff; box-shadow: 7px 0 0 -2px #59d7c9; }
        .brand-copy { display: grid; gap: 2px; line-height: 1; }
        .brand-copy strong { font-size: 13px; letter-spacing: .14em; font-weight: 900; }
        .brand-copy small { font-size: 8px; letter-spacing: .15em; color: var(--subtle); }
        .main-nav { display: flex; align-items: center; gap: 7px; }
        .main-nav a { padding: 10px 14px; border-radius: 10px; color: var(--muted); font-size: 13px; font-weight: 650; transition: background .16s ease, color .16s ease; }
        .main-nav a:hover, .main-nav a.active { color: var(--text); background: var(--panel-hover); }
        .header-actions { display: flex; align-items: center; gap: 8px; }
        .icon-button, .admin-link { min-width: 37px; height: 37px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; border: 1px solid var(--line); border-radius: 11px; color: var(--muted); background: var(--panel); }
        .icon-button span { font-size: 10px; font-weight: 800; }
        .icon-button:hover, .admin-link:hover { color: var(--text); border-color: var(--accent); }
        .menu-button { display: none; }
        @media (max-width: 760px) {
          .header-inner { height: 68px; }
          .brand-copy small { display: none; }
          .menu-button { display: inline-flex; }
          .main-nav { display: none; position: absolute; inset-inline: 14px; top: 76px; padding: 10px; border: 1px solid var(--line); border-radius: 16px; background: var(--panel-solid); box-shadow: var(--shadow); }
          .main-nav.is-open { display: grid; }
          .main-nav a { padding: 13px; }
          .admin-link { display: none; }
        }
      `}</style>
    </header>
  );
}
