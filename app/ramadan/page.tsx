import Link from 'next/link';
import { listCompetitions, listSeasons } from '../../lib/content/competitions';
import { LOAD_ERROR_MESSAGE } from '../../lib/content/shared';

export const metadata = {
  title: 'مواسم رمضان الثقافية',
};

export default async function RamadanPage() {
  const [seasons, competitions] = await Promise.all([listSeasons(), listCompetitions({ limit: 200 })]);

  const countBySeason = new Map<string, number>();
  for (const item of competitions.items) {
    if (!item.season_id) continue;
    countBySeason.set(item.season_id, (countBySeason.get(item.season_id) ?? 0) + 1);
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">ليالي رمضان</p>
          <h1>مواسم رمضان الثقافية</h1>
          <p>كل طبعة من طبعات الموسم الثقافي، ومسابقاتها وفعالياتها في مكان واحد.</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 16 }}>
        <div className="container">
          {seasons.error ? (
            <p className="alert alert-error" role="alert">
              {seasons.error || LOAD_ERROR_MESSAGE}
            </p>
          ) : seasons.items.length === 0 ? (
            <div className="empty-state">
              <strong>لم تُعلن طبعات الموسم بعد</strong>
              <p>ستظهر المواسم هنا فور الإعلان عنها.</p>
            </div>
          ) : (
            <div className="grid cols-3">
              {seasons.items.map((season) => {
                const count = countBySeason.get(season.id) ?? 0;
                return (
                  <article key={season.id} className="card card-interactive">
                    <span className="badge badge-accent">الطبعة {season.edition_number}</span>
                    <h2 className="card-title">رمضان {season.year_label}</h2>
                    {season.summary ? <p className="card-body">{season.summary}</p> : null}
                    <div className="card-foot">
                      <span className="card-date">{count} مسابقة</span>
                      <Link href={`/competitions?season=${season.id}`} className="card-link">
                        مسابقات الموسم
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
