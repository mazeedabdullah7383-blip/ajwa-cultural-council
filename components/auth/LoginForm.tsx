'use client';

import { useState, type FormEvent } from 'react';
import { createClient } from '../../lib/supabase/client';

type Status = 'idle' | 'sending' | 'sent' | 'error';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginForm({ initialError }: { initialError?: string }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState<string | null>(
    initialError === 'auth' ? 'تعذّر تأكيد الرابط، اطلب رابط دخول جديداً.' : null
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = email.trim().toLowerCase();

    if (!EMAIL_PATTERN.test(normalized)) {
      setStatus('error');
      setMessage('أدخل بريداً إلكترونياً صحيحاً.');
      return;
    }

    setStatus('sending');
    setMessage(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email: normalized,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/account`,
        },
      });
      if (error) throw error;

      setStatus('sent');
      setMessage('أرسلنا رابط الدخول إلى بريدك. افتح الرسالة واضغط الرابط للدخول.');
    } catch {
      setStatus('error');
      setMessage('تعذّر إرسال رابط الدخول. تحقق من الاتصال ثم حاول مرة أخرى.');
    }
  }

  const isSending = status === 'sending';

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="email" className="field-label">
          البريد الإلكتروني
        </label>
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          dir="ltr"
          className="input"
          placeholder="name@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          disabled={isSending}
        />
        <p className="field-hint">لا تحتاج إلى كلمة مرور، سنرسل لك رابط دخول آمن.</p>
      </div>

      {message ? (
        <p
          className={status === 'sent' ? 'alert alert-success' : 'alert alert-error'}
          role={status === 'sent' ? 'status' : 'alert'}
        >
          {message}
        </p>
      ) : null}

      <button type="submit" className="btn btn-primary" disabled={isSending}>
        {isSending ? 'جارٍ الإرسال…' : 'أرسل رابط الدخول'}
      </button>
    </form>
  );
}
