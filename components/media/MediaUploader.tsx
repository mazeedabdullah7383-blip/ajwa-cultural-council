'use client';

import { useRef, useState } from 'react';
import { createClient } from '../../lib/supabase/client';
import {
  MEDIA_BUCKET,
  acceptAttributeFor,
  buildObjectPath,
  uploadHintFor,
  validateUpload,
  type UploadKind,
} from '../../lib/media/storage';

type Props = {
  folder: 'news' | 'articles' | 'archive' | 'library';
  kind: UploadKind;
  label: string;
  value: string | null;
  onChange: (url: string | null) => void;
};

type Status = 'idle' | 'uploading' | 'error';

export default function MediaUploader({ folder, kind, label, value, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState<string | null>(null);

  async function handleFile(file: File) {
    const problem = validateUpload(file, kind);
    if (problem) {
      setStatus('error');
      setMessage(problem);
      return;
    }

    setStatus('uploading');
    setMessage(null);

    try {
      const supabase = createClient();
      const path = buildObjectPath(folder, file, kind);

      const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
        cacheControl: '31536000',
        contentType: file.type,
        upsert: false,
      });
      if (error) throw error;

      const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path);
      onChange(data.publicUrl);
      setStatus('idle');
      setMessage('تم رفع الملف بنجاح.');
    } catch {
      setStatus('error');
      setMessage('تعذّر رفع الملف. تحقق من الاتصال وصلاحيات حسابك ثم حاول مرة أخرى.');
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  function handleRemove() {
    // نزيل الرابط من النموذج فقط، والملف يبقى في التخزين ليحافظ على الروابط القديمة
    onChange(null);
    setMessage('تمت إزالة الملف من هذا المحتوى.');
    setStatus('idle');
  }

  const isUploading = status === 'uploading';
  const isImage = kind === 'image';

  return (
    <div className="upload-box">
      <p className="field-label">{label}</p>
      <p className="field-hint">{uploadHintFor(kind)}</p>

      {value && isImage ? (
        <div className="upload-preview">
          {/* الصورة من Supabase Storage وتُعرض كما هي */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="معاينة الصورة المرفوعة" loading="lazy" />
        </div>
      ) : null}

      {value && !isImage ? (
        <p className="field-hint" dir="ltr">
          {value}
        </p>
      ) : null}

      <div className="upload-actions">
        <input
          ref={inputRef}
          type="file"
          accept={acceptAttributeFor(kind)}
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void handleFile(file);
          }}
        />
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading}
        >
          {isUploading ? 'جارٍ الرفع…' : value ? 'استبدال الملف' : 'اختيار ملف'}
        </button>
        {value ? (
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleRemove} disabled={isUploading}>
            إزالة
          </button>
        ) : null}
      </div>

      {message ? (
        <p className={status === 'error' ? 'alert alert-error' : 'alert alert-success'} role="status">
          {message}
        </p>
      ) : null}
    </div>
  );
}
