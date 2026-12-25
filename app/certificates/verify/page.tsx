import { createClient } from '../../../lib/supabase/server';

export const metadata = {
  title: 'التحقق من الشهادة',
};

const CODE_PATTERN = /^[A-Za-z0-9-]{6,64}$/;

const dateFormatter = new Intl.DateTimeFormat('ar', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Aden',
});

type Certificate = {
  holder_name: string;
  title: string;
  issued_at: string;
};

type VerifyState = 'idle' | 'invalid-format' | 'not-found' | 'valid' | 'error';

type Props = {
  searchParams: Promise<{ code?: string }>;
};

export default async function VerifyCertificatePage({ searchParams }: Props) {
  const { code: rawCode } = await searchParams;
  const code = (rawCode ?? '').trim();

  let state: VerifyState = 'idle';
  let certificate: Certificate | null = null;

  if (code) {
    if (!CODE_PATTERN.test(code)) {
      state = 'invalid-format';
    } else {
      try {
        const supabase = await createClient();
        // الدالة تعيد حقولاً عامة فقط، ولا تكشف معرّف المستخدم أو بياناته الخاصة
        const { data, error } = await supabase.rpc('verify_certificate', { p_code: code });

        if (error) {
          state = 'error';
        } else if (!data || data.length === 0) {
          state = 'not-found';
        } else {
          state = 'valid';
          certificate = data[0];
        }
      } catch {
        state = 'error';
      }
    }
  }

  return (
    <section className="page-hero">
      <div className="container">
        <p className="eyebrow">التحقق من الشهادات</p>
        <h1>تحقق من صحة شهادة</h1>
        <p>أدخل رمز التحقق المطبوع على الشهادة للتأكد من صدورها عن مجلس أجوة الثقافي.</p>

        <form className="inline-form" method="get" style={{ marginTop: 28, maxWidth: 640 }}>
          <div className="field">
            <label htmlFor="code" className="field-label">
              رمز التحقق
            </label>
            <input
              id="code"
              name="code"
              type="text"
              dir="ltr"
              className="input"
              placeholder="XXXX-XXXX-XXXX"
              defaultValue={code}
              autoComplete="off"
              spellCheck={false}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary">
            تحقق
          </button>
        </form>

        <div className="verify-result" style={{ marginTop: 28, maxWidth: 640 }} aria-live="polite">
          {state === 'invalid-format' ? (
            <p className="alert alert-error" role="alert">
              صيغة الرمز غير صحيحة. تأكد من كتابته كما هو مطبوع على الشهادة.
            </p>
          ) : null}

          {state === 'not-found' ? (
            <p className="alert alert-error" role="alert">
              لم نجد شهادة مطابقة لهذا الرمز. تأكد من الرمز أو تواصل مع إدارة المجلس.
            </p>
          ) : null}

          {state === 'error' ? (
            <p className="alert alert-error" role="alert">
              تعذّر التحقق الآن. حاول مرة أخرى بعد قليل.
            </p>
          ) : null}

          {state === 'valid' && certificate ? (
            <article className="card verify-valid">
              <span className="badge badge-success">شهادة صحيحة</span>
              <h2 className="card-title">{certificate.title}</h2>
              <dl className="profile-list">
                <div className="profile-row">
                  <dt>صادرة للسيد/ة</dt>
                  <dd>{certificate.holder_name}</dd>
                </div>
                <div className="profile-row">
                  <dt>تاريخ الإصدار</dt>
                  <dd>{dateFormatter.format(new Date(certificate.issued_at))}</dd>
                </div>
              </dl>
            </article>
          ) : null}
        </div>
      </div>
    </section>
  );
}
