"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpLeft, CheckCircle2, CloudUpload, Edit3, FileArchive, ImagePlus, LogOut, Plus, RefreshCw, Save, ShieldCheck, Trash2, X } from "lucide-react";

type AppRow = {
  id: string;
  slug: string;
  name: string;
  category: string;
  version: string;
  isPublished: boolean;
  isFeatured: boolean;
  updatedAt: string;
  downloads: number;
  apkMedia: { id: string; isVerified: boolean; sha256: string | null } | null;
};

type AppFormState = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  version: string;
  minAndroidVersion: string;
  packageName: string;
  iconUrl: string;
  screenshotUrls: string[];
  apkMediaId: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  changelog: string;
};

const emptyForm: AppFormState = {
  slug: "",
  name: "",
  tagline: "",
  description: "",
  category: "Productivity",
  version: "1.0.0",
  minAndroidVersion: "Android 8.0+",
  packageName: "",
  iconUrl: "https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&w=256&q=80",
  screenshotUrls: [],
  apkMediaId: null,
  isFeatured: false,
  isPublished: false,
  changelog: "",
};

export function AdminAppPanel({
  initialApps,
  csrfToken,
  email,
  locale,
}: {
  initialApps: AppRow[];
  csrfToken: string;
  email: string;
  locale: "ar" | "en";
}) {
  const router = useRouter();
  const ar = locale === "ar";
  const [apps, setApps] = useState(initialApps);
  const [form, setForm] = useState<AppFormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  function update<K extends keyof AppFormState>(key: K, value: AppFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function uploadFile(file: File, kind: "APK" | "ICON" | "SCREENSHOT") {
    const presignResponse = await fetch("/api/admin/uploads/presign", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
      body: JSON.stringify({ kind, fileName: file.name, size: file.size, contentType: file.type }),
    });
    const presign = (await presignResponse.json()) as { mediaId?: string; uploadUrl?: string; requiredHeaders?: Record<string, string>; error?: string };
    if (!presignResponse.ok || !presign.mediaId || !presign.uploadUrl) throw new Error(presign.error ?? "Could not prepare upload.");

    const putResponse = await fetch(presign.uploadUrl, { method: "PUT", headers: presign.requiredHeaders, body: file });
    if (!putResponse.ok) throw new Error("Object storage rejected the upload. Check the R2 CORS rules.");

    const completeResponse = await fetch("/api/admin/uploads/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
      body: JSON.stringify({ mediaId: presign.mediaId }),
    });
    const complete = (await completeResponse.json()) as { mediaId?: string; assetUrl?: string | null; sha256?: string; error?: string };
    if (!completeResponse.ok || !complete.mediaId) throw new Error(complete.error ?? "File verification failed.");
    return complete;
  }

  async function onUpload(event: React.ChangeEvent<HTMLInputElement>, kind: "APK" | "ICON" | "SCREENSHOT") {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;
    setError(""); setUploadStatus(ar ? "جارٍ رفع الملف والتحقق منه..." : "Uploading and verifying file...");
    try {
      for (const file of files) {
        const result = await uploadFile(file, kind);
        if (kind === "APK") update("apkMediaId", result.mediaId ?? null);
        if ((kind === "ICON" || kind === "SCREENSHOT") && result.assetUrl) {
          if (kind === "ICON") update("iconUrl", result.assetUrl);
          else setForm((current) => ({ ...current, screenshotUrls: [...current.screenshotUrls, result.assetUrl!] }));
        }
      }
      setUploadStatus(ar ? "تم التحقق من الملف بنجاح." : "File verified successfully.");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
      setUploadStatus("");
    }
  }

  async function refreshApps() {
    const response = await fetch("/api/admin/apps", { cache: "no-store" });
    if (!response.ok) throw new Error("Unable to refresh apps.");
    const data = (await response.json()) as { apps: AppRow[] };
    setApps(data.apps);
  }

  async function editApp(id: string) {
    setError(""); setNotice("");
    try {
      const response = await fetch(`/api/admin/apps/${id}`, { cache: "no-store" });
      const data = (await response.json()) as { app?: AppFormState & { screenshotUrls?: string[]; apkMediaId?: string | null }; error?: string };
      if (!response.ok || !data.app) throw new Error(data.error ?? "Unable to load app.");
      setForm({
        ...emptyForm,
        ...data.app,
        packageName: data.app.packageName ?? "",
        apkMediaId: data.app.apkMediaId ?? null,
        screenshotUrls: data.app.screenshotUrls ?? [],
        changelog: "",
      });
      setEditingId(id);
      setUploadStatus("");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (editError) {
      setError(editError instanceof Error ? editError.message : "Unable to load app.");
    }
  }

  function resetEditor() {
    setEditingId(null); setForm(emptyForm); setError(""); setNotice(""); setUploadStatus("");
  }

  async function saveApp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch(editingId ? `/api/admin/apps/${editingId}` : "/api/admin/apps", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
        body: JSON.stringify({ ...form, packageName: form.packageName || null }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Save failed.");
      await refreshApps();
      setNotice(ar ? "تم حفظ التطبيق بنجاح." : "App saved successfully.");
      resetEditor();
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Save failed.");
    } finally { setBusy(false); }
  }

  async function deleteApp(app: AppRow) {
    const approved = window.confirm(ar ? `هل تريد حذف ${app.name} نهائياً؟` : `Permanently delete ${app.name}?`);
    if (!approved) return;
    setError(""); setNotice("");
    try {
      const response = await fetch(`/api/admin/apps/${app.id}`, { method: "DELETE", headers: { "X-CSRF-Token": csrfToken } });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Delete failed.");
      await refreshApps();
      if (editingId === app.id) resetEditor();
      setNotice(ar ? "تم حذف التطبيق." : "App deleted.");
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Delete failed.");
    }
  }

  async function logout() {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST", headers: { "X-CSRF-Token": csrfToken } });
    } finally {
      router.replace(`/${locale}/admin/login`);
      router.refresh();
    }
  }

  const totalDownloads = apps.reduce((sum, app) => sum + app.downloads, 0);

  return (
    <div className="admin-panel">
      <header className="admin-topline">
        <div><span className="admin-kicker"><ShieldCheck size={14} /> {ar ? "لوحة التحكم" : "Control panel"}</span><h1>{ar ? "إدارة التطبيقات" : "App management"}</h1><p>{email}</p></div>
        <button className="button-secondary logout-button" type="button" onClick={logout}><LogOut size={15} /> {ar ? "تسجيل الخروج" : "Sign out"}</button>
      </header>

      <div className="admin-stats">
        <article className="surface"><small>{ar ? "إجمالي التطبيقات" : "Total apps"}</small><strong>{apps.length}</strong><span>{ar ? "في المكتبة" : "In library"}</span></article>
        <article className="surface"><small>{ar ? "منشورة" : "Published"}</small><strong>{apps.filter((app) => app.isPublished).length}</strong><span>{ar ? "متاحة للزوار" : "Visible to visitors"}</span></article>
        <article className="surface"><small>{ar ? "إجمالي التحميلات" : "Total downloads"}</small><strong>{totalDownloads.toLocaleString(ar ? "ar-IQ" : "en-US")}</strong><span>{ar ? "من جميع التطبيقات" : "Across all apps"}</span></article>
      </div>

      {notice && <p className="admin-notice" role="status"><CheckCircle2 size={16} /> {notice}</p>}
      {error && <p className="admin-error" role="alert">{error}</p>}

      <section className="editor-section surface">
        <div className="panel-heading"><div><span className="admin-kicker">{editingId ? (ar ? "تعديل تطبيق" : "Edit app") : (ar ? "عنصر جديد" : "New entry")}</span><h2>{editingId ? (ar ? "تحديث بيانات التطبيق" : "Update app details") : (ar ? "إضافة تطبيق جديد" : "Add a new app")}</h2></div>{editingId && <button className="icon-action" type="button" onClick={resetEditor} aria-label="Close editor"><X size={17} /></button>}</div>
        <form onSubmit={saveApp} className="app-editor-form">
          <div className="editor-grid">
            <label>{ar ? "اسم التطبيق" : "App name"}<input className="input-field" required minLength={2} maxLength={120} value={form.name} onChange={(e) => update("name", e.target.value)} /></label>
            <label>{ar ? "المعرّف في الرابط (slug)" : "URL slug"}<input className="input-field" required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={100} value={form.slug} onChange={(e) => update("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} placeholder="my-android-app" /></label>
            <label>{ar ? "التصنيف" : "Category"}<select className="input-field" value={form.category} onChange={(e) => update("category", e.target.value)}>{["Productivity", "Utilities", "Health", "Lifestyle", "Entertainment", "Finance", "Developer Tools", "Education", "Other"].map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>{ar ? "الإصدار" : "Version"}<input className="input-field" required maxLength={40} value={form.version} onChange={(e) => update("version", e.target.value)} /></label>
            <label>{ar ? "متطلبات أندرويد" : "Minimum Android"}<input className="input-field" maxLength={40} value={form.minAndroidVersion} onChange={(e) => update("minAndroidVersion", e.target.value)} /></label>
            <label>{ar ? "اسم الحزمة (اختياري)" : "Package name (optional)"}<input className="input-field" maxLength={180} value={form.packageName} onChange={(e) => update("packageName", e.target.value)} placeholder="com.example.app" /></label>
          </div>
          <label>{ar ? "وصف قصير" : "Tagline"}<input className="input-field" required minLength={2} maxLength={180} value={form.tagline} onChange={(e) => update("tagline", e.target.value)} /></label>
          <label>{ar ? "الوصف الكامل" : "Full description"}<textarea className="input-field" required minLength={20} maxLength={8000} rows={5} value={form.description} onChange={(e) => update("description", e.target.value)} /></label>
          <label>{ar ? "ملاحظات هذا الإصدار (اختياري)" : "Release notes (optional)"}<textarea className="input-field" maxLength={3000} rows={3} value={form.changelog} onChange={(e) => update("changelog", e.target.value)} /></label>

          <div className="upload-grid">
            <div className="upload-box"><div className="upload-icon"><ImagePlus size={19} /></div><strong>{ar ? "أيقونة التطبيق" : "App icon"}</strong><small>{ar ? "PNG أو JPG أو WEBP · حتى 12MB" : "PNG, JPG, WEBP · up to 12MB"}</small><label className="upload-trigger">{ar ? "اختيار صورة" : "Choose image"}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => void onUpload(event, "ICON")} /></label>{form.iconUrl && <span className="upload-success"><CheckCircle2 size={13} /> {ar ? "تم تعيين رابط الأيقونة" : "Icon URL set"}</span>}</div>
            <div className="upload-box"><div className="upload-icon"><FileArchive size={19} /></div><strong>APK</strong><small>{ar ? "ملف APK فقط · حتى 250MB" : "APK only · up to 250MB"}</small><label className="upload-trigger">{ar ? "رفع APK" : "Upload APK"}<input type="file" accept=".apk,application/vnd.android.package-archive" onChange={(event) => void onUpload(event, "APK")} /></label>{form.apkMediaId && <span className="upload-success"><CheckCircle2 size={13} /> {ar ? "تم التحقق من APK" : "APK verified"}</span>}</div>
            <div className="upload-box"><div className="upload-icon"><CloudUpload size={19} /></div><strong>{ar ? "لقطات الشاشة" : "Screenshots"}</strong><small>{ar ? "حتى 8 صور · كل صورة 12MB" : "Up to 8 images · 12MB each"}</small><label className="upload-trigger">{ar ? "إضافة لقطات" : "Add screenshots"}<input type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={(event) => void onUpload(event, "SCREENSHOT")} /></label><span className="upload-success">{form.screenshotUrls.length} {ar ? "صور" : "images"}</span></div>
          </div>
          {uploadStatus && <p className="upload-status" role="status">{uploadStatus}</p>}
          {form.screenshotUrls.length > 0 && <div className="screenshot-list">{form.screenshotUrls.map((url, index) => <div key={url}><span>{ar ? `لقطة ${index + 1}` : `Screenshot ${index + 1}`}</span><button type="button" onClick={() => update("screenshotUrls", form.screenshotUrls.filter((item) => item !== url))}><X size={13} /> {ar ? "إزالة" : "Remove"}</button></div>)}</div>}

          <div className="checkbox-row">
            <label><input type="checkbox" checked={form.isFeatured} onChange={(e) => update("isFeatured", e.target.checked)} /> {ar ? "إظهار ضمن التطبيقات المميزة" : "Feature this app"}</label>
            <label><input type="checkbox" checked={form.isPublished} onChange={(e) => update("isPublished", e.target.checked)} /> {ar ? "نشر التطبيق للعامة" : "Publish app publicly"}</label>
          </div>
          {form.isPublished && !form.apkMediaId && <p className="admin-error">{ar ? "يجب رفع APK والتحقق منه قبل النشر." : "Upload and verify an APK before publishing."}</p>}
          <div className="editor-actions"><button className="button-primary" disabled={busy || (form.isPublished && !form.apkMediaId)}><Save size={16} /> {busy ? (ar ? "جارٍ الحفظ..." : "Saving...") : (editingId ? (ar ? "حفظ التعديلات" : "Save changes") : (ar ? "إضافة التطبيق" : "Create app"))}</button><button className="button-secondary" type="button" onClick={resetEditor}>{ar ? "إفراغ النموذج" : "Clear form"}</button></div>
        </form>
      </section>

      <section className="apps-section surface">
        <div className="panel-heading"><div><span className="admin-kicker">{ar ? "المكتبة" : "Library"}</span><h2>{ar ? "التطبيقات الحالية" : "Existing apps"}</h2></div><button type="button" className="icon-action" onClick={() => void refreshApps()} aria-label="Refresh"><RefreshCw size={16} /></button></div>
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>{ar ? "التطبيق" : "App"}</th><th>{ar ? "التصنيف" : "Category"}</th><th>{ar ? "الإصدار" : "Version"}</th><th>{ar ? "الحالة" : "Status"}</th><th>{ar ? "التحميلات" : "Downloads"}</th><th>{ar ? "إجراءات" : "Actions"}</th></tr></thead><tbody>{apps.map((app) => <tr key={app.id}><td><strong>{app.name}</strong><small>{app.slug}</small></td><td>{app.category}</td><td>{app.version}</td><td><span className={`status ${app.isPublished ? "published" : "draft"}`}>{app.isPublished ? (ar ? "منشور" : "Published") : (ar ? "مسودة" : "Draft")}</span></td><td>{app.downloads.toLocaleString()}</td><td><div className="table-actions"><button type="button" onClick={() => void editApp(app.id)} aria-label="Edit app"><Edit3 size={15} /></button><button type="button" onClick={() => void deleteApp(app)} aria-label="Delete app"><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div>
        {apps.length === 0 && <p className="muted empty-apps">{ar ? "لا توجد تطبيقات بعد." : "No apps yet."}</p>}
      </section>
      <style jsx>{`
        .admin-panel { display: grid; gap: 22px; }
        .admin-topline { display: flex; align-items: center; justify-content: space-between; gap: 20px; }
        .admin-kicker { display: inline-flex; align-items: center; gap: 7px; color: var(--accent-2); font-size: 10px; font-weight: 850; letter-spacing: .08em; }
        h1 { margin: 7px 0 3px; font-size: 2.2rem; font-weight: 900; letter-spacing: -.05em; }
        .admin-topline p { margin: 0; color: var(--muted); font-size: 11px; }
        .logout-button { min-height: 40px; font-size: 11px; }
        .admin-stats { display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; }
        .admin-stats article { display: grid; gap: 5px; padding: 17px; border-radius: 17px; }
        .admin-stats small, .admin-stats span { color: var(--muted); font-size: 10px; }
        .admin-stats strong { font-size: 25px; font-weight: 900; }
        .editor-section, .apps-section { padding: 24px; border-radius: 21px; }
        .panel-heading { display: flex; justify-content: space-between; align-items: center; gap: 15px; margin-bottom: 23px; }
        .panel-heading h2 { margin: 6px 0 0; font-size: 1.25rem; font-weight: 850; }
        .icon-action { width: 37px; height: 37px; display: grid; place-items: center; border: 1px solid var(--line); border-radius: 10px; color: var(--muted); background: transparent; }
        .app-editor-form { display: grid; gap: 15px; }
        .app-editor-form > label, .editor-grid > label { display: grid; gap: 7px; color: var(--muted); font-size: 11px; font-weight: 700; }
        .app-editor-form textarea { resize: vertical; }
        .editor-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 13px; }
        .upload-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; }
        .upload-box { min-width: 0; display: grid; justify-items: start; gap: 8px; padding: 17px; border: 1px dashed rgba(139,124,255,.38); border-radius: 15px; background: rgba(139,124,255,.035); }
        .upload-icon { width: 36px; height: 36px; display: grid; place-items: center; border-radius: 11px; color: var(--accent); background: rgba(139,124,255,.13); }
        .upload-box strong { font-size: 12px; }
        .upload-box small { min-height: 28px; color: var(--muted); font-size: 9px; line-height: 1.6; }
        .upload-trigger { display: inline-flex; align-items: center; justify-content: center; padding: 8px 11px; border: 1px solid var(--line); border-radius: 9px; color: var(--text); background: var(--panel-solid); font-size: 10px; cursor: pointer; }
        .upload-trigger input { display: none; }
        .upload-success { display: inline-flex; align-items: center; gap: 5px; color: var(--accent-2); font-size: 9px; overflow-wrap: anywhere; }
        .upload-status { color: var(--accent-2); font-size: 11px; }
        .screenshot-list { display: grid; gap: 7px; }
        .screenshot-list div { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 8px; color: var(--muted); background: rgba(255,255,255,.035); font-size: 10px; }
        .screenshot-list button { display: flex; align-items: center; gap: 4px; border: 0; color: #ef8d8d; background: transparent; font-size: 10px; }
        .checkbox-row { display: flex; flex-wrap: wrap; gap: 22px; padding-block: 5px; }
        .checkbox-row label { display: inline-flex; align-items: center; gap: 8px; color: var(--muted); font-size: 11px; }
        .checkbox-row input { accent-color: var(--accent); }
        .editor-actions { display: flex; gap: 9px; flex-wrap: wrap; }
        .admin-table-wrap { overflow-x: auto; }
        .admin-table { width: 100%; border-collapse: collapse; text-align: start; white-space: nowrap; }
        .admin-table th { padding: 12px 10px; border-bottom: 1px solid var(--line); color: var(--subtle); font-size: 10px; font-weight: 750; }
        .admin-table td { padding: 13px 10px; border-bottom: 1px solid var(--line); color: var(--muted); font-size: 10px; }
        .admin-table td strong, .admin-table td small { display: block; }
        .admin-table td strong { color: var(--text); font-size: 11px; }
        .admin-table td small { margin-top: 4px; color: var(--subtle); font-size: 9px; }
        .status { padding: 5px 8px; border-radius: 99px; font-size: 9px; }
        .status.published { color: var(--accent-2); background: rgba(89,215,201,.09); }
        .status.draft { color: #f0b277; background: rgba(240,178,119,.09); }
        .table-actions { display: flex; gap: 6px; }
        .table-actions button { width: 28px; height: 28px; display: grid; place-items: center; border: 1px solid var(--line); border-radius: 8px; color: var(--muted); background: transparent; }
        .table-actions button:last-child:hover { color: #ff8585; border-color: #ff8585; }
        .admin-notice, .admin-error { display: flex; align-items: center; gap: 8px; margin: 0; padding: 12px 15px; border-radius: 12px; font-size: 11px; }
        .admin-notice { color: var(--accent-2); background: rgba(89,215,201,.08); }
        .admin-error { color: #ff9090; background: rgba(255,100,100,.08); }
        .empty-apps { text-align: center; padding: 20px; }
        @media(max-width:900px) { .editor-grid { grid-template-columns: repeat(2,1fr); } .upload-grid { grid-template-columns: repeat(2,1fr); } }
        @media(max-width:600px) { .admin-topline { align-items: start; } h1 { font-size: 1.7rem; } .admin-stats { grid-template-columns: 1fr 1fr; } .admin-stats article:last-child { grid-column: span 2; } .editor-section, .apps-section { padding: 16px; } .editor-grid, .upload-grid { grid-template-columns: 1fr; } .logout-button { padding: 0 10px; } }
      `}</style>
    </div>
  );
}
