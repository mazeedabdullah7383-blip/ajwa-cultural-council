-- المرحلة الرابعة: سياسات الفعاليات والتسجيل
-- شغّل هذا الملف في SQL Editor بعد الملفات السابقة كلها.
-- يعتمد على الدالة public.has_any_role التي أُنشئت في phase3_media.sql.

-- 1) الفعاليات: القراءة العامة موجودة (public_read_events)، نضيف الكتابة لمسؤول الفعاليات والمدير العام
drop policy if exists "event_managers_write_events" on public.events;
create policy "event_managers_write_events" on public.events
  for all
  to authenticated
  using (public.has_any_role(array['admin', 'events_manager']))
  with check (public.has_any_role(array['admin', 'events_manager']));

-- 2) التسجيل: نستبدل سياسة الإدراج القديمة لأنها كانت تسمح بإدراج أي حالة (مثل approved)
drop policy if exists "own_registrations_insert" on public.event_registrations;
create policy "own_registrations_insert" on public.event_registrations
  for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and status = 'pending'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.is_active = true
    )
    and exists (
      select 1 from public.events e
      where e.id = event_id
        and e.registration_open = true
        and e.starts_at is not null
        and e.starts_at > now()
    )
  );

-- 3) الإلغاء: يسمح للعضو بحذف تسجيله النشط قبل بدء الفعالية فقط
drop policy if exists "own_registrations_delete" on public.event_registrations;
create policy "own_registrations_delete" on public.event_registrations
  for delete
  to authenticated
  using (
    user_id = auth.uid()
    and status in ('pending', 'approved')
    and exists (
      select 1 from public.events e
      where e.id = event_id
        and e.starts_at is not null
        and e.starts_at > now()
    )
  );

-- 4) إدارة التسجيلات (اعتماد أو رفض): لمسؤول الفعاليات والمدير العام
drop policy if exists "event_managers_manage_registrations" on public.event_registrations;
create policy "event_managers_manage_registrations" on public.event_registrations
  for all
  to authenticated
  using (public.has_any_role(array['admin', 'events_manager']))
  with check (public.has_any_role(array['admin', 'events_manager']));

-- 5) فهرس يسرّع قائمة "فعالياتي" والتحقق من التكرار
create index if not exists event_registrations_user_idx
  on public.event_registrations (user_id, created_at desc);

-- ملاحظات:
-- - القيد unique(event_id, user_id) موجود في supabase_schema.sql ويمنع التكرار على مستوى قاعدة البيانات.
-- - لا يوجد حقل is_published في الفعاليات، لذلك كل فعالية تظهر للزوار. أضف عموداً لاحقاً إن أردت مسودات.
-- - الفعالية بلا موعد (starts_at = null) لا يمكن التسجيل فيها حتى يُحدَّد موعدها.
