import Link from 'next/link';
import { notFound } from 'next/navigation';
import VideoEmbed from '../../../components/media/VideoEmbed';
import { getPublishedNews } from '../../../lib/content/news';
import { LOAD_ERROR_MESSAGE, isSafeHttpUrl } from '../../../lib/content/shared';
import { formatDateAr, splitParagraphs } from '../../../lib/format';

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const { item } = await getPublishedNews(id);
  return {
    title: item ? item.title : 'خبر',
    description: item?.summary ?? undefined,
  };
}

export default async function NewsDetailPage({ params }: Props) {
  const { id } = await params;
  const { item, error } = await getPublishedNews(id);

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

  const paragraphs = splitParagraphs(item.body);

  return (
    <article className="section" style={{ paddingTop: 40 }}>
      <div className="container article-layout">
        <Link href="/news" className="back-link">
          ← العودة إلى الأخبار
        </Link>

        <header style={{ display: 'grid', gap: 14, maxWidth: '72ch' }}>
          <span className="card-date">{formatDateAr(item.created_at)}</span>
          <h1>{item.title}</h1>
          {item.summary ? <p className="hero-lead" style={{ color: 'var(--text-muted)' }}>{item.summary}</p> : null}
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
      </div>
    </article>
  );
}
