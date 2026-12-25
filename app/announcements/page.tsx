import Link from 'next/link';
import { listActiveAnnouncements } from '../../lib/content/news';
import { LOAD_ERROR_MESSAGE } from '../../lib/content/shared';
import { formatDateAr } from '../../lib/format';

export const metadata = {
  title: 'الإعلانات',
};

export default async function AnnouncementsPage() {
  const { items, error } = await listActiveAnnouncements(50);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">إعلانات رسمية</p>
          <h1>الإعلانات</h1>
          <p>الإعلانات الفعّالة من إدارة مجلس أجوة الثقافي، مرتبة من الأحدث إلى الأقدم.</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 16 }}>
        <div className="container">
          {error ? (
            <p className="alert alert-error" role="alert">
              {error}
            </p>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <strong>لا توجد إعلانات فعّالة الآن</strong>
              <p>ستظهر الإعلانات الجديدة هنا فور نشرها.</p>
            </div>
          ) : (
            <div className="announce-list">
              {items.map((item) => (
                <article key={item.id} className="announce-item">
                  <span className="card-date">{formatDateAr(item.created_at)}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
          )}

          <p style={{ marginTop: 28 }}>
            <Link href="/news" className="back-link">
              ← الأخبار
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
