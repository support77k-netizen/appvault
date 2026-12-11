import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-wide" style={{ minHeight: "62vh", display: "grid", placeItems: "center", textAlign: "center" }}>
      <div>
        <div className="eyebrow">404 · NOT FOUND</div>
        <h1 style={{ fontSize: "clamp(3rem, 10vw, 6rem)", lineHeight: 1, margin: "22px 0", fontWeight: 900 }}>هذه الصفحة غير موجودة</h1>
        <p className="muted" style={{ marginBottom: 26 }}>قد يكون الرابط قديماً أو أن الصفحة انتقلت إلى مكان آخر.</p>
        <Link href="/ar" className="button-primary">العودة للرئيسية</Link>
      </div>
    </div>
  );
}
