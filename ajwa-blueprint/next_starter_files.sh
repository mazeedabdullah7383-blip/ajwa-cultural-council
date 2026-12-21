#!/usr/bin/env bash
set -e
TARGET="${1:-../ajwa-web}"
mkdir -p "$TARGET/public/brand" "$TARGET/src/lib/supabase" "$TARGET/src/app/(public)" "$TARGET/src/app/admin"

cat <<'TS' > "$TARGET/src/lib/supabase/client.ts"
import { createClient } from '@supabase/supabase-js';

export function getSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}
TS

cat <<'TSX' > "$TARGET/src/app/layout.tsx"
import type { ReactNode } from 'react';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
TSX

echo "تم إنشاء هيكل البداية في $TARGET (ضع شعار المجلس الأصلي في public/brand دون تعديل)"
