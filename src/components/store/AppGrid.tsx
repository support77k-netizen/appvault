import type { PublicApp } from "@/lib/types";
import type { Locale } from "@/lib/i18n";
import { AppCard } from "@/components/store/AppCard";

export function AppGrid({ apps, locale, emptyText }: { apps: PublicApp[]; locale: Locale; emptyText?: string }) {
  if (apps.length === 0) {
    return (
      <div className="surface" style={{ padding: 42, borderRadius: 22, textAlign: "center" }}>
        <p className="muted">{emptyText ?? "لا توجد تطبيقات حالياً."}</p>
      </div>
    );
  }
  return <div className="card-grid">{apps.map((app) => <AppCard key={app.id} app={app} locale={locale} />)}</div>;
}
