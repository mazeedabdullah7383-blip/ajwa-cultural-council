import { createBrowserClient } from '@supabase/ssr';
import type { Database } from './types';

// عميل المتصفح: يستخدم المفتاح العام (anon) فقط.
// لا تضع أي مفتاح service_role في ملفات تصل إلى المتصفح.
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      'متغيرات Supabase غير مضبوطة: أضف NEXT_PUBLIC_SUPABASE_URL و NEXT_PUBLIC_SUPABASE_ANON_KEY في .env.local'
    );
  }

  return createBrowserClient<Database>(url, anonKey);
}
