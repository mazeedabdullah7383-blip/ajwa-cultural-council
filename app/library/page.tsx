import Link from 'next/link';
import { listArticles, listCategories } from '../../lib/content/library';
import { LOAD_ERROR_MESSAGE, isSafeHttpUrl, isUuid, sanitizeSearch } from '../../lib/content/shared';
import { formatDateAr } from '../../lib/format';

export const metadata = {
  title: 'المكتبة',
};

type Props = {
  searchParams: Promise<{ category?: string; q?: string }>;
};

export default async function LibraryPage({ searchParams }: Props) {
  const { category, q } = await searchParams;
  const categoryId = isUuid(category) ? category : undefined;
  const query = sanitizeSearch(q);

  const [categories, articles] = await Promise.all([
    listCategories(),
    listArticles({ categoryId, query, limit: 36 }),
  ]);

  const activeCategory = categories.items.find((item) => item.id === categoryId);
  const searchSuffix = query ? `&q=${encodeURIComponent(query)}` : '';

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">المكتبة</p>
          <h1>مقالات وقراءات في الأدب والفنون والتراث</h1>
          <p>تصفّح المقالات حسب التصنيف، أو ابحث عن عنوان بعينه.</p>

          <form className="filter-search" method="get" role="search" style={{ marginTop: 28, maxWidth: 640 }}>
            {categoryId ? <input type="hidden" name="category" value={categoryId} /> : null}
            <div className="field">
              <label htmlFor="library-q" className="field-label">
                ابحث في عناوين المقالات
              </label>
              <input
                id="library-q"
                name="q"
                type="search"
                className="input"
                defaultValue={query}
                placeholder="اكتب عنواناً أو كلمة"
                maxLength={80}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              بحث
            </button>
          </form>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 24 }}>
        <div className="container">
          {categories.error ? (
            <p className="alert alert-error" role="alert">
              {LOAD_ERROR_MESSAGE}
            </p>
          ) : (
            <nav className="chips filter-bar" aria-label="تصنيفات المكتبة">
              <Link
                href={query ? `/library?q=${encodeURIComponent(query)}` : '/library'}
                className={categoryId ? 'chip' : 'chip is-active'}
              >
                الكل
              </Link>
              {categories.items.map((item) => (
                <Link
                  key={item.id}
                  href={`/library?category=${item.id}${searchSuffix}`}
                  className={item.id === categoryId ? 'chip is-active' : 'chip'}
                  aria-current={item.id === categoryId ? 'page' : undefined}
                >
                  {item.name}
                </Link>
              ))}
            </nav>
          )}

          <h2 style={{ margin: '8px 0 24px' }}>
            {activeCategory ? activeCategory.name : 'كل المقالات'}
            {query ? ` · بحث: ${query}` : ''}
          </h2>

          {articles.error ? (
            <p className="alert alert-error" role="alert">
              {articles.error}
            </p>
          ) : articles.items.length === 0 ? (
            <div className="empty-state">
              <strong>لا توجد مقالات مطابقة</strong>
              <p>جرّب تصنيفاً آخر أو كلمات بحث مختلفة.</p>
            </div>
          ) : (
            <div className="grid cols-3">
              {articles.items.map((article) => (
                <article key={article.id} className="card card-interactive">
                  {isSafeHttpUrl(article.cover_url) ? (
                    <div className="card-cover">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={article.cover_url} alt={article.title} loading="lazy" />
                    </div>
                  ) : null}
                  <span className="card-date">{formatDateAr(article.created_at)}</span>
                  <h3 className="card-title">{article.title}</h3>
                  <p className="card-body">{article.summary ?? article.content}</p>
                  <div className="card-foot">
                    <span />
                    <Link href={`/library/${article.id}`} className="card-link">
                      اقرأ المقال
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
