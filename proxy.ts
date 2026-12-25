import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// في Next.js 16 حلّ proxy محل middleware.
// مهمته تحديث جلسة Supabase في الكوكيز قبل وصول الطلب إلى الصفحة.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // إن لم تكن المتغيرات مضبوطة بعد، نترك الطلب يمر بلا تعديل
  if (!url || !anonKey) {
    return response;
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // getUser يتحقق من الجلسة مع خادم Supabase ويحدّث الكوكيز عند الحاجة
  await supabase.auth.getUser();

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sw.js|manifest.json|assets/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|html|txt)$).*)',
  ],
};
