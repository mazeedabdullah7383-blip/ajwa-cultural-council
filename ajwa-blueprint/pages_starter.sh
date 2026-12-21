#!/usr/bin/env bash
set -e
TARGET="${1:-../ajwa-web}"
mkdir -p "$TARGET/src/components" "$TARGET/src/app/(public)/events" "$TARGET/src/app/(public)/competitions" "$TARGET/src/app/(public)/talents" "$TARGET/src/app/(member)/account" "$TARGET/src/app/admin"

cat <<'TSX' > "$TARGET/src/components/BrandHeader.tsx"
export function BrandHeader({ unreadCount = 0 }: { unreadCount?: number }) {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
      <div className="flex items-center gap-3">
        <img
          src="/brand/logo-horizontal.png"
          alt="مجلس أجوة الثقافي"
          className="h-9 w-auto object-contain"
        />
        <span className="text-sm font-bold text-blue-950">مجلس أجوة الثقافي</span>
      </div>
      <div className="flex items-center gap-2 text-xs text-slate-700">
        <span>الإشعارات ({unreadCount})</span>
        <span>|</span>
        <span>حسابي</span>
      </div>
    </header>
  );
}
TSX

cat <<'TSX' > "$TARGET/src/app/(public)/page.tsx"
import { BrandHeader } from '@/components/BrandHeader';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <BrandHeader />
      <section className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-2xl font-bold text-blue-950">مجلس أجوة الثقافي</h1>
        <p className="mt-2 text-sm text-slate-600">بالعِلم والمعرفة تُصنع الأجيال.</p>
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
          سيتم عرض الأخبار والفعاليات والمسابقات والمواهب هنا فور ربط قاعدة البيانات.
        </div>
      </section>
    </main>
  );
}
TSX

echo "تم توليد مكونات وصفحات البداية في $TARGET"
