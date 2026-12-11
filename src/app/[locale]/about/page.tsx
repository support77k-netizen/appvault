import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Code2, Fingerprint, Layers3, Sparkles } from "lucide-react";
import { isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: locale === "en" ? "About the developer" : "من أنا" };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const ar = locale === "ar";
  const features = [
    { Icon: Layers3, title: ar ? "تجربة واضحة" : "Clear experiences", text: ar ? "واجهات عملية تقلل التعقيد وتضع الوظيفة في المقدمة." : "Practical interfaces that reduce friction and put the task first." },
    { Icon: Fingerprint, title: ar ? "احترام الخصوصية" : "Privacy by design", text: ar ? "تقليل البيانات المطلوبة وتوضيح ما يحتاجه كل تطبيق." : "Collect less data and make each app's requirements transparent." },
    { Icon: Code2, title: ar ? "تطوير مستمر" : "Continuous craft", text: ar ? "تحسينات مدروسة وإصلاحات تصل مع الإصدارات الجديدة." : "Intentional improvements and fixes delivered through releases." },
  ];
  return (
    <div className="container-wide about-page section-space">
      <section className="about-hero">
        <div className="eyebrow"><Sparkles size={13} /> {ar ? "وراء كل تطبيق فكرة" : "Every app starts with an idea"}</div>
        <h1>{ar ? <>مطور مستقل،<br /><span className="gradient-text">واهتمام بالتفاصيل.</span></> : <>Independent development.<br /><span className="gradient-text">Care in every detail.</span></>}</h1>
        <p>{ar ? "AppVault مساحة تجمع تطبيقات أندرويد أطورها بشكل مستقل. الهدف ليس كثرة الميزات، بل بناء أدوات مفيدة وسهلة الاستخدام، مع اهتمام بالأداء والخصوصية." : "AppVault is a home for Android apps built independently. The goal is not feature bloat, but useful, easy-to-use tools with attention to performance and privacy."}</p>
      </section>
      <section className="values-grid">
        {features.map(({ Icon, title, text }, index) => <article key={title} className="surface"><span className="value-index">0{index + 1}</span><span className="value-icon"><Icon size={21} /></span><h2>{title}</h2><p>{text}</p></article>)}
      </section>
      <div className="about-note"><strong>{ar ? "تواصل مفتوح" : "Open to conversations"}</strong><p>{ar ? "للاقتراحات أو الإبلاغ عن مشكلة أو التعاون، استخدم صفحة التواصل." : "For suggestions, bug reports, or collaboration, use the contact page."}</p><a href={`/${locale}/contact`} className="button-secondary">{ar ? "تواصل معي" : "Get in touch"}</a></div>
      <style jsx>{`
        .about-hero { max-width: 850px; padding-block: 30px 70px; }
        h1 { margin: 21px 0; font-size: clamp(2.8rem, 6vw, 5.2rem); line-height: 1.2; font-weight: 900; letter-spacing: -.055em; }
        .about-hero p { max-width: 660px; color: var(--muted); font-size: 1.04rem; line-height: 2; }
        .values-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 16px; }
        .values-grid article { position: relative; padding: 26px; border-radius: 21px; }
        .value-index { position: absolute; top: 18px; inset-inline-end: 20px; color: var(--subtle); font-size: 10px; letter-spacing: .12em; }
        .value-icon { width: 46px; height: 46px; display: grid; place-items: center; border-radius: 14px; color: var(--accent-2); background: rgba(89,215,201,.1); }
        h2 { margin: 22px 0 8px; font-size: 1.1rem; }
        .values-grid p, .about-note p { color: var(--muted); font-size: 12px; line-height: 1.9; }
        .about-note { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; margin-top: 20px; padding: 25px; border: 1px solid var(--line); border-radius: 20px; background: rgba(139,124,255,.055); }
        .about-note strong { font-size: 14px; }
        .about-note p { flex: 1; margin: 0; }
        @media(max-width:760px) { .values-grid { grid-template-columns: 1fr; } .about-hero { padding-bottom: 40px; } }
      `}</style>
    </div>
  );
}
