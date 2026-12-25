import Link from 'next/link';
import {
  COMPETITION_STATUS_LABELS,
  isCompetitionStatus,
  listCompetitions,
  listSeasons,
  type CompetitionStatus,
} from '../../lib/content/competitions';
import { LOAD_ERROR_MESSAGE, isUuid } from '../../lib/content/shared';

export const metadata = {
  title: 'المسابقات',
};

type Props = {
  searchParams: Promise<{ status?: string; season?: string }>;
};

function buildHref(params: { status?: string; season?: string }): string {
  const search = new URLSearchParams();
  if (params.status) search.set('status', params.status);
  if (params.season) search.set('season', params.season);
  const query = search.toString();
  return query ? `/competitions?${query}` : '/competitions';
}

export default async function CompetitionsPage({ searchParams }: Props) {
  const { status: rawStatus, season: rawSeason } = await searchParams;
  const status = isCompetitionStatus(rawStatus) ? rawStatus : undefined;
  const season = isUuid(rawSeason) ? rawSeason : undefined;

  const [competitions, seasons] = await Promise.all([
    listCompetitions({ status, seasonId: season, limit: 60 }),
    listSeasons(),
  ]);

  const seasonLabel = seasons.items.find((item) => item.id === season);
  const statuses: (CompetitionStatus | undefined)[] = [undefined, 'open', 'upcoming', 'closed', 'published'];

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">تحدٍّ ثقافي</p>
          <h1>المسابقات</h1>
          <p>اختبر معرفتك وإبداعك في مسابقات المجلس، وتابع النتائج المنشورة.</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 16 }}>
        <div className="container">
          <nav className="chips filter-bar" aria-label="حالة المسابقة">
            {statuses.map((item) => {
              const label = item ? COMPETITION_STATUS_LABELS[item] : 'الكل';
              const active = item === status;
              return (
                <Link
                  key={item ?? 'all'}
                  href={buildHref({ status: item, season })}
                  className={active ? 'chip is-active' : 'chip'}
                  aria-current={active ? 'page' : undefined}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          {seasonLabel ? (
            <p className="meta-line" style={{ marginBottom: 20 }}>
              <span>مواسم رمضان: {seasonLabel.year_label}</span>
              <Link href="/competitions" className="back-link">
                إزالة فلتر الموسم
              </Link>
            </p>
          ) : null}

          {competitions.error ? (
            <p className="alert alert-error" role="alert">
              {competitions.error || LOAD_ERROR_MESSAGE}
            </p>
          ) : competitions.items.length === 0 ? (
            <div className="empty-state">
              <strong>لا توجد مسابقات تطابق هذا الاختيار</strong>
              <p>
                تابع{' '}
                <Link href="/ramadan" className="back-link">
                  مواسم رمضان الثقافية
                </Link>{' '}
                لمعرفة المسابقات الموسمية.
              </p>
            </div>
          ) : (
            <div className="grid cols-3">
              {competitions.items.map((item) => (
                <article key={item.id} className="card card-interactive">
                  <span className="badge badge-accent">{item.category}</span>
                  <h2 className="card-title" style={{ fontSize: '1.1rem' }}>
                    {item.title}
                  </h2>
                  <div className="card-meta">
                    <span>{item.requires_manual_judging ? 'تصحيح يدوي' : 'تصحيح آلي'}</span>
                    <span>{item.allow_multiple_submissions ? 'مشاركات متعددة' : 'مشاركة واحدة'}</span>
                  </div>
                  <div className="card-foot">
                    <span
                      className={
                        item.status === 'open'
                          ? 'badge badge-success'
                          : item.status === 'published'
                            ? 'badge badge-accent'
                            : 'badge'
                      }
                    >
                      {COMPETITION_STATUS_LABELS[item.status as CompetitionStatus] ?? item.status}
                    </span>
                    <Link href={`/competitions/${item.id}`} className="card-link">
                      التفاصيل
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
