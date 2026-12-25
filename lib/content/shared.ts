// أدوات مشتركة بين محتوى الأخبار والمكتبة

export const LOAD_ERROR_MESSAGE = 'تعذّر تحميل المحتوى الآن، حاول مرة أخرى بعد قليل.';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string | null | undefined): value is string {
  return typeof value === 'string' && UUID_PATTERN.test(value);
}

// نزيل الرموز التي لها معنى خاص في مرشحات PostgREST ونحدّ الطول
export function sanitizeSearch(value: string | null | undefined): string {
  if (!value) return '';
  return value
    .replace(/[%_,()*\\"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
}

// نسمح بالروابط http و https فقط، لمنع روابط javascript: وغيرها
export function isSafeHttpUrl(value: string | null | undefined): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}
