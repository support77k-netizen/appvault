import type { Metadata } from "next";
import { redirect, notFound } from "next/navigation";
import { Fingerprint, ShieldCheck } from "lucide-react";
import { isLocale } from "@/lib/i18n";
import { getAdminSession } from "@/lib/security/session";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: locale === "en" ? "Administrator sign in" : "دخول الإدارة", robots: { index: false, follow: false } };
}

export default async function AdminLoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: value } = await params;
  if (!isLocale(value)) notFound();
  const session = await getAdminSession().catch(() => null);
  if (session) redirect(`/${value}/admin/dashboard`);
  const ar = value === "ar";
  return (
    <div className="admin-login-page">
      <div className="login-orb login-orb-a" /><div className="login-orb login-orb-b" />
      <section className="login-card surface">
        <div className="login-emblem"><ShieldCheck size={25} /></div>
        <div className="eyebrow"><Fingerprint size={13} /> {ar ? "منطقة محمية" : "Protected area"}</div>
        <h1>{ar ? "مرحباً بعودتك." : "Welcome back."}</h1>
        <p>{ar ? "سجّل الدخول باستخدام بياناتك ورمز المصادقة الثنائية." : "Sign in with your credentials and two-factor authentication code."}</p>
        <AdminLoginForm locale={value} />
        <div className="login-security"><ShieldCheck size={14} /> {ar ? "جلسة مشفرة · مراقبة محاولات الدخول" : "Encrypted session · Sign-in monitoring"}</div>
      </section>
      <style jsx>{`
        .admin-login-page { position: relative; min-height: 76vh; display: grid; place-items: center; overflow: hidden; padding: 55px 18px; }
        .login-card { position: relative; z-index: 2; width: min(450px,100%); padding: 32px; border-radius: 26px; }
        .login-emblem { display: grid; place-items: center; width: 56px; height: 56px; margin-bottom: 24px; border: 1px solid rgba(139,124,255,.4); border-radius: 18px; color: #b6adff; background: rgba(139,124,255,.13); }
        h1 { margin: 14px 0 8px; font-size: 2.25rem; font-weight: 900; letter-spacing: -.05em; }
        .login-card > p { margin: 0 0 25px; color: var(--muted); font-size: 12px; line-height: 1.8; }
        .login-security { display: flex; align-items: center; justify-content: center; gap: 7px; margin-top: 21px; padding-top: 17px; border-top: 1px solid var(--line); color: var(--subtle); font-size: 10px; }
        .login-security svg { color: var(--accent-2); }
        .login-orb { position: absolute; width: 360px; height: 360px; border-radius: 50%; filter: blur(90px); opacity: .13; }
        .login-orb-a { top: 4%; inset-inline-start: 12%; background: #8172f5; }
        .login-orb-b { bottom: 0; inset-inline-end: 10%; background: #4dc9b8; }
        @media(max-width:500px) { .login-card { padding: 23px; } }
      `}</style>
    </div>
  );
}
