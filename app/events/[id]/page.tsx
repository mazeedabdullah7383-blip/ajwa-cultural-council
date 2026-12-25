import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cancelAction, registerAction } from '../actions';
import {
  ACTION_MESSAGES,
  REGISTRATION_STATUS_LABELS,
  canCancelRegistration,
  formatEventDateTime,
  getCurrentUserId,
  getEvent,
  getMyRegistration,
  hasStarted,
  isActionCode,
  isOpenForRegistration,
} from '../../../lib/content/events';
import { LOAD_ERROR_MESSAGE } from '../../../lib/content/shared';

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ result?: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const { item } = await getEvent(id);
  return { title: item ? item.title : 'فعالية' };
}

export default async function EventDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { result } = await searchParams;

  const { item: event, error } = await getEvent(id);
  if (!event && !error) {
    notFound();
  }

  if (!event) {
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

  const userId = await getCurrentUserId();
  const registration = userId ? await getMyRegistration(event.id, userId) : null;
  const resultMessage = isActionCode(result) ? ACTION_MESSAGES[result] : null;

  const started = hasStarted(event);
  const canRegister = !registration && isOpenForRegistration(event);
  const canCancel = registration ? canCancelRegistration(event, registration.status) : false;

  return (
    <article className="section" style={{ paddingTop: 40 }}>
      <div className="container">
        <Link href="/events" className="back-link">
          ← العودة إلى الفعاليات
        </Link>

        <header style={{ display: 'grid', gap: 14, marginTop: 20, maxWidth: '72ch' }}>
          <div className="meta-line">
            <span className="badge badge-accent">{event.category}</span>
            {started ? <span className="badge">انتهت</span> : null}
          </div>
          <h1>{event.title}</h1>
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

        <div className="event-detail-layout" style={{ marginTop: 32 }}>
          <div className="card">
            <h2 className="card-title">تفاصيل الفعالية</h2>
            <dl className="profile-list">
              <div className="profile-row">
                <dt>الموعد</dt>
                <dd>{formatEventDateTime(event.starts_at)}</dd>
              </div>
              <div className="profile-row">
                <dt>المكان</dt>
                <dd>{event.location ?? 'يُحدَّد لاحقاً'}</dd>
              </div>
              <div className="profile-row">
                <dt>التصنيف</dt>
                <dd>{event.category}</dd>
              </div>
            </dl>
          </div>

          <aside className="registration-panel" aria-labelledby="registration-heading">
            <h2 id="registration-heading">التسجيل</h2>

            {!userId ? (
              <>
                <p className="card-body">سجّل دخولك لتتمكن من التسجيل في هذه الفعالية.</p>
                <Link href="/login" className="btn btn-primary">
                  تسجيل الدخول
                </Link>
              </>
            ) : registration ? (
              <>
                <div className="meta-line">
                  <span>حالة طلبك:</span>
                  <span
                    className={
                      registration.status === 'approved'
                        ? 'badge badge-success'
                        : registration.status === 'rejected'
                          ? 'badge badge-danger'
                          : 'badge badge-warning'
                    }
                  >
                    {REGISTRATION_STATUS_LABELS[registration.status]}
                  </span>
                </div>
                {canCancel ? (
                  <form action={cancelAction} className="signout-form">
                    <input type="hidden" name="eventId" value={event.id} />
                    <input type="hidden" name="returnTo" value={`/events/${event.id}`} />
                    <button type="submit" className="btn btn-ghost">
                      إلغاء التسجيل
                    </button>
                  </form>
                ) : null}
              </>
            ) : canRegister ? (
              <>
                <p className="card-body">التسجيل مفتوح. سيُراجع طلبك ثم تعرف النتيجة من حسابك.</p>
                <form action={registerAction} className="signout-form">
                  <input type="hidden" name="eventId" value={event.id} />
                  <button type="submit" className="btn btn-primary">
                    سجّل في الفعالية
                  </button>
                </form>
              </>
            ) : (
              <p className="card-body">
                {started
                  ? 'انتهت هذه الفعالية، ولم يعد التسجيل متاحاً.'
                  : 'التسجيل مغلق لهذه الفعالية حالياً.'}
              </p>
            )}
          </aside>
        </div>
      </div>
    </article>
  );
}
