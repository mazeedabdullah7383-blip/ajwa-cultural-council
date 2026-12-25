const TIME_ZONE = 'Asia/Aden';

// تنسيق التواريخ بالعربية بتوقيت اليمن، ويُستخدم في الخادم والعميل بالنتيجة نفسها
export function formatDateAr(iso: string | null | undefined): string {
  if (!iso) return '';
  return new Intl.DateTimeFormat('ar', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

// تقسيم النص إلى فقرات بحسب الأسطر الفارغة
export function splitParagraphs(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0);
}
