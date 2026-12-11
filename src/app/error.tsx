"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container-wide" style={{ minHeight: "60vh", display: "grid", placeItems: "center", textAlign: "center" }}>
      <div>
        <div className="eyebrow">500 · SERVER ERROR</div>
        <h1 style={{ fontSize: "2.4rem", margin: "18px 0" }}>حدث خطأ غير متوقع</h1>
        <p className="muted" style={{ marginBottom: 24 }}>لم نتمكن من إكمال الطلب. لم يتم عرض تفاصيل تقنية حفاظاً على الخصوصية.</p>
        <button type="button" className="button-primary" onClick={() => reset()}>إعادة المحاولة</button>
      </div>
    </div>
  );
}
