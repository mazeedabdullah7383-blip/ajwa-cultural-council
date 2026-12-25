import { createClient } from '../supabase/server';
import type { Tables } from '../supabase/types';
import { LOAD_ERROR_MESSAGE, isUuid, sanitizeSearch } from './shared';

export type CategoryItem = Pick<Tables<'library_categories'>, 'id' | 'name'>;

export type ArticleCard = Pick<
  Tables<'articles'>,
  'id' | 'title' | 'content' | 'summary' | 'cover_url' | 'created_at' | 'category_id'
>;

export type ArticleDetail = Pick<
  Tables<'articles'>,
  'id' | 'title' | 'content' | 'summary' | 'cover_url' | 'video_url' | 'attachment_url' | 'created_at' | 'category_id'
>;

type ListResult<T> = {
  items: T[];
  error: string | null;
};

type ItemResult<T> = {
  item: T | null;
  error: string | null;
};

const CATEGORY_COLUMNS = 'id, name';
const ARTICLE_CARD_COLUMNS = 'id, title, content, summary, cover_url, created_at, category_id';
const ARTICLE_DETAIL_COLUMNS =
  'id, title, content, summary, cover_url, video_url, attachment_url, created_at, category_id';

export async function listCategories(): Promise<ListResult<CategoryItem>> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('library_categories')
      .select(CATEGORY_COLUMNS)
      .order('name', { ascending: true });

    if (error) {
      console.error('[library] listCategories', error.message);
      return { items: [], error: LOAD_ERROR_MESSAGE };
    }
    return { items: data ?? [], error: null };
  } catch (err) {
    console.error('[library] listCategories', err);
    return { items: [], error: LOAD_ERROR_MESSAGE };
  }
}

export async function listArticles(
  options: { categoryId?: string; query?: string; limit?: number } = {}
): Promise<ListResult<ArticleCard>> {
  try {
    const supabase = await createClient();
    let request = supabase
      .from('articles')
      .select(ARTICLE_CARD_COLUMNS)
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(options.limit ?? 30);

    if (isUuid(options.categoryId)) {
      request = request.eq('category_id', options.categoryId);
    }

    const term = sanitizeSearch(options.query);
    if (term) {
      request = request.ilike('title', `%${term}%`);
    }

    const { data, error } = await request;
    if (error) {
      console.error('[library] listArticles', error.message);
      return { items: [], error: LOAD_ERROR_MESSAGE };
    }
    return { items: data ?? [], error: null };
  } catch (err) {
    console.error('[library] listArticles', err);
    return { items: [], error: LOAD_ERROR_MESSAGE };
  }
}

export async function getArticle(id: string): Promise<ItemResult<ArticleDetail>> {
  if (!isUuid(id)) {
    return { item: null, error: null };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('articles')
      .select(ARTICLE_DETAIL_COLUMNS)
      .eq('id', id)
      .eq('is_published', true)
      .maybeSingle();

    if (error) {
      console.error('[library] getArticle', error.message);
      return { item: null, error: LOAD_ERROR_MESSAGE };
    }
    return { item: data, error: null };
  } catch (err) {
    console.error('[library] getArticle', err);
    return { item: null, error: LOAD_ERROR_MESSAGE };
  }
}
