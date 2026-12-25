-- المرحلة الثالثة: أعمدة الوسائط، وسياسات القراءة العامة، وسياسات الكتابة، وتخزين الملفات
-- شغّل هذا الملف في SQL Editor بعد الملفات السابقة كلها.

-- 1) أعمدة إضافية للأخبار والمقالات
alter table public.news
  add column if not exists summary text,
  add column if not exists cover_url text,
  add column if not exists video_url text;

alter table public.articles
  add column if not exists summary text,
  add column if not exists cover_url text,
  add column if not exists video_url text,
  add column if not exists attachment_url text;

-- 2) دالة مساعدة: هل يملك المستخدم أحد الأدوار المطلوبة؟
create or replace function public.has_any_role(allowed text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and is_active = true
      and role_id = any (allowed)
  );
$$;

-- 3) الأخبار: القراءة العامة للمنشور موجودة، نضيف الكتابة لمدير المحتوى والمدير العام
drop policy if exists "content_writers_news" on public.news;
create policy "content_writers_news" on public.news
  for all
  to authenticated
  using (public.has_any_role(array['admin', 'editor']))
  with check (public.has_any_role(array['admin', 'editor']));

-- 4) الإعلانات: RLS مفعّل ولا توجد قراءة عامة، فنضيفها للإعلانات الفعّالة فقط
alter table public.announcements enable row level security;

drop policy if exists "public_read_active_announcements" on public.announcements;
create policy "public_read_active_announcements" on public.announcements
  for select
  to anon, authenticated
  using (is_active = true or public.has_any_role(array['admin', 'editor']));

drop policy if exists "content_writers_announcements" on public.announcements;
create policy "content_writers_announcements" on public.announcements
  for all
  to authenticated
  using (public.has_any_role(array['admin', 'editor']))
  with check (public.has_any_role(array['admin', 'editor']));

-- 5) تصنيفات المكتبة: قراءة عامة، وكتابة لمدير المحتوى والمدير العام
alter table public.library_categories enable row level security;

drop policy if exists "public_read_library_categories" on public.library_categories;
create policy "public_read_library_categories" on public.library_categories
  for select
  to anon, authenticated
  using (true);

drop policy if exists "content_writers_library_categories" on public.library_categories;
create policy "content_writers_library_categories" on public.library_categories
  for all
  to authenticated
  using (public.has_any_role(array['admin', 'editor']))
  with check (public.has_any_role(array['admin', 'editor']));

-- 6) المقالات: القراءة العامة للمنشور موجودة، نضيف الكتابة لمدير المحتوى والمدير العام
drop policy if exists "content_writers_articles" on public.articles;
create policy "content_writers_articles" on public.articles
  for all
  to authenticated
  using (public.has_any_role(array['admin', 'editor']))
  with check (public.has_any_role(array['admin', 'editor']));

-- 7) دلو التخزين العام للصور والمرفقات
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "media_public_read" on storage.objects;
create policy "media_public_read" on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'media');

drop policy if exists "media_writers_insert" on storage.objects;
create policy "media_writers_insert" on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'media' and public.has_any_role(array['admin', 'editor']));

drop policy if exists "media_writers_update" on storage.objects;
create policy "media_writers_update" on storage.objects
  for update
  to authenticated
  using (bucket_id = 'media' and public.has_any_role(array['admin', 'editor']))
  with check (bucket_id = 'media' and public.has_any_role(array['admin', 'editor']));

drop policy if exists "media_writers_delete" on storage.objects;
create policy "media_writers_delete" on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'media' and public.has_any_role(array['admin', 'editor']));
