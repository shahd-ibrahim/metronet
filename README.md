# Metro Net — ميترو نت

موقع تعريفي لشركة ميترو نت مع لوحة تحكم (Next.js 16 App Router + Tailwind CSS v4 + Framer Motion + Lucide).

## التشغيل محلياً
```
npm install
cp .env.example .env.local   # ثم ضع كلمة مرور في ADMIN_PASSWORD
npm run dev
```
- الموقع: http://localhost:3000
- لوحة التحكم: http://localhost:3000/admin

## لوحة التحكم (/admin)
تتيح تعديل: معلومات التواصل والقسم الافتتاحي، بطاقات الهوتسبوت (إضافة/تعديل/حذف/ترتيب)،
قسم الإنترنت الفضائي وباقاته، المدن والأحياء ونقاط البيع (مع تحديد مواقعها على الخريطة)،
والنسخ الاحتياطي. عند الحفظ يُحدَّث الموقع فوراً.

أين تُحفظ البيانات؟
- **على Vercel:** في قاعدة Upstash Redis المجانية (يجب ربطها — انظر أدناه).
- **محلياً بدون Redis:** في الملف `data/site-data.json` (يمكن رفعه للمستودع ليصبح البيانات الافتراضية).
- القيم الافتراضية الأولى موجودة في `lib/data.ts`.

## النشر على Vercel
1. استورد المستودع من vercel.com/new.
2. Settings → Environment Variables: أضف `ADMIN_PASSWORD` (و`ADMIN_SECRET` نص عشوائي طويل).
3. Storage → Create Database → **Upstash for Redis** (الخطة المجانية) → Connect للمشروع.
4. Deployments → Redeploy.
