import Link from 'next/link';
import { listActiveAnnouncements, listPublishedNews } from '../../lib/content/news';
import { LOAD_ERROR_MESSAGE, isSafeHttpUrl, sanitizeSearch } from '../../lib/content/shared';
import { formatDateAr } from '../../lib/format';

export const metadata = {
  title: 'الأخبار والإعلانات',
};

type Props = {
  searchParams: Promise<{ q?: string }>;
};

export default async function NewsPage({ searchParams }: Props) {
  const { q } = await searchParams;
  const query = sanitizeSearch(q);

  const [news, announcements] = await Promise.all([
    listPublishedNews({ query, limit: 30 }),
    listActiveAnnouncements(10),
  ]);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">أخبار المجلس</p>
          <h1>الأخبار والإعلانات</h1>
          <p>تابع آخر أخبار مجلس أجوة الثقافي وإعلاناته الرسمية.</p>

          <form className="filter-search" method="get" role="search" style={{ marginTop: 28, maxWidth: 640 }}>
            <div className="field">
              <label htmlFor="news-q" className="field-label">
                ابحث في عناوين الأخبار
              </label>
              <input
                id="news-q"
                name="q"
                type="search"
                className="input"
                defaultValue={query}
                placeholder="اكتب كلمة للبحث"
                maxLength={80}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              بحث
            </button>
          </form>
        </div>
      </section>

      {announcements.error ? (
        <div className="container">
          <p className="alert alert-error" role="alert">
            {LOAD_ERROR_MESSAGE}
          </p>
        </div>
      ) : announcements.items.length > 0 ? (
        <section className="section" style={{ paddingTop: 0 }} aria-labelledby="announcements-heading">
          <div className="container">
            <div className="section-head">
              <h2 id="announcements-heading">الإعلانات</h2>
              <Link href="/announcements" className="section-link">
                كل الإعلانات
              </Link>
            </div>
            <div className="announce-list">
              {announcements.items.slice(0, 3).map((item) => (
                <article key={item.id} className="announce-item">
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                  <span className="card-date">{formatDateAr(item.created_at)}</span>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="section" style={{ paddingTop: 24 }} aria-labelledby="news-heading">
        <div className="container">
          <h2 id="news-heading" style={{ marginBottom: 24 }}>
            {query ? `نتائج البحث عن «${query}»` : 'أحدث الأخبار'}
          </h2>

          {news.error ? (
            <p className="alert alert-error" role="alert">
              {news.error}
            </p>
          ) : news.items.length === 0 ? (
            <div className="empty-state">
              <strong>{query ? 'لا توجد أخبار مطابقة للبحث' : 'لا توجد أخبار منشورة الآن'}</strong>
              <p>{query ? 'جرّب كلمات أخرى أو امسح البحث لعرض كل الأخبار.' : 'ستظهر الأخبار هنا فور نشرها.'}</p>
            </div>
          ) : (
            <div className="grid cols-3">
              {news.items.map((item) => (
                <article key={item.id} className="card card-interactive">
                  {isSafeHttpUrl(item.cover_url) ? (
                    <div className="card-cover">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.cover_url} alt={item.title} loading="lazy" />
                    </div>
                  ) : null}
                  <span className="card-date">{formatDateAr(item.created_at)}</span>
                  <h3 className="card-title">{item.title}</h3>
                  <p className="card-body">{item.summary ?? item.body}</p>
                  <div className="card-foot">
                    <span />
                    <Link href={`/news/${item.id}`} className="card-link">
                      اقرأ الخبر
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
