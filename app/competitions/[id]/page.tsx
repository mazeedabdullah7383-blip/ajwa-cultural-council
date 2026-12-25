import Link from 'next/link';
import { notFound } from 'next/navigation';
import { judgeAction, publishAction, submitAction } from '../actions';
import { canSee } from '../../../lib/auth/permissions';
import { getCurrentProfile } from '../../../lib/auth/roles';
import {
  COMPETITION_MESSAGES,
  COMPETITION_STATUS_LABELS,
  SUBMISSION_STATUS_LABELS,
  getCompetition,
  getCurrentUserId,
  getMyResult,
  getScoreboard,
  isCompetitionCode,
  isCompetitionStatus,
  listMySubmissionsFor,
  listQuestions,
  type CompetitionStatus,
} from '../../../lib/content/competitions';
import { LOAD_ERROR_MESSAGE } from '../../../lib/content/shared';
import { formatDateAr } from '../../../lib/format';

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ result?: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const { item } = await getCompetition(id);
  return { title: item ? item.title : 'مسابقة' };
}

export default async function CompetitionDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { result } = await searchParams;

  const { item: competition, error } = await getCompetition(id);
  if (!competition && !error) {
    notFound();
  }

  if (!competition) {
    return (
      <section className="page-hero">
        <div className="container">
          <p className="alert alert-error" role="alert">
            {LOAD_ERROR_MESSAGE}
          </p>
        </div>
      </section>
    );
  }

  // الأسئلة تُجلب دائماً، واختياراتها بلا is_correct بفضل الـ view
  const questions = await listQuestions(competition.id);
  const userId = await getCurrentUserId();
  const profile = userId ? await getCurrentProfile() : null;
  const isManager = profile ? canSee(profile.roleId, ['competitions_manager']) : false;

  const mySubmissions = userId ? await listMySubmissionsFor(competition.id) : [];
  const myResult = userId ? await getMyResult(competition.id) : null;
  const scoreboard = isManager ? await getScoreboard(competition.id) : { items: [], error: null };

  const status = isCompetitionStatus(competition.status) ? competition.status : undefined;
  const alreadySubmitted = mySubmissions.length > 0;
  const canSubmit =
    Boolean(userId) &&
    status === 'open' &&
    (competition.allow_multiple_submissions || !alreadySubmitted);

  const resultMessage = isCompetitionCode(result) ? COMPETITION_MESSAGES[result] : null;
  const statusLabel = status ? COMPETITION_STATUS_LABELS[status as CompetitionStatus] : competition.status;

  return (
    <article className="section" style={{ paddingTop: 40 }}>
      <div className="container">
        <Link href="/competitions" className="back-link">
          ← العودة إلى المسابقات
        </Link>

        <header style={{ display: 'grid', gap: 14, marginTop: 20, maxWidth: '72ch' }}>
          <div className="meta-line">
            <span className="badge badge-accent">{competition.category}</span>
            <span className={status === 'open' ? 'badge badge-success' : 'badge'}>{statusLabel}</span>
            <span>{competition.requires_manual_judging ? 'تصحيح يدوي' : 'تصحيح آلي'}</span>
          </div>
          <h1>{competition.title}</h1>
          <p className="card-date">أُنشئت في {formatDateAr(competition.created_at)}</p>
        </header>

        {resultMessage ? (
          <p
            className={resultMessage.tone === 'success' ? 'alert alert-success' : 'alert alert-error'}
            role="status"
            style={{ marginTop: 24 }}
          >
            {resultMessage.text}
          </p>
        ) : null}

        {myResult?.published ? (
          <section className="registration-panel" style={{ marginTop: 28 }} aria-labelledby="my-result">
            <h2 id="my-result">نتيجتك</h2>
            <dl className="profile-list">
              <div className="profile-row">
                <dt>الترتيب</dt>
                <dd>{myResult.rank ?? 'غير مصنّف'}</dd>
              </div>
              <div className="profile-row">
                <dt>أفضل درجة</dt>
                <dd>{myResult.bestScore ?? '—'}</dd>
              </div>
            </dl>
          </section>
        ) : null}

        {mySubmissions.length > 0 ? (
          <p className="card-body" style={{ marginTop: 20 }}>
            حالة مشاركتك: {SUBMISSION_STATUS_LABELS[mySubmissions[0].status] ?? mySubmissions[0].status}
          </p>
        ) : null}

        <section style={{ marginTop: 36 }} aria-labelledby="questions-heading">
          <h2 id="questions-heading" className="admin-section-title">
            {questions.length > 0 ? 'الأسئلة' : 'المشاركة'}
          </h2>

          {!userId ? (
            <div className="empty-state">
              <strong>سجّل دخولك للمشاركة</strong>
              <p>
                <Link href="/login" className="back-link">
                  تسجيل الدخول
                </Link>
              </p>
            </div>
          ) : canSubmit ? (
            <form action={submitAction} className="form" style={{ maxWidth: '72ch' }}>
              <input type="hidden" name="competitionId" value={competition.id} />

              {questions.length > 0 ? (
                questions.map((question, index) => (
                  <fieldset key={question.id} className="card" style={{ gap: 12 }}>
                    <legend className="card-title" style={{ fontSize: '1.05rem', padding: '0 6px' }}>
                      {index + 1}. {question.prompt}
                    </legend>
                    <div style={{ display: 'grid', gap: 10 }}>
                      {question.choices.map((choice) => (
                        <label key={choice.id} className="chip" style={{ justifyContent: 'flex-start', gap: 10, minHeight: 46 }}>
                          <input type="radio" name={`q_${question.id}`} value={choice.id} />
                          <span>{choice.label}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ))
              ) : (
                <div className="field">
                  <label htmlFor="text" className="field-label">
                    نص مشاركتك
                  </label>
                  <textarea id="text" name="text" className="input" rows={10} maxLength={5000} required style={{ padding: 16, minHeight: 200 }} />
                  <p className="field-hint">الحد الأقصى 5000 حرف. لا يمكن تعديل المشاركة بعد إرسالها.</p>
                </div>
              )}

              <button type="submit" className="btn btn-primary">
                أرسل المشاركة
              </button>
            </form>
          ) : (
            <div className="empty-state">
              <strong>
                {status !== 'open'
                  ? 'التقديم غير متاح لهذه المسابقة حالياً'
                  : 'قدّمت مشاركتك في هذه المسابقة مسبقاً'}
              </strong>
              <p>تابع النتائج من هذه الصفحة أو من صفحة مشاركاتي عند نشرها.</p>
            </div>
          )}
        </section>

        {isManager ? (
          <section style={{ marginTop: 48 }} aria-labelledby="scoreboard-heading">
            <div className="section-head">
              <h2 id="scoreboard-heading" className="admin-section-title">
                لوحة التصحيح
              </h2>
              {scoreboard.items.length > 0 ? (
                <form action={publishAction}>
                  <input type="hidden" name="competitionId" value={competition.id} />
                  <button type="submit" className="btn btn-accent btn-sm">
                    نشر النتائج والترتيب
                  </button>
                </form>
              ) : null}
            </div>

            {scoreboard.error ? (
              <p className="alert alert-error" role="alert">
                {scoreboard.error}
              </p>
            ) : scoreboard.items.length === 0 ? (
              <div className="empty-state">
                <strong>لا توجد مشاركات بعد</strong>
              </div>
            ) : (
              <div className="my-events-list">
                {scoreboard.items.map((row) => (
                  <article key={row.submissionId} className="my-event-row">
                    <div style={{ display: 'grid', gap: 4 }}>
                      <h3 className="card-title" style={{ fontSize: '1rem' }}>
                        {row.memberName}
                      </h3>
                      <div className="card-meta">
                        <span>{formatDateAr(row.submittedAt)}</span>
                        <span>{SUBMISSION_STATUS_LABELS[row.status] ?? row.status}</span>
                        <span>الدرجة: {row.score ?? '—'}</span>
                      </div>
                    </div>
                    {competition.requires_manual_judging || row.status === 'pending' ? (
                      <form action={judgeAction} className="inline-form">
                        <input type="hidden" name="competitionId" value={competition.id} />
                        <input type="hidden" name="submissionId" value={row.submissionId} />
                        <input
                          type="number"
                          name="score"
                          className="input"
                          min={0}
                          max={1000}
                          step="any"
                          placeholder="الدرجة"
                          required
                          style={{ minHeight: 42 }}
                        />
                        <button type="submit" className="btn btn-ghost btn-sm">
                          حفظ الدرجة
                        </button>
                      </form>
                    ) : null}
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : null}
      </div>
    </article>
  );
}
