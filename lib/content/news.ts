import { createClient } from '../supabase/server';
import type { Tables } from '../supabase/types';
import { LOAD_ERROR_MESSAGE, isUuid, sanitizeSearch } from './shared';

export type NewsItem = Pick<
  Tables<'news'>,
  'id' | 'title' | 'body' | 'summary' | 'cover_url' | 'video_url' | 'created_at'
>;

export type AnnouncementItem = Pick<Tables<'announcements'>, 'id' | 'title' | 'body' | 'created_at'>;

type ListResult<T> = {
  items: T[];
  error: string | null;
};

type ItemResult<T> = {
  item: T | null;
  error: string | null;
};

const NEWS_COLUMNS = 'id, title, body, summary, cover_url, video_url, created_at';
const ANNOUNCEMENT_COLUMNS = 'id, title, body, created_at';

export async function listPublishedNews(
  options: { query?: string; limit?: number } = {}
): Promise<ListResult<NewsItem>> {
  try {
    const supabase = await createClient();
    let request = supabase
      .from('news')
      .select(NEWS_COLUMNS)
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(options.limit ?? 30);

    const term = sanitizeSearch(options.query);
    if (term) {
      request = request.ilike('title', `%${term}%`);
    }

    const { data, error } = await request;
    if (error) {
      console.error('[news] listPublishedNews', error.message);
      return { items: [], error: LOAD_ERROR_MESSAGE };
    }
    return { items: data ?? [], error: null };
  } catch (err) {
    console.error('[news] listPublishedNews', err);
    return { items: [], error: LOAD_ERROR_MESSAGE };
  }
}

export async function getPublishedNews(id: string): Promise<ItemResult<NewsItem>> {
  // معرّف غير صالح يُعامل كخبر غير موجود دون استدعاء قاعدة البيانات
  if (!isUuid(id)) {
    return { item: null, error: null };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('news')
      .select(NEWS_COLUMNS)
      .eq('id', id)
      .eq('is_published', true)
      .maybeSingle();

    if (error) {
      console.error('[news] getPublishedNews', error.message);
      return { item: null, error: LOAD_ERROR_MESSAGE };
    }
    return { item: data, error: null };
  } catch (err) {
    console.error('[news] getPublishedNews', err);
    return { item: null, error: LOAD_ERROR_MESSAGE };
  }
}

export async function listActiveAnnouncements(limit = 30): Promise<ListResult<AnnouncementItem>> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('announcements')
      .select(ANNOUNCEMENT_COLUMNS)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('[news] listActiveAnnouncements', error.message);
      return { items: [], error: LOAD_ERROR_MESSAGE };
    }
    return { items: data ?? [], error: null };
  } catch (err) {
    console.error('[news] listActiveAnnouncements', err);
    return { items: [], error: LOAD_ERROR_MESSAGE };
  }
}
