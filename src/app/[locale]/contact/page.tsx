import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Mail, MessageCircle } from "lucide-react";
import { ContactForm } from "@/components/store/ContactForm";
import { isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: locale === "en" ? "Contact" : "تواصل معي" };
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const ar = locale === "ar";
  return (
    <div className="container-wide contact-page section-space">
      <div className="contact-intro"><div className="eyebrow">{ar ? "خلّينا نتواصل" : "Let's connect"}</div><h1>{ar ? <>فكرة، سؤال،<br /><span className="gradient-text">أو حتى ملاحظة.</span></> : <>A question, an idea,<br /><span className="gradient-text">or just a note.</span></>}</h1><p>{ar ? "أرسل رسالتك من خلال النموذج، وسأراجعها عند توفر الوقت." : "Send a message using the form. I'll review it as soon as I can."}</p><div className="contact-detail"><Mail size={17} /><span>{ar ? "رسائل الموقع تُحفظ بشكل آمن في قاعدة البيانات." : "Messages are stored securely in the website database."}</span></div><div className="contact-detail"><MessageCircle size={17} /><span>{ar ? "يرجى عدم إرسال كلمات مرور أو معلومات حساسة." : "Please do not send passwords or sensitive information."}</span></div></div>
      <div><ContactForm locale={locale} /></div>
      <style jsx>{`
        .contact-page { display: grid; grid-template-columns: .85fr 1fr; gap: 65px; align-items: start; }
        .contact-intro { padding-top: 18px; }
        h1 { margin: 18px 0; font-size: clamp(2.5rem, 5.5vw, 4.3rem); line-height: 1.2; font-weight: 900; letter-spacing: -.055em; }
        .contact-intro > p { color: var(--muted); font-size: 14px; line-height: 1.9; }
        .contact-detail { display: flex; align-items: center; gap: 10px; margin-top: 18px; color: var(--muted); font-size: 11px; }
        .contact-detail svg { color: var(--accent-2); flex-shrink: 0; }
        @media(max-width:850px) { .contact-page { grid-template-columns: 1fr; gap: 30px; } }
      `}</style>
    </div>
  );
}
