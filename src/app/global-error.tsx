"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="ar" dir="rtl">
      <body style={{ margin: 0, minHeight: "100vh", background: "#080b12", color: "#f5f7fb", display: "grid", placeItems: "center", fontFamily: "Arial, sans-serif", textAlign: "center" }}>
        <main>
          <h1>حدث خطأ في التطبيق</h1>
          <p>يرجى المحاولة مرة أخرى.</p>
          <button onClick={() => reset()} style={{ padding: "12px 20px", borderRadius: 12, border: 0, background: "#7163db", color: "white" }}>إعادة المحاولة</button>
        </main>
      </body>
    </html>
  );
}
