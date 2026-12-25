import Link from 'next/link';
import { redirect } from 'next/navigation';
import { cancelAction } from '../../../events/actions';
import {
  ACTION_MESSAGES,
  REGISTRATION_STATUS_LABELS,
  canCancelRegistration,
  formatEventDateTime,
  getCurrentUserId,
  isActionCode,
  listMyRegistrations,
} from '../../../../lib/content/events';
import { LOAD_ERROR_MESSAGE } from '../../../../lib/content/shared';

export const metadata = {
  title: 'فعالياتي',
};

type Props = {
  searchParams: Promise<{ result?: string }>;
};

export default async function MyEventsPage({ searchParams }: Props) {
  const { result } = await searchParams;

  const userId = await getCurrentUserId();
  if (!userId) {
    redirect('/login');
  }

  const { items, error } = await listMyRegistrations(userId);
  const resultMessage = isActionCode(result) ? ACTION_MESSAGES[result] : null;

  return (
    <section className="page-hero">
      <div className="container">
        <p className="eyebrow">حسابي</p>
        <h1>فعالياتي</h1>
        <p>كل الفعاليات التي سجّلت فيها، ونتيجة مراجعة كل طلب.</p>

        {resultMessage ? (
          <p
            className={resultMessage.tone === 'success' ? 'alert alert-success' : 'alert alert-error'}
            role="status"
            style={{ marginTop: 24 }}
          >
            {resultMessage.text}
          </p>
        ) : null}

        <div style={{ marginTop: 32 }}>
          {error ? (
            <p className="alert alert-error" role="alert">
              {LOAD_ERROR_MESSAGE}
            </p>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <strong>لم تسجّل في أي فعالية بعد</strong>
              <p>
                <Link href="/events" className="back-link">
                  تصفّح الفعاليات المتاحة
                </Link>
              </p>
            </div>
          ) : (
            <div className="my-events-list">
              {items.map(({ registration, event }) => {
                const cancellable = canCancelRegistration(event, registration.status);
                return (
                  <article key={registration.id} className="my-event-row">
                    <div style={{ display: 'grid', gap: 6 }}>
                      <h2 className="card-title" style={{ fontSize: '1.1rem' }}>
                        {event ? event.title : 'فعالية لم تعد متاحة'}
                      </h2>
                      <div className="card-meta">
                        {event ? <span>{event.category}</span> : null}
                        {event ? <span>{formatEventDateTime(event.starts_at)}</span> : null}
                        {event?.location ? <span>{event.location}</span> : null}
                      </div>
                    </div>

                    <div className="inline-actions">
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
                      {event ? (
                        <Link href={`/events/${event.id}`} className="card-link">
                          التفاصيل
                        </Link>
                      ) : null}
                      {cancellable && event ? (
                        <form action={cancelAction} className="signout-form">
                          <input type="hidden" name="eventId" value={event.id} />
                          <input type="hidden" name="returnTo" value="/account/events" />
                          <button type="submit" className="btn btn-ghost btn-sm">
                            إلغاء
                          </button>
                        </form>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
