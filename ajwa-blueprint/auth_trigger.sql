-- إنشاء ملف شخصي تلقائي عند التسجيل في Supabase Auth
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, role_id, is_active)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'member',
    true
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- سياسات إدارة إضافية للفعاليات والمواهب والتطوع
drop policy if exists "admin_events_all" on public.events;
create policy "admin_events_all" on public.events
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_talents_manage" on public.talents;
create policy "admin_talents_manage" on public.talents
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_volunteers_manage" on public.volunteer_applications;
create policy "admin_volunteers_manage" on public.volunteer_applications
  for update using (public.is_admin()) with check (public.is_admin());
