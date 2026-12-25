import Link from 'next/link';
import {
  EVENT_STATUS_LABELS,
  REGISTRATION_STATUS_LABELS,
  cleanCategory,
  dayAndMonth,
  formatEventDateTime,
  getCurrentUserId,
  getMyRegistrationsMap,
  isEventStatusFilter,
  isOpenForRegistration,
  hasStarted,
  listEventCategories,
  listEvents,
  type EventStatusFilter,
} from '../../lib/content/events';
import { LOAD_ERROR_MESSAGE } from '../../lib/content/shared';

export const metadata = {
  title: 'الفعاليات',
};

type Props = {
  searchParams: Promise<{ category?: string; status?: string }>;
};

function buildHref(params: { category?: string; status?: EventStatusFilter }): string {
  const search = new URLSearchParams();
  if (params.category) search.set('category', params.category);
  if (params.status && params.status !== 'all') search.set('status', params.status);
  const query = search.toString();
  return query ? `/events?${query}` : '/events';
}

export default async function EventsPage({ searchParams }: Props) {
  const { category: rawCategory, status: rawStatus } = await searchParams;
  const category = cleanCategory(rawCategory);
  const status: EventStatusFilter = isEventStatusFilter(rawStatus) ? rawStatus : 'all';

  const [events, categories, userId] = await Promise.all([
    listEvents({ category, status, limit: 60 }),
    listEventCategories(),
    getCurrentUserId(),
  ]);

  const registrations = userId ? await getMyRegistrationsMap(userId) : {};
  const statuses: EventStatusFilter[] = ['all', 'open', 'upcoming', 'past'];

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">الأجندة الثقافية</p>
          <h1>الفعاليات</h1>
          <p>أمسيات وورش ولقاءات يفتح لها المجلس باب التسجيل، فاختر ما يناسبك وسجّل بخطوة واحدة.</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 16 }}>
        <div className="container">
          <nav className="chips filter-bar" aria-label="حالة الفعالية">
            {statuses.map((item) => (
              <Link
                key={item}
                href={buildHref({ category, status: item })}
                className={item === status ? 'chip is-active' : 'chip'}
                aria-current={item === status ? 'page' : undefined}
              >
                {EVENT_STATUS_LABELS[item]}
              </Link>
            ))}
          </nav>

          {categories.length > 0 ? (
            <nav className="chips filter-bar" aria-label="تصنيف الفعالية">
              <Link href={buildHref({ status })} className={category ? 'chip' : 'chip is-active'}>
                كل التصنيفات
              </Link>
              {categories.map((item) => (
                <Link
                  key={item}
                  href={buildHref({ category: item, status })}
                  className={item === category ? 'chip is-active' : 'chip'}
                  aria-current={item === category ? 'page' : undefined}
                >
                  {item}
                </Link>
              ))}
            </nav>
          ) : null}

          {events.error ? (
            <p className="alert alert-error" role="alert">
              {events.error || LOAD_ERROR_MESSAGE}
            </p>
          ) : events.items.length === 0 ? (
            <div className="empty-state">
              <strong>لا توجد فعاليات تطابق هذا الاختيار</strong>
              <p>جرّب حالة أو تصنيفاً آخر، وستظهر الفعاليات الجديدة هنا فور الإعلان عنها.</p>
            </div>
          ) : (
            <div className="grid cols-3">
              {events.items.map((event) => {
                const parts = dayAndMonth(event.starts_at);
                const mine = registrations[event.id];
                const started = hasStarted(event);

                let stateBadge: { className: string; text: string };
                if (mine) {
                  stateBadge = {
                    className: mine.status === 'approved' ? 'badge badge-success' : 'badge badge-warning',
                    text: REGISTRATION_STATUS_LABELS[mine.status],
                  };
                } else if (started) {
                  stateBadge = { className: 'badge', text: 'انتهت' };
                } else if (isOpenForRegistration(event)) {
                  stateBadge = { className: 'badge badge-success', text: 'التسجيل مفتوح' };
                } else {
                  stateBadge = { className: 'badge', text: 'التسجيل مغلق' };
                }

                return (
                  <article key={event.id} className="card card-interactive">
                    <div className="card-top">
                      <div className="date-badge" aria-hidden="true">
                        <strong>{parts.day}</strong>
                        <span>{parts.month}</span>
                      </div>
                      <div className="card-stack">
                        <span className="badge badge-accent">{event.category}</span>
                        <h2 className="card-title" style={{ fontSize: '1.1rem' }}>
                          {event.title}
                        </h2>
                      </div>
                    </div>
                    <div className="card-meta">
                      {event.location ? <span>{event.location}</span> : null}
                      <span>{formatEventDateTime(event.starts_at)}</span>
                    </div>
                    <div className="card-foot">
                      <span className={stateBadge.className}>{stateBadge.text}</span>
                      <Link href={`/events/${event.id}`} className="card-link">
                        التفاصيل
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
