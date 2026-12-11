-- Jalankan file ini di Supabase SQL Editor untuk akun admin yang sudah ada.

insert into public.app_users (id, role, display_name)
values (
  '2048b785-40a9-4b8a-93c3-9f77bb94ffcc',
  'administrator',
  'Administrator'
)
on conflict (id) do update
set role = excluded.role,
    display_name = excluded.display_name,
    updated_at = now();

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.app_users (id, role, display_name)
  values (
    new.id,
    'contributor',
    coalesce(new.raw_user_meta_data->>'display_name', new.email)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();
