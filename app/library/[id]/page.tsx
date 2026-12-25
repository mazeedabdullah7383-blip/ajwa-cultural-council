import Link from 'next/link';
import { notFound } from 'next/navigation';
import VideoEmbed from '../../../components/media/VideoEmbed';
import { getArticle, listCategories } from '../../../lib/content/library';
import { LOAD_ERROR_MESSAGE, isSafeHttpUrl } from '../../../lib/content/shared';
import { formatDateAr, splitParagraphs } from '../../../lib/format';

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const { item } = await getArticle(id);
  return {
    title: item ? item.title : 'مقال',
    description: item?.summary ?? undefined,
  };
}

export default async function ArticlePage({ params }: Props) {
  const { id } = await params;
  const [{ item, error }, categories] = await Promise.all([getArticle(id), listCategories()]);

  if (!item && !error) {
    notFound();
  }

  if (!item) {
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

  const category = categories.items.find((entry) => entry.id === item.category_id);
  const paragraphs = splitParagraphs(item.content);
  const hasAttachment = isSafeHttpUrl(item.attachment_url);

  return (
    <article className="section" style={{ paddingTop: 40 }}>
      <div className="container article-layout">
        <Link href="/library" className="back-link">
          ← العودة إلى المكتبة
        </Link>

        <header style={{ display: 'grid', gap: 14, maxWidth: '72ch' }}>
          <div className="meta-line">
            {category ? <span className="badge badge-accent">{category.name}</span> : null}
            <span>{formatDateAr(item.created_at)}</span>
          </div>
          <h1>{item.title}</h1>
          {item.summary ? (
            <p className="hero-lead" style={{ color: 'var(--text-muted)' }}>
              {item.summary}
            </p>
          ) : null}
        </header>

        {isSafeHttpUrl(item.cover_url) ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="article-cover" src={item.cover_url} alt={item.title} />
        ) : null}

        <div className="prose">
          {paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        <VideoEmbed url={item.video_url} title={`فيديو: ${item.title}`} />

        {hasAttachment ? (
          <div className="article-actions">
            <a
              href={item.attachment_url ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              تحميل المرفق (PDF)
            </a>
          </div>
        ) : null}
      </div>
    </article>
  );
}
