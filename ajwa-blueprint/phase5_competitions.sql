-- المرحلة الخامسة: المسابقات والمواسم والتصحيح
-- شغّل هذا الملف بعد phase3_media.sql و phase4_events.sql (يعتمد على public.has_any_role).
-- المبدأ: لا يرى العميل is_correct أبداً، ولا يكتب مباشرة في الإجابات أو التقديمات أو النتائج.
-- كل الكتابة الحساسة تمر عبر دوال SECURITY DEFINER تتحقق من الهوية والدور.

-- 1) ربط المسابقات بالمواسم الرمضانية
alter table public.competitions
  add column if not exists season_id uuid references public.ramadan_seasons(id) on delete set null;

-- 2) إجابة صحيحة واحدة لكل سؤال (شرط للتصحيح الآلي). قد يفشل الإنشاء إن وُجد سؤال بإجابتين صحيحتين.
create unique index if not exists answers_one_correct_per_question
  on public.answers (question_id)
  where is_correct = true;

-- 3) تفعيل RLS على الجداول التي كانت مكشوفة
alter table public.questions enable row level security;
alter table public.answers enable row level security;
alter table public.results enable row level security;
alter table public.competitions enable row level security;
alter table public.ramadan_seasons enable row level security;
alter table public.submissions enable row level security;

-- 4) المواسم: قراءة عامة، والكتابة لمسؤول المسابقات والمدير العام
drop policy if exists "public_read_seasons" on public.ramadan_seasons;
create policy "public_read_seasons" on public.ramadan_seasons
  for select
  to anon, authenticated
  using (true);

drop policy if exists "season_managers_write" on public.ramadan_seasons;
create policy "season_managers_write" on public.ramadan_seasons
  for all
  to authenticated
  using (public.has_any_role(array['admin', 'competitions_manager']))
  with check (public.has_any_role(array['admin', 'competitions_manager']));

-- 5) المسابقات: تظهر غير المسودات للجميع، والمسودات لمن يديرها فقط
drop policy if exists "public_read_competitions" on public.competitions;
create policy "public_read_competitions" on public.competitions
  for select
  to anon, authenticated
  using (
    status <> 'draft'
    or public.has_any_role(array['admin', 'competitions_manager'])
  );

drop policy if exists "competition_managers_write" on public.competitions;
create policy "competition_managers_write" on public.competitions
  for all
  to authenticated
  using (public.has_any_role(array['admin', 'competitions_manager']))
  with check (public.has_any_role(array['admin', 'competitions_manager']));

-- 6) الأسئلة: تظهر لكل مسابقة غير مسودة
drop policy if exists "public_read_questions" on public.questions;
create policy "public_read_questions" on public.questions
  for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.competitions c
      where c.id = questions.competition_id
        and c.status <> 'draft'
    )
    or public.has_any_role(array['admin', 'competitions_manager'])
  );

drop policy if exists "question_managers_write" on public.questions;
create policy "question_managers_write" on public.questions
  for all
  to authenticated
  using (public.has_any_role(array['admin', 'competitions_manager']))
  with check (public.has_any_role(array['admin', 'competitions_manager']));

-- 7) الإجابات: لا قراءة عامة إطلاقاً (فيها is_correct). العرض العام يتم عبر الـ view أدناه
drop policy if exists "answer_managers_all" on public.answers;
create policy "answer_managers_all" on public.answers
  for all
  to authenticated
  using (public.has_any_role(array['admin', 'competitions_manager']))
  with check (public.has_any_role(array['admin', 'competitions_manager']));

-- 8) عرض آمن للاختيارات بدون is_correct. الـ view يعمل بصلاحية مالكه، لذلك نحصر الأعمدة
-- ونستبعد المسودات يدوياً داخله.
create or replace view public.public_question_choices as
select a.id, a.question_id, a.label
from public.answers a
join public.questions q on q.id = a.question_id
join public.competitions c on c.id = q.competition_id
where c.status <> 'draft';

grant select on public.public_question_choices to anon, authenticated;

-- 9) التقديمات: لا كتابة مباشرة، ولا قراءة لعمود score. العضو يقرأ تقديماته فقط
revoke all on public.submissions from anon, authenticated;
grant select (id, competition_id, user_id, payload, status, created_at)
  on public.submissions to authenticated;

drop policy if exists "own_submissions_select" on public.submissions;
create policy "own_submissions_select" on public.submissions
  for select
  to authenticated
  using (user_id = auth.uid());

-- 10) النتائج: لا كتابة مباشرة. العضو يرى نتيجته بعد النشر فقط
revoke all on public.results from anon;
revoke insert, update, delete on public.results from authenticated;
grant select on public.results to authenticated;

drop policy if exists "own_published_results" on public.results;
create policy "own_published_results" on public.results
  for select
  to authenticated
  using (
    (user_id = auth.uid() and published = true)
    or public.has_any_role(array['admin', 'competitions_manager'])
  );

-- 11) تقديم إجابة: يتحقق من الهوية والحالة والتكرار، ويصحح تلقائياً عند الحاجة
create or replace function public.submit_competition(p_competition_id uuid, p_payload jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_comp public.competitions%rowtype;
  v_question_count int;
  v_score numeric := null;
  v_status text := 'pending';
  v_id uuid;
begin
  if v_uid is null then
    raise exception 'unauthenticated';
  end if;

  if not exists (select 1 from public.profiles where id = v_uid and is_active = true) then
    raise exception 'inactive';
  end if;

  select * into v_comp from public.competitions where id = p_competition_id;
  if not found or v_comp.status <> 'open' then
    raise exception 'closed';
  end if;

  if not v_comp.allow_multiple_submissions and exists (
    select 1 from public.submissions s
    where s.competition_id = p_competition_id and s.user_id = v_uid
  ) then
    raise exception 'already_submitted';
  end if;

  select count(*) into v_question_count
  from public.questions q
  where q.competition_id = p_competition_id;

  if v_question_count > 0 then
    if jsonb_typeof(p_payload -> 'answers') is distinct from 'object' then
      raise exception 'invalid';
    end if;

    if not v_comp.requires_manual_judging then
      select coalesce(sum(q.points), 0) into v_score
      from public.questions q
      join public.answers a on a.question_id = q.id and a.is_correct = true
      where q.competition_id = p_competition_id
        and (p_payload -> 'answers') ->> (q.id::text) = a.id::text;
      v_status := 'scored';
    end if;
  else
    -- مسابقة بلا أسئلة: نص يُصحَّح يدوياً فقط
    if v_comp.requires_manual_judging is not true then
      raise exception 'invalid';
    end if;
    if coalesce(length(trim(p_payload ->> 'text')), 0) not between 1 and 5000 then
      raise exception 'invalid';
    end if;
  end if;

  insert into public.submissions (competition_id, user_id, payload, score, status)
  values (p_competition_id, v_uid, p_payload, v_score, v_status)
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.submit_competition(uuid, jsonb) from public;
grant execute on function public.submit_competition(uuid, jsonb) to authenticated;

-- 12) نتيجة العضو: الدرجة والترتيب لا يظهران إلا بعد نشر النتائج
create or replace function public.get_my_competition_result(p_competition_id uuid)
returns table (
  best_score numeric,
  result_rank int,
  is_published boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select
    case when r.published then (
      select max(s.score) from public.submissions s
      where s.competition_id = p_competition_id and s.user_id = auth.uid()
    ) end,
    r.rank,
    coalesce(r.published, false)
  from (select 1) as x
  left join public.results r
    on r.competition_id = p_competition_id
   and r.user_id = auth.uid()
   and r.published = true;
$$;

revoke all on function public.get_my_competition_result(uuid) from public;
grant execute on function public.get_my_competition_result(uuid) to authenticated;

-- 13) لوحة التصحيح للمشرفين: تعرض الدرجات والأسماء
create or replace function public.competition_scoreboard(p_competition_id uuid)
returns table (
  sub_id uuid,
  member_id uuid,
  member_name text,
  sub_score numeric,
  sub_status text,
  sub_created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.has_any_role(array['admin', 'competitions_manager']) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  return query
    select s.id, s.user_id, p.full_name, s.score, s.status, s.created_at
    from public.submissions s
    join public.profiles p on p.id = s.user_id
    where s.competition_id = p_competition_id
    order by s.score desc nulls last, s.created_at asc;
end;
$$;

revoke all on function public.competition_scoreboard(uuid) from public;
grant execute on function public.competition_scoreboard(uuid) to authenticated;

-- 14) تصحيح يدوي لتقديم بعينه
create or replace function public.judge_submission(p_submission_id uuid, p_score numeric)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.has_any_role(array['admin', 'competitions_manager']) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  if p_score is null or p_score < 0 or p_score > 1000 then
    raise exception 'invalid';
  end if;

  update public.submissions
  set score = p_score, status = 'judged'
  where id = p_submission_id;

  if not found then
    raise exception 'not_found';
  end if;
end;
$$;

revoke all on function public.judge_submission(uuid, numeric) from public;
grant execute on function public.judge_submission(uuid, numeric) to authenticated;

-- 15) نشر النتائج: يحسب أفضل درجة لكل عضو ثم يرتّب، ويغيّر حالة المسابقة إلى published
create or replace function public.publish_competition_results(p_competition_id uuid)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count int;
begin
  if not public.has_any_role(array['admin', 'competitions_manager']) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  delete from public.results where competition_id = p_competition_id;

  insert into public.results (competition_id, user_id, rank, published)
  select p_competition_id, ranked.user_id, ranked.place, true
  from (
    select b.user_id, rank() over (order by b.best desc) as place
    from (
      select s.user_id, max(s.score) as best
      from public.submissions s
      where s.competition_id = p_competition_id
        and s.score is not null
      group by s.user_id
    ) b
  ) ranked;

  get diagnostics v_count = row_count;

  update public.competitions
  set status = 'published'
  where id = p_competition_id;

  return v_count;
end;
$$;

revoke all on function public.publish_competition_results(uuid) from public;
grant execute on function public.publish_competition_results(uuid) to authenticated;

-- ملاحظات:
-- - لا يوجد ترتيب للأسئلة (لا عمود order)، لذا تظهر حسب المعرّف. أضف عموداً للترتيب إن لزم.
-- - الدرجات المصححة آلياً تُحفظ في submissions.score، لكنها لا تُقرأ مباشرة من العميل،
--   ويعرضها الكود عبر get_my_competition_result بعد النشر فقط.
-- - لا يوجد حد زمني للمسابقة غير حالة status. أضف حقلي بداية ونهاية إن أردت إغلاقاً تلقائياً.
-- - الدرجة اليدوية لا يتحقق منها سقف الأسئلة، والحد 1000 هنا مؤقت.
