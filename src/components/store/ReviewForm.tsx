"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import type { Locale } from "@/lib/i18n";

export function ReviewForm({ slug, locale }: { slug: string; locale: Locale }) {
  const [rating, setRating] = useState(5);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const ar = locale === "ar";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appSlug: slug, name: name || (ar ? "زائر" : "Guest"), rating, comment }),
      });
      const data = (await response.json()) as { message?: string; error?: string };
      setMessage(response.ok ? (data.message ?? (ar ? "تم إرسال التقييم." : "Review submitted.")) : (data.error ?? (ar ? "تعذر الإرسال." : "Unable to submit.")));
      if (response.ok) { setName(""); setComment(""); setRating(5); }
    } catch {
      setMessage(ar ? "تعذر الاتصال بالخادم." : "Could not reach the server.");
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="review-form surface">
      <strong>{ar ? "شارك تجربتك" : "Share your experience"}</strong>
      <div className="rating-picker" role="group" aria-label={ar ? "اختر التقييم" : "Choose rating"}>
        {Array.from({ length: 5 }, (_, index) => (
          <button key={index} type="button" onClick={() => setRating(index + 1)} aria-label={`${index + 1} / 5`} aria-pressed={rating === index + 1}>
            <Star size={22} fill={index < rating ? "currentColor" : "none"} />
          </button>
        ))}
      </div>
      <label className="field-label">{ar ? "الاسم (اختياري)" : "Name (optional)"}<input className="input-field" maxLength={80} value={name} onChange={(event) => setName(event.target.value)} placeholder={ar ? "اسم العرض" : "Display name"} /></label>
      <label className="field-label">{ar ? "التعليق" : "Comment"}<textarea className="input-field" required minLength={10} maxLength={1200} rows={4} value={comment} onChange={(event) => setComment(event.target.value)} placeholder={ar ? "ما رأيك في التطبيق؟" : "What did you think of the app?"} /></label>
      <button className="button-primary" type="submit" disabled={busy || comment.trim().length < 10}>{busy ? (ar ? "جارٍ الإرسال..." : "Submitting...") : (ar ? "إرسال التقييم" : "Submit review")}</button>
      {message && <p className="form-message" role="status">{message}</p>}
      <style jsx>{`
        .review-form { border-radius: 18px; padding: 20px; display: grid; gap: 15px; }
        .review-form strong { font-size: 15px; }
        .rating-picker { display: flex; gap: 4px; }
        .rating-picker button { border: 0; padding: 4px; color: #f4be64; background: transparent; }
        .field-label { display: grid; gap: 8px; color: var(--muted); font-size: 12px; font-weight: 650; }
        textarea { resize: vertical; }
        .form-message { margin: 0; color: var(--accent-2); font-size: 12px; }
      `}</style>
    </form>
  );
}
