-- دالة عامة للتحقق من الشهادة برمزها، تعيد الحقول العامة فقط.
-- تتجاوز RLS بأمان لأنها تعيد أعمدة محددة ولا تكشف user_id أو أي بيانات أخرى.
-- شغّلها في SQL Editor بعد supabase_schema.sql و rls_extra.sql و auth_trigger.sql.

create or replace function public.verify_certificate(p_code text)
returns table (
  holder_name text,
  title text,
  issued_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select p.full_name, c.title, c.issued_at
  from public.certificates c
  join public.profiles p on p.id = c.user_id
  where c.verification_code = p_code
  limit 1;
$$;

revoke all on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon, authenticated;
