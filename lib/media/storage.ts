// قواعد رفع الملفات إلى Supabase Storage (الدلو: media)
// الفيديو الكبير لا يُرفع إطلاقاً، ويُعرض عبر روابط YouTube

export const MEDIA_BUCKET = 'media';

export type UploadKind = 'image' | 'attachment';

const MB = 1024 * 1024;

const RULES: Record<
  UploadKind,
  { maxBytes: number; mimeToExtension: Record<string, string>; label: string }
> = {
  image: {
    maxBytes: 5 * MB,
    mimeToExtension: {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    },
    label: 'صورة (JPG أو PNG أو WebP) لا تتجاوز 5 ميغابايت',
  },
  attachment: {
    maxBytes: 20 * MB,
    mimeToExtension: {
      'application/pdf': 'pdf',
    },
    label: 'ملف PDF لا يتجاوز 20 ميغابايت',
  },
};

export function acceptAttributeFor(kind: UploadKind): string {
  return Object.keys(RULES[kind].mimeToExtension).join(',');
}

export function uploadHintFor(kind: UploadKind): string {
  return RULES[kind].label;
}

// يعيد رسالة الخطأ بالعربية، أو null إن كان الملف مقبولاً
export function validateUpload(file: File, kind: UploadKind): string | null {
  const rule = RULES[kind];

  if (!rule.mimeToExtension[file.type]) {
    return `نوع الملف غير مدعوم. المسموح: ${rule.label}.`;
  }
  if (file.size === 0) {
    return 'الملف فارغ، اختر ملفاً آخر.';
  }
  if (file.size > rule.maxBytes) {
    return `حجم الملف كبير. الحد الأقصى: ${rule.label}.`;
  }
  return null;
}

function randomSuffix(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // بديل عند فتح الموقع عبر http غير آمن (ليس localhost)
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

// مسار الملف داخل الدلو: مجلد آمن + معرّف عشوائي + الامتداد المناسب للنوع
export function buildObjectPath(folder: string, file: File, kind: UploadKind): string {
  const safeFolder = folder.toLowerCase().replace(/[^a-z0-9-]/g, '') || 'misc';
  const extension = RULES[kind].mimeToExtension[file.type] ?? 'bin';
  return `${safeFolder}/${randomSuffix()}.${extension}`;
}
