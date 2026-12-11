import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: locale === "en" ? "Terms of use" : "شروط الاستخدام" };
}

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const ar = locale === "ar";
  return (
    <article className="container-narrow legal-page section-space">
      <div className="eyebrow">{ar ? "استخدام مسؤول" : "Responsible use"}</div>
      <h1>{ar ? "شروط الاستخدام" : "Terms of use"}</h1>
      <p className="legal-updated">{ar ? "آخر تحديث: 10 ديسمبر 2026" : "Last updated: December 10, 2026"}</p>
      {ar ? (
        <>
          <h2>1. قبول الشروط</h2><p>باستخدام الموقع فإنك توافق على هذه الشروط وسياسة الخصوصية. إذا لم توافق عليها، يرجى عدم استخدام الموقع.</p>
          <h2>2. التطبيقات والتنزيل</h2><p>تُعرض التطبيقات لأغراض معلوماتية وتُتاح ملفات التنزيل عندما يوفّرها المطور. تحقق من اسم الحزمة والمصدر وبصمة SHA-256 قبل التثبيت، واحتفظ بنسخة احتياطية من بياناتك.</p>
          <h2>3. الاستخدام المسموح</h2><p>تتعهد بعدم إساءة استخدام الموقع أو تعطيل خدماته أو محاولة تجاوز القيود أو الوصول غير المصرح به إلى لوحة الإدارة أو أنظمة التخزين.</p>
          <h2>4. التقييمات والرسائل</h2><p>يجب أن تكون التعليقات والتقييمات قانونية ومحترمة وألا تحتوي على بيانات شخصية تخص الآخرين أو محتوى ضار أو روابط خبيثة. قد تُراجع التقييمات قبل نشرها.</p>
          <h2>5. الملكية الفكرية</h2><p>تظل حقوق التطبيقات والعلامات التجارية والمواد المنشورة لأصحابها. لا يجوز إعادة توزيع أي تطبيق أو تعديل أو استخدام مواد الموقع بطريقة تنتهك حقوق أصحابها.</p>
          <h2>6. إخلاء المسؤولية</h2><p>يُقدم الموقع والتطبيقات "كما هي" إلى الحد الذي يسمح به القانون. لا نضمن خلو البرامج من الأخطاء أو توافقها مع كل جهاز، ولا نتحمل مسؤولية الأضرار الناتجة عن التثبيت أو الاستخدام غير الصحيح. المستخدم مسؤول عن التحقق من ملاءمة التطبيق لجهازه وقوانينه المحلية.</p>
          <h2>7. توفر الخدمة والتعديلات</h2><p>قد تتغير التطبيقات أو تتوقف روابطها أو تُحدّث هذه الشروط في أي وقت. استمرار الاستخدام بعد نشر التعديلات يعني قبول النسخة الجديدة.</p>
          <h2>8. التواصل</h2><p>للاستفسارات حول هذه الشروط، استخدم صفحة التواصل.</p>
        </>
      ) : (
        <>
          <h2>1. Acceptance</h2><p>By using this website, you agree to these terms and the privacy policy. Do not use the site if you disagree.</p>
          <h2>2. Apps and downloads</h2><p>Apps are presented for information and download files are made available when supplied by the developer. Check the package name, source, and SHA-256 checksum before installation, and keep backups of your data.</p>
          <h2>3. Acceptable use</h2><p>You agree not to abuse or disrupt the website, bypass rate limits, or attempt unauthorized access to the admin console or object storage systems.</p>
          <h2>4. Reviews and messages</h2><p>Reviews and messages must be lawful and respectful. Do not include another person's personal data, harmful content, or malicious links. Reviews may be moderated before publication.</p>
          <h2>5. Intellectual property</h2><p>App, trademark, and content rights remain with their respective owners. Do not redistribute applications or use site materials in a way that infringes those rights.</p>
          <h2>6. Disclaimer</h2><p>The site and applications are provided "as is" to the extent permitted by law. We do not guarantee error-free software or compatibility with every device and are not responsible for damage caused by improper installation or use. You are responsible for checking whether an app is suitable for your device and local laws.</p>
          <h2>7. Availability and changes</h2><p>Apps may change, links may be withdrawn, and these terms may be updated at any time. Continued use after an update means you accept the revised terms.</p>
          <h2>8. Contact</h2><p>Use the contact page for questions about these terms.</p>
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
