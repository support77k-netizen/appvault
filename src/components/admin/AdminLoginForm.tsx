"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Fingerprint, KeyRound, ShieldCheck } from "lucide-react";
import type { Locale } from "@/lib/i18n";

export function AdminLoginForm({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totp, setTotp] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, totp }),
      });
      const data = (await response.json()) as { error?: string; redirectTo?: string };
      if (!response.ok) {
        setError(data.error ?? (ar ? "تعذر تسجيل الدخول." : "Unable to sign in."));
        return;
      }
      router.replace(`/${locale}/admin/dashboard`);
      router.refresh();
    } catch {
      setError(ar ? "تعذر الاتصال بالخادم." : "Could not reach the server.");
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="admin-login-form">
      <label><span>{ar ? "البريد الإلكتروني" : "Email address"}</span><div className="login-input"><KeyRound size={17} /><input type="email" autoComplete="username" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@example.com" /></div></label>
      <label><span>{ar ? "كلمة المرور" : "Password"}</span><div className="login-input"><ShieldCheck size={17} /><input type="password" autoComplete="current-password" required minLength={12} maxLength={200} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••••" /></div></label>
      <label><span>{ar ? "رمز المصادقة الثنائية" : "Two-factor code"}</span><div className="login-input"><Fingerprint size={17} /><input type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" minLength={6} maxLength={6} required value={totp} onChange={(e) => setTotp(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" /></div></label>
      {error && <p className="login-error" role="alert">{error}</p>}
      <button className="button-primary login-submit" type="submit" disabled={busy || totp.length !== 6}>{busy ? (ar ? "جارٍ التحقق..." : "Verifying...") : (ar ? "دخول آمن" : "Secure sign in")}</button>
      <style jsx>{`
        .admin-login-form { display: grid; gap: 17px; }
        label { display: grid; gap: 8px; color: var(--muted); font-size: 11px; font-weight: 700; }
        .login-input { display: flex; align-items: center; gap: 11px; min-height: 51px; padding-inline: 14px; border: 1px solid var(--line); border-radius: 13px; color: var(--subtle); background: var(--panel-solid); }
        .login-input:focus-within { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(139,124,255,.13); }
        .login-input input { width: 100%; min-width: 0; border: 0; outline: 0; color: var(--text); background: transparent; font-size: 13px; }
        .login-input input::placeholder { color: var(--subtle); }
        .login-error { margin: 0; color: #ff8c8c; font-size: 11px; }
        .login-submit { width: 100%; margin-top: 5px; }
      `}</style>
    </form>
  );
}
