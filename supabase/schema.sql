-- =====================================================================
-- Mahdis Jalilian Interior Architecture Studio — Hardened Schema & RLS
-- Applied on project: portfolio (euyqxqfiygoafbirleea)
-- =====================================================================

-- 1. Live CMS Content Table (public read, admin-role JWT write only)
create table if not exists public.studio_content (
  id text primary key default 'main',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.studio_content enable row level security;

grant usage on schema public to anon, authenticated;
grant select on table public.studio_content to anon, authenticated;
grant insert, update, delete on table public.studio_content to authenticated;

create policy "Public can read studio content"
  on public.studio_content
  for select
  to anon, authenticated
  using (true);

create policy "Authenticated admin can insert studio content"
  on public.studio_content
  for insert
  to authenticated
  with check ((((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'));

create policy "Authenticated admin can update studio content"
  on public.studio_content
  for update
  to authenticated
  using ((((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'))
  with check ((((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'));

create policy "Authenticated admin can delete studio content"
  on public.studio_content
  for delete
  to authenticated
  using ((((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'));

-- 2. Client Project Inquiries Table (validated public submit, admin-role read/delete)
create table if not exists public.project_inquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text,
  project_type text not null,
  area_sqm numeric,
  city text,
  service_type text,
  design_style text,
  budget text,
  description text,
  attachment_names text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists idx_project_inquiries_created_at
  on public.project_inquiries (created_at desc);

alter table public.project_inquiries enable row level security;

grant insert on table public.project_inquiries to anon, authenticated;
grant select, delete on table public.project_inquiries to authenticated;

create policy "Public can submit inquiries"
  on public.project_inquiries
  for insert
  to anon, authenticated
  with check (
    char_length(trim(full_name)) between 2 and 120
    and char_length(trim(phone)) between 7 and 24
    and char_length(trim(project_type)) between 2 and 120
    and (email is null or char_length(email) <= 180)
    and (description is null or char_length(description) <= 3000)
    and (area_sqm is null or (area_sqm > 0 and area_sqm <= 100000))
    and (coalesce(array_length(attachment_names, 1), 0) <= 6)
  );

create policy "Authenticated admin can view inquiries"
  on public.project_inquiries
  for select
  to authenticated
  using ((((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'));

create policy "Authenticated admin can delete inquiries"
  on public.project_inquiries
  for delete
  to authenticated
  using ((((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'));

-- 3. Public Storage Bucket for Studio Renders (5 MB cap, safe image MIME types only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('studio-media', 'studio-media', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "Public can view studio media"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'studio-media');

create policy "Authenticated admin can insert studio media"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'studio-media'
    and (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  );

create policy "Authenticated admin can update studio media"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'studio-media'
    and (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  )
  with check (
    bucket_id = 'studio-media'
    and (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  );

create policy "Authenticated admin can delete studio media"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'studio-media'
    and (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  );
