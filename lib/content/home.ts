import { createClient } from '../supabase/server';
import { demoHomeSections } from './mock';

export type AnnouncementItem = {
  id: string;
  title: string;
  body: string;
};

export type EventItem = {
  id: string;
  title: string;
  category: string;
  starts_at: string | null;
  location: string | null;
  registration_open: boolean;
};

export type CompetitionItem = {
  id: string;
  title: string;
  category: string;
  status: string;
};

export type ArticleItem = {
  id: string;
  title: string;
  content: string;
  created_at: string;
};

export type ArchiveItem = {
  id: string;
  title: string;
  item_type: string;
  year_label: string | null;
};

export type TalentItem = {
  id: string;
  title: string;
  category: string;
  bio: string;
};

export type HomeSections = {
  announcements: AnnouncementItem[];
  events: EventItem[];
  competitions: CompetitionItem[];
  articles: ArticleItem[];
  archive: ArchiveItem[];
  talents: TalentItem[];
};

export type HomeContent = HomeSections & {
  isDemo: boolean;
};

const emptySections: HomeSections = {
  announcements: [],
  events: [],
  competitions: [],
  articles: [],
  archive: [],
  talents: [],
};

function isSupabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

type QueryResult<T> = {
  data: T[] | null;
  error: { message: string } | null;
};

// يعيد البيانات أو مصفوفة فارغة مع تسجيل الخطأ، فلا تتعطل الصفحة كلها بسبب قسم واحد
function unwrap<T>(result: QueryResult<T>, label: string): T[] {
  if (result.error) {
    console.error(`[home] ${label}: ${result.error.message}`);
    return [];
  }
  return result.data ?? [];
}

export async function getHomeContent(): Promise<HomeContent> {
  // بدون مفاتيح Supabase نعرض بيانات تجريبية حتى تعمل الصفحة فوراً
  if (!isSupabaseConfigured()) {
    return { ...demoHomeSections, isDemo: true };
  }

  try {
    const supabase = await createClient();
    const nowIso = new Date().toISOString();

    const [announcements, events, competitions, articles, archive, talents] = await Promise.all([
      supabase
        .from('announcements')
        .select('id, title, body')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(3),
      supabase
        .from('events')
        .select('id, title, category, starts_at, location, registration_open')
        .gte('starts_at', nowIso)
        .order('starts_at', { ascending: true })
        .limit(3),
      supabase
        .from('competitions')
        .select('id, title, category, status')
        .neq('status', 'draft')
        .order('created_at', { ascending: false })
        .limit(3),
      supabase
        .from('articles')
        .select('id, title, content, created_at')
        .eq('is_published', true)
        .order('created_at', { ascending: false })
        .limit(3),
      supabase
        .from('archive_items')
        .select('id, title, item_type, year_label')
        .eq('is_public', true)
        .order('created_at', { ascending: false })
        .limit(4),
      supabase
        .from('talents')
        .select('id, title, category, bio')
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
        .limit(3),
    ]);

    return {
      announcements: unwrap(announcements, 'announcements'),
      events: unwrap(events, 'events'),
      competitions: unwrap(competitions, 'competitions'),
      articles: unwrap(articles, 'articles'),
      archive: unwrap(archive, 'archive_items'),
      talents: unwrap(talents, 'talents'),
      isDemo: false,
    };
  } catch (error) {
    console.error('[home] تعذّر تحميل بيانات الصفحة الرئيسية', error);
    return { ...emptySections, isDemo: false };
  }
}
