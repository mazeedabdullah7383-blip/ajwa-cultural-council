-- سياسات إضافية للمواهب والتطوع والاقتراحات وسجل العمليات
drop policy if exists "public_read_talents" on public.talents;
create policy "public_read_talents" on public.talents
  for select using (status = 'approved' or user_id = auth.uid() or public.is_admin());

drop policy if exists "own_talents_insert" on public.talents;
create policy "own_talents_insert" on public.talents
  for insert with check (user_id = auth.uid() and status = 'pending');

drop policy if exists "own_volunteer_select" on public.volunteer_applications;
create policy "own_volunteer_select" on public.volunteer_applications
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "own_volunteer_insert" on public.volunteer_applications;
create policy "own_volunteer_insert" on public.volunteer_applications
  for insert with check (user_id = auth.uid() and status = 'pending');

drop policy if exists "own_suggestions_select" on public.suggestions;
create policy "own_suggestions_select" on public.suggestions
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "own_suggestions_insert" on public.suggestions;
create policy "own_suggestions_insert" on public.suggestions
  for insert with check (user_id = auth.uid() or user_id is null);

drop policy if exists "admin_audit_select" on public.audit_logs;
create policy "admin_audit_select" on public.audit_logs
  for select using (public.is_admin());
