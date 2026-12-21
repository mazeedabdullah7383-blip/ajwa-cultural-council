# إعداد النسخة الكاملة (Next.js + TypeScript + Supabase)
1. أنشئ مشروعاً جديداً: `npx create-next-app@latest ajwa-web --ts --tailwind --eslint`
2. فعّل `dir="rtl"` وخطاً عربياً واضحاً في `app/layout.tsx`.
3. ضع شعار المجلس الأصلي في `public/brand/` دون تعديل.
4. شغّل `supabase_schema.sql` في SQL Editor داخل Supabase ثم أضف سياسات RLS حسب الأدوار.
