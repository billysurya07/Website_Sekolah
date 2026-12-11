-- Run in Supabase SQL Editor to fix permission denied on app_users and content tables.
-- RLS policies still decide which rows each role can access.

grant usage on schema public to anon, authenticated;

grant select on public.school_profile, public.pages, public.categories, public.news,
  public.announcements, public.events, public.gallery_albums, public.gallery_photos,
  public.facilities, public.programs, public.staff, public.settings
to anon, authenticated;

grant select, insert, update, delete on public.app_users, public.school_profile,
  public.pages, public.categories, public.news, public.announcements, public.events,
  public.gallery_albums, public.gallery_photos, public.facilities, public.programs,
  public.staff, public.settings
to authenticated;

grant usage, select on all sequences in schema public to authenticated;
