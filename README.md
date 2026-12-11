# AppVault — متجر تطبيقات أندرويد مستقل

قالب Full‑Stack مبني على **Next.js App Router + TypeScript strict + Tailwind CSS 4 + Framer Motion + React Three Fiber/Drei + PostgreSQL + Prisma 7 + Cloudflare R2**.
الواجهة عربية RTL افتراضياً، وتدعم الإنجليزية مع ضبط `lang` و`dir` في استجابة HTML من الخادم، وتبديل الثيم الداكن/الفاتح. المشروع موجّه إلى مطوّر مستقل يملك مجموعة تطبيقات أندرويد.

> **تنبيه قبل النشر:** هذه نسخة مصدرية جاهزة للإعداد والتشغيل بعد تثبيت الاعتمادات وتوصيل الخدمات. لم أتمكن من تنزيل npm packages في بيئة إنشاء المشروع بسبب فشل DNS إلى `registry.npmjs.org` (`EAI_AGAIN`)؛ لذلك لم يتم تنفيذ Build أو TypeScript/ESLint/Vitest/Playwright أو `npm audit` بنجاح هنا. لا تعتبر الموقع اجتاز الاختبارات الأمنية قبل تنفيذها في بيئة متصلة بالإنترنت.

## 1. المتطلبات

- Node.js **20.19+** (يوصى بإصدار LTS حديث متوافق مع Next.js 16).
- npm 10+.
- PostgreSQL 15 أو أحدث.
- حساب Cloudflare مع حاويتين R2 منفصلتين:
  - `R2_APK_BUCKET`: خاصة، لا تفعّل Public Access عليها.
  - `R2_ASSETS_BUCKET`: لحفظ الأيقونات ولقطات الشاشة، اربطها بـ Custom Domain عام عبر Cloudflare.
- تطبيق Authenticator متوافق مع TOTP (مثل Aegis أو 1Password أو Google Authenticator).

## 2. التثبيت المحلي

```bash
cp .env.example .env
npm install
npm run secrets:generate
```

انسخ القيم الناتجة من `npm run secrets:generate` إلى ملف `.env`، ثم ضع كلمة مرور طويلة وفريدة في `ADMIN_PASSWORD` (16 محرفاً على الأقل). لا تشارك هذه القيم ولا ترفع ملف `.env` إلى Git.

عدّل القيم التالية في `.env`:

- `SITE_URL=http://localhost:3000` محلياً، ويجب أن يكون `https://...` في الإنتاج.
- `DATABASE_URL` إلى PostgreSQL.
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` ومقدمي الحاويتين.
- `R2_PUBLIC_BASE_URL` إلى Custom Domain الخاص بحاوية الصور العامة، مثل `https://assets.example.com`.
- اترك `TRUST_PROXY_HEADERS=false` محلياً. اجعله `true` فقط عند النشر خلف Reverse Proxy موثوق ومقيد بجدار ناري.

بعد ضبط `.env`:

```bash
npm run db:generate
npm run db:deploy
npm run db:seed
npm run admin:create
npm run dev
```

افتح `http://localhost:3000`. صفحة الدخول هي `/ar/admin/login` أو `/en/admin/login`.

### إنشاء حساب الأدمن لأول مرة

1. نفّذ `npm run secrets:generate` وخذ قيمة `ADMIN_TOTP_SECRET`.
2. عيّن `ADMIN_EMAIL` و`ADMIN_PASSWORD` و`ADMIN_TOTP_SECRET` في `.env`.
3. شغّل `npm run admin:create`.
4. سيطبع السكربت TOTP provisioning URI. أضفه إلى تطبيق Authenticator من جهاز آمن.
5. احذف `ADMIN_PASSWORD` و`ADMIN_TOTP_SECRET` من `.env` بعد إنشاء الحساب، واحتفظ بمفتاح `TOTP_ENCRYPTION_KEY` لأنه مطلوب لفك تشفير سر TOTP المحفوظ في قاعدة البيانات.
6. لا تعِد تشغيل سكربت الإنشاء على حساب قائم؛ لا يسمح بإنشاء حساب آخر بنفس البريد.

## 3. تجهيز Cloudflare R2

أنشئ حاويتين منفصلتين، مثلاً `appvault-apk-private` و`appvault-public-assets`.

- اترك حاوية APK خاصة بالكامل. لا تربطها بنطاق عام ولا تمنح `GetObject` للعامة.
- اربط حاوية الصور بنطاق أصول منفصل مثل `assets.example.com`.
- أنشئ R2 API Token بصلاحية القراءة/الكتابة على الحاويتين المطلوبتين فقط، ولا تستخدم مفتاحاً عاماً واسع الصلاحيات.
- أضف CORS إلى حاوية الأصول وحاوية APK (طلبات PUT المباشرة تأتي من لوحة الإدارة). تقبل حقول الأيقونة واللقطات في لوحة الإدارة رابط نطاق R2 العام المحدد أو نطاق صور العرض `images.unsplash.com` فقط. استخدم أصل الموقع الفعلي فقط، ولا تستخدم `*`:

```json
[
  {
    "AllowedOrigins": ["https://example.com"],
    "AllowedMethods": ["PUT", "HEAD", "GET"],
    "AllowedHeaders": ["Content-Type"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

استبدل `https://example.com` بعنوان الموقع، وأضف `https://www.example.com` فقط إذا كان الموقع يستقبل الطلبات من ذلك النطاق أيضاً. لا تجعل حاوية APK عامة. الروابط الموقعة صالحة لمدة قصيرة، ويجب التعامل معها كرموز bearer لا مشاركتها.

## 4. قاعدة البيانات والبيانات التجريبية

`prisma/schema.prisma` يحتوي على التطبيقات، الوسائط المرفوعة، اللقطات، سجل التغييرات، التقييمات، الأدمن، الجلسات، محدد المعدل، وسجل الأحداث الأمنية ورسائل التواصل.

```bash
npm run db:generate
npm run db:deploy
npm run db:seed
```

Seed ينشئ 10 تطبيقات توضيحية بأسماء وهمية. هذه سجلات تجريبية وليست تطبيقات حقيقية، ولا تحتوي APK موثّقاً. ارفع ملفات APK الحقيقية من لوحة الإدارة قبل نشر كل تطبيق. لا تستخدم تقييمات أو أعداد تحميل تجريبية على موقع إنتاجي وكأنها حقائق؛ عدّل أو احذف بيانات العرض أولاً. لا تستخدم بيانات العرض الاحتياطية في وضع الإنتاج؛ إذا تعذرت قاعدة البيانات في الإنتاج، سيعرض المتجر حالة فارغة بدلاً من تطبيقات وهمية.

## 5. أوامر الجودة والتحقق

```bash
npm run typecheck
npm run lint
npm run format:check
npm test
npm run test:e2e
npm audit --audit-level=high
```

لإجراء اختبار دخول Playwright، جهّز قاعدة اختبار وحساب أدمن تجريبياً ثم عيّن `E2E_ADMIN_EMAIL`, `E2E_ADMIN_PASSWORD`, و`E2E_ADMIN_TOTP`، وشغّل `npm run test:e2e`. استخدم بيانات اختبار مستقلة ولا تستخدم أسرار الإنتاج.

للتدقيق الأمني:

```bash
npm audit
npm audit fix
```

راجع كل تحديث في `npm audit fix` واختبره قبل الدمج؛ لا تستخدم `--force` عشوائياً لأنه قد يغيّر نسخاً رئيسية.

## 6. النشر على Vercel

1. ارفع المشروع إلى مستودع Git خاص أو عام حسب رغبتك، بعد التأكد من عدم إضافة `.env` أو أسرار إلى المستودع.
2. أنشئ PostgreSQL مُداراً (مثل Neon أو Supabase) واحتفظ برابط اتصال مناسب للتطبيق.
3. أنشئ حاويتَي R2 السابقتين واضبط الـCustom Domain وCORS.
4. أنشئ مشروعاً على Vercel واربط مستودع Git.
5. أضف متغيرات البيئة نفسها من `.env.example` إلى إعدادات Vercel Production/Preview حسب الحاجة. لا تضع أسرار الإنتاج في Preview.
6. قبل توجيه الزيارات للإصدار الجديد، شغّل `npm run db:deploy` من بيئة آمنة تحمل `DATABASE_URL` الإنتاجي. بعد ذلك شغّل seed مرة واحدة فقط إذا كنت تريد سجلات العرض، أو أدخل تطبيقاتك الحقيقية.
7. نفّذ Deploy، ثم اختبر `/ar`, `/en/store`, `/ar/admin/login`, ورفع ملف تجريبي وتنزيله والتحقق من SHA-256.
8. اربط النطاق في Vercel، وتأكد من TLS وHSTS وإعدادات Cloudflare. اجعل Cloudflare SSL/TLS على Full (strict) عند استخدامه أمام Origin يدعم شهادة صحيحة.

ملاحظة: لا تشغّل migrations من كل نسخة Serverless بالتوازي. اجعلها خطوة نشر منفصلة واحدة.

## 7. النشر على VPS باستخدام Docker وNginx

1. جهّز Ubuntu Server حديثاً، Docker Engine وDocker Compose Plugin، ونطاق DNS يشير إلى الخادم (مع Cloudflare Proxy اختياري).
2. انسخ المشروع إلى الخادم، ثم:

```bash
cp .env.example .env
nano .env
```

3. غيّر كل الأسرار والقيم، واجعل `NODE_ENV=production`, `SITE_URL=https://example.com`, `TRUST_PROXY_HEADERS=true`. استخدم كلمة مرور PostgreSQL عشوائية من أحرف وأرقام لتفادي مشاكل URI encoding داخل Compose.
4. شغّل:

```bash
docker compose build
docker compose up -d
```

Compose يشغّل PostgreSQL، يطبق Prisma migrations، ثم يشغّل تطبيق Next.js على `127.0.0.1:3000` فقط. شغّل seed وإنشاء الأدمن بعد ذلك عبر حاوية الأدوات المخصصة، التي تحتوي Prisma CLI و`tsx`، مثلاً:

```bash
docker compose --profile tools run --rm tools run db:seed
docker compose --profile tools run --rm tools run admin:create
```

تأكد من أن `.env` يحتوي القيم المطلوبة قبل هذه الخطوات. لا تفتح منفذ PostgreSQL على الإنترنت.

5. ثبّت Nginx على المضيف، وانسخ `deploy/nginx.conf` إلى إعداد موقع Nginx، واستبدل `example.com` ومسارات الشهادة. احصل على شهادة TLS موثوقة (مثلاً عبر Certbot)، ثم اختبر الإعداد:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

6. إذا وضعت Cloudflare أمام Nginx، اضبط SSL/TLS إلى Full (strict)، وفَعّل Always Use HTTPS. قيّد الوصول إلى Origin بجدار ناري للسماح بعناوين Cloudflare فقط عند استخدام الـProxy، وحدّث قوائم عناوين Cloudflare الموثوقة بانتظام. لا تثق برؤوس `CF-Connecting-IP` أو `X-Forwarded-For` من مصدر غير موثوق.

7. فعّل نسخاً احتياطية تلقائية لـPostgreSQL، واحتفظ بنسخة مستقلة من مفاتيح التشفير/الأسرار في Secret Manager. اختبر الاستعادة، لا الاكتفاء بنجاح النسخ.

## 8. ملاحظات أمنية معروفة قبل الإنتاج

- **CSP:** `proxy.ts` يولّد nonce لسكريبتات Next.js ويفرض سياسة `script-src` قوية، لكن `style-src` يسمح حالياً بـ`'unsafe-inline'` لتشغيل أنماط `styled-jsx` المستخدمة في الواجهة. لذلك السياسة ليست CSP صارمة بالكامل بعد. قبل إطلاق حساس، انقل الأنماط إلى ملفات CSS خارجية أو وفّر nonce لجميع عناصر style المتولدة، ثم احذف `'unsafe-inline'` واختبر المشهد ثلاثي الأبعاد وكل الصفحات.
- **الاختبارات والتدقيق:** لم يتم تنفيذ Build أو `npm audit` أو الاختبارات في بيئة الإنشاء الحالية بسبب تعذّر الوصول إلى npm registry. يجب تنفيذها بعد `npm install` في بيئة متصلة، وحل كل الأخطاء والتحذيرات والثغرات قبل الإطلاق.
- **حساب المراجعات:** التقييمات العامة تدخل بحالة Pending ولا تظهر إلا بعد مراجعتها واعتمادها من الإدارة. لوحة الموافقة على التقييمات تحتاج واجهة إدارية إضافية إذا رغبت بإدارة المراجعات من نفس لوحة التحكم؛ حالياً يمكن اعتمادها من قاعدة البيانات عبر إجراء آمن يدوي أو إضافة شاشة الإشراف.
- **الملف APK:** يتحقق الخادم من الحجم ونوع الملف الفعلي وتوقيع ZIP/PK، ثم يحسب SHA-256 من bytes المقروءة من R2. هذا يثبت تطابق الملف مع البصمة المعروضة ولا يثبت أن APK آمن أو موقّع من مطوّر موثوق. افحص كل APK بمضاد فيروسات/أداة تحليل Android واحتفظ بمفتاح توقيع التطبيق خارج الخادم.
- **حذف التطبيقات:** حذف سجل التطبيق لا يحذف ملفات الوسائط تلقائياً من R2؛ راجع سياسة الاحتفاظ ونظّف الملفات غير المرتبطة دورياً.
- **التقييمات والتواصل:** حماية المعدل الحالية تعتمد على PostgreSQL، وتحتاج قاعدة البيانات متاحة. عند إضافة WAF، أبقِ تحديد المعدل في التطبيق أيضاً.

## 9. هيكل المجلدات

```text
android-app-gallery/
├── deploy/                    # Nginx
├── prisma/                    # Schema + migrations + seed
├── public/                    # favicon and static assets
├── scripts/                   # bootstrap admin, secrets, cleanup
├── src/
│   ├── app/
│   │   ├── [locale]/           # AR/EN pages
│   │   ├── api/                # Admin, upload, review, download, contact
│   │   ├── globals.css
│   │   ├── sitemap.ts
│   │   └── robots.ts
│   ├── components/             # 3D, layout, store, admin
│   └── lib/                    # Prisma, R2, i18n, validation, security
├── tests/                     # Vitest + Playwright
├── proxy.ts                   # CSP + security headers + locale redirect
├── Dockerfile
├── docker-compose.yml
└── .env.example
```

## 10. الترخيص والمحتوى

المشروع قالب تقني أولي. استبدل الأسماء والوصف والصور التجريبية بمحتوى تملكه أو لديك ترخيص لاستخدامه. لا ترفع APK لا تملك حقوق توزيعه، وأضف سياسة خصوصية حقيقية تتوافق مع بلدك والبيانات التي تجمعها فعلياً.
