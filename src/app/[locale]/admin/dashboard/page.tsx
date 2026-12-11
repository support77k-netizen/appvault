import type { Metadata } from "next";
import { redirect, notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/security/session";
import { AdminAppPanel } from "@/components/admin/AdminAppPanel";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: locale === "en" ? "Admin dashboard" : "لوحة التحكم", robots: { index: false, follow: false } };
}

type AppRow = {
  id: string;
  slug: string;
  name: string;
  category: string;
  version: string;
  isPublished: boolean;
  isFeatured: boolean;
  updatedAt: string;
  downloads: number;
  apkMedia: { id: string; isVerified: boolean; sha256: string | null } | null;
};

export default async function AdminDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const session = await getAdminSession().catch(() => null);
  if (!session) redirect(`/${locale}/admin/login`);

  const data = await prisma.app.findMany({
    orderBy: { updatedAt: "desc" },
    select: {
      id: true, slug: true, name: true, category: true, version: true,
      isPublished: true, isFeatured: true, updatedAt: true, downloads: true,
      apkMedia: { select: { id: true, isVerified: true, sha256: true } },
    },
  });
  const apps: AppRow[] = data.map((app) => ({ ...app, downloads: Number(app.downloads), updatedAt: app.updatedAt.toISOString() }));

  return (
    <div className="container-wide dashboard-page section-space">
      <AdminAppPanel initialApps={apps} csrfToken={session.csrfToken} email={session.email} locale={locale} />
      <style jsx>{`.dashboard-page { padding-top: 48px; }`}</style>
    </div>
  );
}
