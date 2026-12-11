"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n";

export function ContactForm({ locale }: { locale: Locale }) {
  const [state, setState] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const ar = locale === "ar";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setStatus("");
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(state) });
      const data = (await response.json()) as { message?: string; error?: string };
      setStatus(response.ok ? (data.message ?? (ar ? "تم الإرسال." : "Sent.")) : (data.error ?? (ar ? "تعذر الإرسال." : "Unable to send.")));
      if (response.ok) setState({ name: "", email: "", subject: "", message: "" });
    } catch { setStatus(ar ? "تعذر الاتصال بالخادم." : "Could not reach the server."); }
    finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="contact-form surface">
      <div className="form-row">
        <label>{ar ? "الاسم" : "Name"}<input className="input-field" required minLength={2} maxLength={100} value={state.name} onChange={(e) => setState({ ...state, name: e.target.value })} /></label>
        <label>{ar ? "البريد الإلكتروني" : "Email"}<input className="input-field" type="email" required maxLength={254} value={state.email} onChange={(e) => setState({ ...state, email: e.target.value })} /></label>
      </div>
      <label>{ar ? "الموضوع" : "Subject"}<input className="input-field" required minLength={3} maxLength={160} value={state.subject} onChange={(e) => setState({ ...state, subject: e.target.value })} /></label>
      <label>{ar ? "الرسالة" : "Message"}<textarea className="input-field" required minLength={15} maxLength={4000} rows={6} value={state.message} onChange={(e) => setState({ ...state, message: e.target.value })} /></label>
      <button className="button-primary" disabled={busy}>{busy ? (ar ? "جارٍ الإرسال..." : "Sending...") : (ar ? "إرسال الرسالة" : "Send message")}</button>
      {status && <p role="status" className="muted">{status}</p>}
      <style jsx>{`
        .contact-form { display: grid; gap: 17px; padding: 25px; border-radius: 22px; }
        label { display: grid; gap: 8px; color: var(--muted); font-size: 12px; font-weight: 700; }
        textarea { resize: vertical; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        @media(max-width:600px) { .form-row { grid-template-columns: 1fr; } }
      `}</style>
    </form>
  );
}
