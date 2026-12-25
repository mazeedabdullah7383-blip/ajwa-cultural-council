import Link from 'next/link';
import {
  getHomeContent,
  type AnnouncementItem,
  type ArchiveItem,
  type ArticleItem,
  type CompetitionItem,
  type EventItem,
  type TalentItem,
} from '../lib/content/home';

const TZ = 'Asia/Aden';

const competitionStatusLabel: Record<string, string> = {
  open: 'مفتوحة',
  upcoming: 'قريباً',
  closed: 'مغلقة',
};

function dayAndMonth(iso: string | null) {
  if (!iso) return { day: '—', month: 'قريباً' };
  const date = new Date(iso);
  return {
    day: new Intl.DateTimeFormat('ar', { day: 'numeric', timeZone: TZ }).format(date),
    month: new Intl.DateTimeFormat('ar', { month: 'short', timeZone: TZ }).format(date),
  };
}

function formatLong(iso: string | null) {
  if (!iso) return '';
  return new Intl.DateTimeFormat('ar', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: TZ,
  }).format(new Date(iso));
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty-state">
      <strong>{title}</strong>
      <p>{text}</p>
    </div>
  );
}

function Hero() {
  return (
    <section className="hero">
      <div className="container hero-inner rise">
        <p className="eyebrow">مجلس أجوة الثقافي</p>
        <h1>حيث تلتقي الثقافة بالإبداع، ويتسع الحضور للجميع</h1>
        <p className="hero-lead">
          منصة واحدة للفعاليات والمسابقات والمواهب والمكتبة والأرشيف، تصل بين المبدعين والجمهور
          بتجربة منظمة وأنيقة.
        </p>
        <div className="hero-actions">
          <Link href="/events" className="btn btn-accent">
            استكشف الفعاليات
          </Link>
          <Link href="/competitions" className="btn btn-glass">
            شارك في المسابقات
          </Link>
          <Link href="/login" className="btn btn-glass">
            انضم إلينا
          </Link>
        </div>
      </div>
    </section>
  );
}

function AnnouncementBar({ items }: { items: AnnouncementItem[] }) {
  const first = items[0];
  return (
    <aside className="announce" aria-label="إعلانات عاجلة">
      <div className="container announce-inner">
        <span className="announce-label">إعلان</span>
        <p className="announce-text">
          {first.title} <span>— {first.body}</span>
        </p>
      </div>
    </aside>
  );
}

function EventsSection({ events }: { events: EventItem[] }) {
  return (
    <section className="section" aria-labelledby="events-heading">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">على الأجندة</p>
            <h2 id="events-heading">الفعاليات القادمة</h2>
            <p>أمسيات وورش ولقاءات يختارها المجلس بعناية.</p>
          </div>
          <Link href="/events" className="section-link">
            عرض كل الفعاليات
          </Link>
        </div>

        {events.length === 0 ? (
          <EmptyState title="لا توجد فعاليات قادمة الآن" text="ستظهر الفعاليات هنا فور الإعلان عنها." />
        ) : (
          <div className="grid cols-3">
            {events.map((event) => {
              const parts = dayAndMonth(event.starts_at);
              return (
                <article key={event.id} className="card card-interactive">
                  <div className="card-top">
                    <div className="date-badge" aria-hidden="true">
                      <strong>{parts.day}</strong>
                      <span>{parts.month}</span>
                    </div>
                    <div className="card-stack">
                      <span className="badge badge-accent">{event.category}</span>
                      <h3 className="card-title">{event.title}</h3>
                    </div>
                  </div>
                  <div className="card-meta">
                    {event.location ? <span>{event.location}</span> : null}
                    {event.starts_at ? <span>{formatLong(event.starts_at)}</span> : null}
                  </div>
                  <div className="card-foot">
                    <span className={event.registration_open ? 'badge badge-success' : 'badge'}>
                      {event.registration_open ? 'التسجيل مفتوح' : 'التسجيل مغلق'}
                    </span>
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
  );
}

function CompetitionsSection({ competitions }: { competitions: CompetitionItem[] }) {
  return (
    <section className="section section-alt" aria-labelledby="competitions-heading">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">تحدٍّ ثقافي</p>
            <h2 id="competitions-heading">المسابقات والمواسم الرمضانية</h2>
            <p>اختبر معرفتك وإبداعك، وتنافس مع المشاركين من مختلف الفنون.</p>
          </div>
          <Link href="/competitions" className="section-link">
            كل المسابقات
          </Link>
        </div>

        {competitions.length === 0 ? (
          <EmptyState title="لا توجد مسابقات منشورة الآن" text="تابعنا لمعرفة المسابقات القادمة." />
        ) : (
          <div className="grid cols-3">
            {competitions.map((competition) => (
              <article key={competition.id} className="card card-interactive">
                <span className="badge badge-accent">{competition.category}</span>
                <h3 className="card-title">{competition.title}</h3>
                <div className="card-foot">
                  <span className={competition.status === 'open' ? 'badge badge-success' : 'badge'}>
                    {competitionStatusLabel[competition.status] ?? competition.status}
                  </span>
                  <Link href="/competitions" className="card-link">
                    عرض التفاصيل
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function LibrarySection({ articles }: { articles: ArticleItem[] }) {
  return (
    <section className="section" aria-labelledby="library-heading">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">من المكتبة</p>
            <h2 id="library-heading">أحدث المقالات</h2>
            <p>قراءات في الأدب والفنون والتراث، من كتّاب المجلس وضيوفه.</p>
          </div>
          <Link href="/library" className="section-link">
            زيارة المكتبة
          </Link>
        </div>

        {articles.length === 0 ? (
          <EmptyState title="لم تُنشر مقالات بعد" text="ستجد هنا أحدث ما يُنشر في المكتبة." />
        ) : (
          <div className="grid cols-3">
            {articles.map((article) => (
              <article key={article.id} className="card card-interactive">
                <div className="card-meta">
                  <span>{formatLong(article.created_at)}</span>
                </div>
                <h3 className="card-title">{article.title}</h3>
                <p className="card-body">{article.content}</p>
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
  );
}

function ArchiveTiles({ items }: { items: ArchiveItem[] }) {
  if (items.length === 0) {
    return <EmptyState title="الأرشيف قيد الإعداد" text="ستُعرض هنا لحظات من فعاليات المجلس السابقة." />;
  }
  return (
    <div className="grid cols-4">
      {items.map((item) => (
        <Link key={item.id} href="/archive" className="tile">
          <span className="tile-kind">
            {item.item_type}
            {item.year_label ? ` · ${item.year_label}` : ''}
          </span>
          <span className="tile-title">{item.title}</span>
        </Link>
      ))}
    </div>
  );
}

function TalentCards({ items }: { items: TalentItem[] }) {
  if (items.length === 0) {
    return <EmptyState title="لا توجد مواهب معروضة بعد" text="المواهب المعتمدة ستظهر هنا." />;
  }
  return (
    <div className="grid cols-3">
      {items.map((talent) => (
        <article key={talent.id} className="card card-interactive">
          <span className="badge">{talent.category}</span>
          <h3 className="card-title">{talent.title}</h3>
          <p className="card-body">{talent.bio}</p>
        </article>
      ))}
    </div>
  );
}

function GallerySection({ archive, talents }: { archive: ArchiveItem[]; talents: TalentItem[] }) {
  return (
    <section className="section section-alt" aria-labelledby="gallery-heading">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">ذاكرة وعطاء</p>
            <h2 id="gallery-heading">من الأرشيف والمواهب</h2>
            <p>نحتفي بما مضى، ونمنح الموهبة الجديدة مساحة للظهور.</p>
          </div>
        </div>

        <div className="section-head" style={{ marginBottom: 16 }}>
          <h3>الأرشيف</h3>
          <Link href="/archive" className="section-link">
            تصفّح الأرشيف
          </Link>
        </div>
        <ArchiveTiles items={archive} />

        <div className="section-head" style={{ margin: '40px 0 16px' }}>
          <h3>المواهب</h3>
          <Link href="/talents" className="section-link">
            كل المواهب
          </Link>
        </div>
        <TalentCards items={talents} />
      </div>
    </section>
  );
}

function JoinSection() {
  return (
    <section className="section">
      <div className="container">
        <div className="cta">
          <div>
            <h2>كن جزءاً من المشهد الثقافي</h2>
            <p>
              سجّل حسابك لتتابع الفعاليات، وتشارك في المسابقات، وتعرض موهبتك، وتحصل على شهاداتك
              الرقمية الموثّقة.
            </p>
          </div>
          <div className="hero-actions">
            <Link href="/login" className="btn btn-accent">
              إنشاء حساب
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default async function HomePage() {
  const content = await getHomeContent();

  return (
    <>
      <Hero />

      {content.isDemo ? (
        <div className="container">
          <p className="notice" role="status">
            المحتوى المعروض تجريبي، لأن متغيرات Supabase لم تُضبط بعد في ملف .env.local.
          </p>
        </div>
      ) : null}

      {content.announcements.length > 0 ? <AnnouncementBar items={content.announcements} /> : null}

      <EventsSection events={content.events} />
      <CompetitionsSection competitions={content.competitions} />
      <LibrarySection articles={content.articles} />
      <GallerySection archive={content.archive} talents={content.talents} />
      <JoinSection />
    </>
  );
}
