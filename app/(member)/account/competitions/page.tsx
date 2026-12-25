import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  COMPETITION_STATUS_LABELS,
  SUBMISSION_STATUS_LABELS,
  getCurrentUserId,
  listAllMySubmissions,
  getMyResult,
  type CompetitionStatus,
} from '../../../../lib/content/competitions';
import { LOAD_ERROR_MESSAGE } from '../../../../lib/content/shared';
import { formatDateAr } from '../../../../lib/format';

export const metadata = {
  title: 'مشاركاتي',
};

export default async function MyCompetitionsPage() {
  const userId = await getCurrentUserId();
  if (!userId) {
    redirect('/login');
  }

  const { items, error } = await listAllMySubmissions();

  // نتيجة كل مسابقة تُجلب بعد التحقق من النشر داخل الدالة نفسها
  const rows = await Promise.all(
    items.map(async (row) => ({
      ...row,
      result: row.competition ? await getMyResult(row.competition.id) : null,
    }))
  );

  return (
    <section className="page-hero">
      <div className="container">
        <p className="eyebrow">حسابي</p>
        <h1>مشاركاتي في المسابقات</h1>
        <p>كل مشاركاتك، وحالة تصحيحها، وترتيبك بعد نشر النتائج.</p>

        <div style={{ marginTop: 32 }}>
          {error ? (
            <p className="alert alert-error" role="alert">
              {LOAD_ERROR_MESSAGE}
            </p>
          ) : rows.length === 0 ? (
            <div className="empty-state">
              <strong>لم تشارك في أي مسابقة بعد</strong>
              <p>
                <Link href="/competitions" className="back-link">
                  تصفّح المسابقات المفتوحة
                </Link>
              </p>
            </div>
          ) : (
            <div className="my-events-list">
              {rows.map(({ submission, competition, result }) => (
                <article key={submission.id} className="my-event-row">
                  <div style={{ display: 'grid', gap: 6 }}>
                    <h2 className="card-title" style={{ fontSize: '1.1rem' }}>
                      {competition ? competition.title : 'مسابقة لم تعد متاحة'}
                    </h2>
                    <div className="card-meta">
                      {competition ? <span>{competition.category}</span> : null}
                      <span>أُرسلت في {formatDateAr(submission.createdAt)}</span>
                      {competition ? (
                        <span>{COMPETITION_STATUS_LABELS[competition.status as CompetitionStatus] ?? competition.status}</span>
                      ) : null}
                    </div>
                  </div>

                  <div className="inline-actions">
                    <span className="badge">
                      {SUBMISSION_STATUS_LABELS[submission.status] ?? submission.status}
                    </span>
                    {result?.published ? (
                      <span className="badge badge-success">الترتيب: {result.rank ?? 'غير مصنّف'}</span>
                    ) : null}
                    {competition ? (
                      <Link href={`/competitions/${competition.id}`} className="card-link">
                        التفاصيل
                      </Link>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
