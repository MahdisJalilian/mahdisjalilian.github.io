-- =====================================================================
-- Mahdis Jalilian Architecture Portfolio — Full CMS Database Schema
-- Additive & non-destructive migration (preserves studio_content & project_inquiries)
-- Project: portfolio (euyqxqfiygoafbirleea)
-- =====================================================================

-- Helper: resolve normalized CMS role from verified JWT app_metadata only
create or replace function public.cms_current_role()
returns text
language sql
stable
set search_path = public
as $$
  select case
    when (select auth.jwt()) -> 'app_metadata' ->> 'role' in ('admin', 'super_admin') then 'super_admin'
    when (select auth.jwt()) -> 'app_metadata' ->> 'role' = 'editor' then 'editor'
    when (select auth.jwt()) -> 'app_metadata' ->> 'role' = 'author' then 'author'
    else 'public'
  end;
$$;

create or replace function public.cms_is_staff()
returns boolean
language sql
stable
set search_path = public
as $$
  select public.cms_current_role() in ('super_admin', 'editor', 'author');
$$;

create or replace function public.cms_is_editor_or_admin()
returns boolean
language sql
stable
set search_path = public
as $$
  select public.cms_current_role() in ('super_admin', 'editor');
$$;

create or replace function public.cms_is_super_admin()
returns boolean
language sql
stable
set search_path = public
as $$
  select public.cms_current_role() = 'super_admin';
$$;

create or replace function public.cms_set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Global Website Settings
create table if not exists public.cms_settings (
  id text primary key default 'global',
  brand jsonb not null default '{}'::jsonb,
  header_nav jsonb not null default '[]'::jsonb,
  footer_nav jsonb not null default '[]'::jsonb,
  theme jsonb not null default '{}'::jsonb,
  seo_defaults jsonb not null default '{}'::jsonb,
  robots_txt text not null default E'User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /#/admin\n',
  updated_by text,
  updated_at timestamptz not null default now()
);

alter table public.cms_settings enable row level security;
grant select on table public.cms_settings to anon, authenticated;
grant insert, update, delete on table public.cms_settings to authenticated;

drop policy if exists "cms_settings_public_read" on public.cms_settings;
create policy "cms_settings_public_read" on public.cms_settings
  for select to anon, authenticated using (true);

drop policy if exists "cms_settings_admin_write" on public.cms_settings;
create policy "cms_settings_admin_write" on public.cms_settings
  for all to authenticated
  using (public.cms_is_super_admin())
  with check (public.cms_is_super_admin());

drop trigger if exists trg_cms_settings_updated on public.cms_settings;
create trigger trg_cms_settings_updated
  before update on public.cms_settings
  for each row execute function public.cms_set_updated_at();

-- 2. Section-Based Pages CMS
create table if not exists public.cms_pages (
  id text primary key,
  slug text not null unique,
  title text not null,
  description text not null default '',
  seo_title text not null default '',
  seo_description text not null default '',
  seo_canonical text not null default '',
  og_image text not null default '',
  no_index boolean not null default false,
  status text not null default 'published' check (status in ('draft', 'published')),
  sections jsonb not null default '[]'::jsonb,
  updated_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_cms_pages_status on public.cms_pages (status);

alter table public.cms_pages enable row level security;
grant select on table public.cms_pages to anon, authenticated;
grant insert, update, delete on table public.cms_pages to authenticated;

drop policy if exists "cms_pages_public_read" on public.cms_pages;
create policy "cms_pages_public_read" on public.cms_pages
  for select to anon, authenticated
  using (status = 'published' or public.cms_is_staff());

drop policy if exists "cms_pages_editor_write" on public.cms_pages;
create policy "cms_pages_editor_write" on public.cms_pages
  for all to authenticated
  using (public.cms_is_editor_or_admin())
  with check (public.cms_is_editor_or_admin());

drop trigger if exists trg_cms_pages_updated on public.cms_pages;
create trigger trg_cms_pages_updated
  before update on public.cms_pages
  for each row execute function public.cms_set_updated_at();

-- 3. Portfolio Projects CMS
create table if not exists public.cms_projects (
  id text primary key,
  slug text not null unique,
  title text not null,
  subtitle text not null default '',
  category text not null default '',
  domain text not null default '',
  style text not null default '',
  room_type text not null default '',
  location text not null default '',
  year_text text not null default '1405',
  area_text text not null default '',
  duration_text text not null default '',
  client_name text not null default '',
  short_description text not null default '',
  concept text not null default '',
  spatial_organization text not null default '',
  material_selection text not null default '',
  lighting_strategy text not null default '',
  furniture_selection text not null default '',
  color_psychology text not null default '',
  cover_image text not null default '',
  cover_alt text not null default '',
  thumbnail_image text not null default '',
  gallery_layout text not null default 'grid' check (gallery_layout in ('grid', 'masonry', 'editorial', 'two-column')),
  gallery jsonb not null default '[]'::jsonb,
  before_after jsonb not null default '[]'::jsonb,
  software text[] not null default '{}',
  stages text[] not null default '{}',
  palette jsonb not null default '[]'::jsonb,
  material_board jsonb not null default '[]'::jsonb,
  featured boolean not null default false,
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  sort_order integer not null default 0,
  seo_title text not null default '',
  seo_description text not null default '',
  updated_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_cms_projects_status_order on public.cms_projects (status, sort_order asc, updated_at desc);
create index if not exists idx_cms_projects_featured on public.cms_projects (featured) where status = 'published';

alter table public.cms_projects enable row level security;
grant select on table public.cms_projects to anon, authenticated;
grant insert, update, delete on table public.cms_projects to authenticated;

drop policy if exists "cms_projects_public_read" on public.cms_projects;
create policy "cms_projects_public_read" on public.cms_projects
  for select to anon, authenticated
  using (status = 'published' or public.cms_is_staff());

drop policy if exists "cms_projects_editor_write" on public.cms_projects;
create policy "cms_projects_editor_write" on public.cms_projects
  for all to authenticated
  using (public.cms_is_editor_or_admin())
  with check (public.cms_is_editor_or_admin());

drop trigger if exists trg_cms_projects_updated on public.cms_projects;
create trigger trg_cms_projects_updated
  before update on public.cms_projects
  for each row execute function public.cms_set_updated_at();

-- 4. Blog Categories
create table if not exists public.cms_blog_categories (
  id text primary key,
  name text not null,
  slug text not null unique,
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.cms_blog_categories enable row level security;
grant select on table public.cms_blog_categories to anon, authenticated;
grant insert, update, delete on table public.cms_blog_categories to authenticated;

drop policy if exists "cms_blog_categories_public_read" on public.cms_blog_categories;
create policy "cms_blog_categories_public_read" on public.cms_blog_categories
  for select to anon, authenticated using (true);

drop policy if exists "cms_blog_categories_editor_write" on public.cms_blog_categories;
create policy "cms_blog_categories_editor_write" on public.cms_blog_categories
  for all to authenticated
  using (public.cms_is_editor_or_admin())
  with check (public.cms_is_editor_or_admin());

-- 5. Blog Posts (with timezone-aware automatic scheduling!)
create table if not exists public.cms_blog_posts (
  id text primary key,
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content_html text not null default '',
  featured_image text not null default '',
  featured_alt text not null default '',
  author_name text not null default 'مهدیس جلیلیان',
  author_id uuid references auth.users(id) on delete set null,
  category_id text references public.cms_blog_categories(id) on delete set null,
  tags text[] not null default '{}',
  reading_time_minutes integer not null default 3,
  status text not null default 'draft' check (status in ('draft', 'published', 'scheduled', 'archived')),
  published_at timestamptz not null default now(),
  seo_title text not null default '',
  seo_description text not null default '',
  og_image text not null default '',
  canonical_url text not null default '',
  updated_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_cms_blog_posts_pub on public.cms_blog_posts (status, published_at desc);
create index if not exists idx_cms_blog_posts_cat on public.cms_blog_posts (category_id);
create index if not exists idx_cms_blog_posts_author on public.cms_blog_posts (author_id);

alter table public.cms_blog_posts enable row level security;
grant select on table public.cms_blog_posts to anon, authenticated;
grant insert, update, delete on table public.cms_blog_posts to authenticated;

drop policy if exists "cms_blog_posts_public_read" on public.cms_blog_posts;
create policy "cms_blog_posts_public_read" on public.cms_blog_posts
  for select to anon, authenticated
  using (
    status = 'published'
    or (status = 'scheduled' and published_at <= now())
    or public.cms_is_editor_or_admin()
    or (public.cms_current_role() = 'author' and author_id = (select auth.uid()))
  );

drop policy if exists "cms_blog_posts_insert" on public.cms_blog_posts;
create policy "cms_blog_posts_insert" on public.cms_blog_posts
  for insert to authenticated
  with check (
    public.cms_is_editor_or_admin()
    or (public.cms_current_role() = 'author' and author_id = (select auth.uid()) and status = 'draft')
  );

drop policy if exists "cms_blog_posts_update" on public.cms_blog_posts;
create policy "cms_blog_posts_update" on public.cms_blog_posts
  for update to authenticated
  using (
    public.cms_is_editor_or_admin()
    or (public.cms_current_role() = 'author' and author_id = (select auth.uid()))
  )
  with check (
    public.cms_is_editor_or_admin()
    or (public.cms_current_role() = 'author' and author_id = (select auth.uid()) and status in ('draft'))
  );

drop policy if exists "cms_blog_posts_delete" on public.cms_blog_posts;
create policy "cms_blog_posts_delete" on public.cms_blog_posts
  for delete to authenticated
  using (public.cms_is_editor_or_admin());

drop trigger if exists trg_cms_blog_posts_updated on public.cms_blog_posts;
create trigger trg_cms_blog_posts_updated
  before update on public.cms_blog_posts
  for each row execute function public.cms_set_updated_at();

-- 6. Centralized Media Library
create table if not exists public.cms_media (
  id text primary key,
  filename text not null,
  storage_path text not null default '',
  public_url text not null,
  mime_type text not null default 'image/webp',
  size_bytes integer not null default 0,
  width integer,
  height integer,
  alt_text text not null default '',
  caption text not null default '',
  folder text not null default 'general',
  uploaded_by text,
  created_at timestamptz not null default now()
);

create index if not exists idx_cms_media_folder_created on public.cms_media (folder, created_at desc);

alter table public.cms_media enable row level security;
grant select on table public.cms_media to anon, authenticated;
grant insert, update, delete on table public.cms_media to authenticated;

drop policy if exists "cms_media_public_read" on public.cms_media;
create policy "cms_media_public_read" on public.cms_media
  for select to anon, authenticated using (true);

drop policy if exists "cms_media_staff_insert" on public.cms_media;
create policy "cms_media_staff_insert" on public.cms_media
  for insert to authenticated
  with check (public.cms_is_staff());

drop policy if exists "cms_media_editor_update" on public.cms_media;
create policy "cms_media_editor_update" on public.cms_media
  for update to authenticated
  using (public.cms_is_editor_or_admin())
  with check (public.cms_is_editor_or_admin());

drop policy if exists "cms_media_editor_delete" on public.cms_media;
create policy "cms_media_editor_delete" on public.cms_media
  for delete to authenticated
  using (public.cms_is_editor_or_admin());

-- 7. Content Revision History
create table if not exists public.cms_revisions (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null check (entity_type in ('page', 'project', 'post', 'settings')),
  entity_id text not null,
  entity_title text not null default '',
  snapshot jsonb not null,
  summary text not null default '',
  changed_by text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_cms_revisions_entity on public.cms_revisions (entity_type, entity_id, created_at desc);

alter table public.cms_revisions enable row level security;
grant select, insert, delete on table public.cms_revisions to authenticated;

drop policy if exists "cms_revisions_staff_read" on public.cms_revisions;
create policy "cms_revisions_staff_read" on public.cms_revisions
  for select to authenticated using (public.cms_is_staff());

drop policy if exists "cms_revisions_staff_insert" on public.cms_revisions;
create policy "cms_revisions_staff_insert" on public.cms_revisions
  for insert to authenticated with check (public.cms_is_staff());

drop policy if exists "cms_revisions_admin_delete" on public.cms_revisions;
create policy "cms_revisions_admin_delete" on public.cms_revisions
  for delete to authenticated using (public.cms_is_super_admin());

-- 8. Activity / Audit Log
create table if not exists public.cms_activity_log (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  entity_type text not null,
  entity_id text not null default '',
  entity_title text not null default '',
  actor_email text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_cms_activity_created on public.cms_activity_log (created_at desc);

alter table public.cms_activity_log enable row level security;
grant select, insert on table public.cms_activity_log to authenticated;

drop policy if exists "cms_activity_staff_read" on public.cms_activity_log;
create policy "cms_activity_staff_read" on public.cms_activity_log
  for select to authenticated using (public.cms_is_staff());

drop policy if exists "cms_activity_staff_insert" on public.cms_activity_log;
create policy "cms_activity_staff_insert" on public.cms_activity_log
  for insert to authenticated with check (public.cms_is_staff());

-- 9. CMS Role Directory (display/reference synced with auth.jwt app_metadata.role)
create table if not exists public.cms_user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null default '',
  role text not null default 'author' check (role in ('super_admin', 'editor', 'author')),
  created_at timestamptz not null default now()
);

alter table public.cms_user_roles enable row level security;
grant select, insert, update, delete on table public.cms_user_roles to authenticated;

drop policy if exists "cms_user_roles_read" on public.cms_user_roles;
create policy "cms_user_roles_read" on public.cms_user_roles
  for select to authenticated
  using (public.cms_is_super_admin() or user_id = (select auth.uid()));

drop policy if exists "cms_user_roles_admin_write" on public.cms_user_roles;
create policy "cms_user_roles_admin_write" on public.cms_user_roles
  for all to authenticated
  using (public.cms_is_super_admin())
  with check (public.cms_is_super_admin());

-- Seed existing admin user into cms_user_roles if present
insert into public.cms_user_roles (user_id, email, display_name, role)
select id, email, 'مهدیس جلیلیان (مدیر ارشد)', 'super_admin'
from auth.users
where email = 'admin@mahdisjalilian.com'
on conflict (user_id) do nothing;
