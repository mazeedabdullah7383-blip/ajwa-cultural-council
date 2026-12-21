-- مخطط مبدئي لمجلس أجوة الثقافي (PostgreSQL / Supabase)
create extension if not exists "pgcrypto";

create table if not exists public.roles (
  id text primary key,
  name text not null unique
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role_id text not null references public.roles(id) default 'member',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  starts_at timestamptz,
  location text,
  registration_open boolean not null default false,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  unique (event_id, user_id)
);

create table if not exists public.talents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null,
  title text not null,
  bio text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  action text not null,
  target_table text not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.talents enable row level security;
alter table public.audit_logs enable row level security;

-- تعبئة الأدوار الأساسية
insert into public.roles (id, name) values
  ('visitor', 'زائر'),
  ('member', 'مشارك'),
  ('editor', 'مدير المحتوى'),
  ('events_manager', 'مسؤول الفعاليات'),
  ('competitions_manager', 'مسؤول المسابقات'),
  ('talents_manager', 'مسؤول المواهب'),
  ('moderator', 'مشرف'),
  ('admin', 'المدير العام')
on conflict (id) do nothing;

-- جداول إضافية حسب الوثيقة
create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  is_published boolean not null default false,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.ramadan_seasons (
  id uuid primary key default gen_random_uuid(),
  year_label text not null,
  edition_number int not null,
  summary text,
  created_at timestamptz not null default now()
);

create table if not exists public.competitions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  requires_manual_judging boolean not null default false,
  allow_multiple_submissions boolean not null default false,
  status text not null default 'draft',
  created_at timestamptz not null default now()
);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  competition_id uuid not null references public.competitions(id) on delete cascade,
  prompt text not null,
  points int not null default 1
);

create table if not exists public.answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  label text not null,
  is_correct boolean not null default false
);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  competition_id uuid not null references public.competitions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  score numeric,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists public.results (
  id uuid primary key default gen_random_uuid(),
  competition_id uuid not null references public.competitions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rank int,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.committees (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);

create table if not exists public.volunteer_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  committee_id uuid references public.committees(id),
  notes text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.library_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.library_categories(id),
  title text not null,
  content text not null,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.archive_items (
  id uuid primary key default gen_random_uuid(),
  season_id uuid references public.ramadan_seasons(id),
  event_id uuid references public.events(id),
  item_type text not null,
  title text not null,
  media_url text,
  year_label text,
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  verification_code text not null unique,
  issued_at timestamptz not null default now()
);

create table if not exists public.suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  subject text not null,
  message text not null,
  status text not null default 'open',
  admin_reply text,
  created_at timestamptz not null default now()
);

-- تفعيل RLS على الجداول الإضافية
alter table public.news enable row level security;
alter table public.announcements enable row level security;
alter table public.ramadan_seasons enable row level security;
alter table public.competitions enable row level security;
alter table public.submissions enable row level security;
alter table public.volunteer_applications enable row level security;
alter table public.articles enable row level security;
alter table public.archive_items enable row level security;
alter table public.notifications enable row level security;
alter table public.certificates enable row level security;
alter table public.suggestions enable row level security;

-- دالة مساعدة للتحقق من صلاحية الإدارة
create or replace function public.is_admin()
returns boolean language sql stable security definer as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and is_active = true and role_id in ('admin','editor','events_manager','competitions_manager','talents_manager','moderator')
  );
$$;

-- سياسات قراءة عامة للمحتوى المنشور
create policy if not exists "public_read_news" on public.news for select using (is_published = true or public.is_admin());
create policy if not exists "public_read_events" on public.events for select using (true);
create policy if not exists "public_read_articles" on public.articles for select using (is_published = true or public.is_admin());
create policy if not exists "public_read_archive" on public.archive_items for select using (is_public = true or public.is_admin());

-- سياسات المستخدمين لبياناتهم الخاصة
create policy if not exists "own_profile_select" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy if not exists "own_registrations_select" on public.event_registrations for select using (user_id = auth.uid() or public.is_admin());
create policy if not exists "own_registrations_insert" on public.event_registrations for insert with check (user_id = auth.uid());
create policy if not exists "own_notifications_select" on public.notifications for select using (user_id = auth.uid() or public.is_admin());
create policy if not exists "own_notifications_update" on public.notifications for update using (user_id = auth.uid() or public.is_admin());
create policy if not exists "own_certificates_select" on public.certificates for select using (user_id = auth.uid() or public.is_admin());
