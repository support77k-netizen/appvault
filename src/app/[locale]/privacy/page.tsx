import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: locale === "en" ? "Privacy policy" : "سياسة الخصوصية" };
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const ar = locale === "ar";
  return (
    <article className="container-narrow legal-page section-space">
      <div className="eyebrow">{ar ? "الشفافية أولاً" : "Transparency first"}</div>
      <h1>{ar ? "سياسة الخصوصية" : "Privacy policy"}</h1>
      <p className="legal-updated">{ar ? "آخر تحديث: 10 ديسمبر 2026" : "Last updated: December 10, 2026"}</p>
      {ar ? (
        <>
          <h2>1. مقدمة</h2><p>توضح هذه السياسة طريقة التعامل مع المعلومات عند استخدام موقع AppVault. الموقع مخصص لعرض تطبيقات أندرويد المستقلة وتوفير روابط تنزيلها.</p>
          <h2>2. المعلومات التي نجمعها</h2><p>قد نحفظ المعلومات التي ترسلها طوعاً عبر نموذج التواصل أو التقييم، مثل الاسم والبريد الإلكتروني ونص الرسالة أو التعليق. كما تسجل المنصة بيانات تشغيل وأمان محدودة، مثل أحداث تسجيل دخول لوحة الإدارة، وعدادات الحد من الطلبات. تُخزّن عناوين IP على شكل بصمة مشفّرة لأغراض الحد من إساءة الاستخدام، ولا تحفظ بصورتها الخام في سجل الأمان.</p>
          <h2>3. ملفات التطبيقات</h2><p>تُخزّن ملفات APK في مساحة تخزين خاصة. روابط التنزيل مؤقتة وموقعة، وتنتهي صلاحيتها تلقائياً. تعرض صفحة التطبيق بصمة SHA-256 عندما تكون متاحة حتى تتمكن من مقارنتها بعد التنزيل.</p>
          <h2>4. ملفات تعريف الارتباط</h2><p>يستخدم الموقع التخزين المحلي لتذكر تفضيل المظهر، ويستخدم لوحة الإدارة ملف ارتباط جلسة آمن من نوع HttpOnly عند تسجيل الدخول. لا يستخدم هذا القالب أدوات تتبع إعلانية افتراضياً.</p>
          <h2>5. مشاركة البيانات</h2><p>قد تعالج خدمات الاستضافة وقاعدة البيانات والتخزين السحابي البيانات اللازمة لتشغيل الموقع. لا تُباع بيانات النماذج إلى أطراف ثالثة. يجب مراجعة شروط مزودي الخدمة الذين تختارهم عند النشر.</p>
          <h2>6. الاحتفاظ والحذف</h2><p>تُحتفظ رسائل التواصل وسجلات الأمان بالقدر اللازم لإدارة الموقع وحمايته. يمكن طلب حذف رسالة عبر صفحة التواصل، مع مراعاة أي التزام قانوني أو أمني.</p>
          <h2>7. أمان المعلومات</h2><p>يستخدم الموقع اتصالات HTTPS وتدابير حماية مناسبة، لكن لا توجد وسيلة نقل أو تخزين آمنة بنسبة مطلقة. لا ترسل كلمات مرور أو بيانات مالية أو معلومات حساسة عبر النماذج.</p>
          <h2>8. التحديثات والتواصل</h2><p>قد تتغير هذه السياسة عند إضافة خدمات أو وظائف جديدة. سيظهر تاريخ التحديث في أعلى الصفحة. للاستفسارات استخدم صفحة التواصل.</p>
        </>
      ) : (
        <>
          <h2>1. Introduction</h2><p>This policy explains how AppVault handles information while you browse independent Android apps and download links.</p>
          <h2>2. Information we collect</h2><p>We may store information you voluntarily submit through contact or review forms, such as your name, email address, message, or comment. The platform also records limited operational and security data, such as admin sign-in events and rate-limit counters. IP addresses are stored as keyed hashes for abuse prevention rather than as raw values in the security log.</p>
          <h2>3. Application files</h2><p>APK files are stored in private object storage. Download links are signed, temporary, and expire automatically. An app page displays its SHA-256 checksum when available so you can compare it after download.</p>
          <h2>4. Cookies and local storage</h2><p>The site uses local storage to remember the appearance preference and a secure HttpOnly session cookie for administrator access. This starter does not enable advertising trackers by default.</p>
          <h2>5. Data sharing</h2><p>Hosting, database, and object-storage providers may process information required to operate the site. Submitted form data is not sold to third parties. Review the terms of the providers you select before deployment.</p>
          <h2>6. Retention and deletion</h2><p>Contact messages and security events are retained as reasonably necessary to operate and protect the site. You may request deletion of a message through the contact page, subject to legal or security obligations.</p>
          <h2>7. Information security</h2><p>The site uses HTTPS and appropriate safeguards, but no transmission or storage method is completely secure. Do not submit passwords, payment information, or sensitive personal data through public forms.</p>
          <h2>8. Changes and contact</h2><p>This policy may change when services or features are added. The revision date appears above. Use the contact page for questions.</p>
        </>
      )}
      <style jsx>{`
        h1 { margin: 16px 0 7px; font-size: clamp(2.4rem, 5vw, 3.6rem); font-weight: 900; letter-spacing: -.05em; }
        .legal-updated { color: var(--subtle); font-size: 11px; margin-bottom: 40px; }
        h2 { margin: 30px 0 8px; font-size: 1.15rem; font-weight: 800; }
        p { color: var(--muted); font-size: 13px; line-height: 2.05; }
      `}</style>
    </article>
  );
}
