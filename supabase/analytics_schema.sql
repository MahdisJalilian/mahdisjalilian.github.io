-- =====================================================================
-- Mahdis Jalilian Studio — First-Party Analytics & Monitoring Schema
-- Additive & non-destructive migration (preserves all existing tables)
-- Project: portfolio (euyqxqfiygoafbirleea)
-- Privacy-first: NO IP addresses, NO PII, anonymous random IDs only.
-- =====================================================================

-- 1. Analytics Events Table (pageviews, project views, conversions, engagement)
create table if not exists public.site_analytics_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  session_id text not null check (char_length(session_id) between 6 and 64),
  visitor_id text not null check (char_length(visitor_id) between 6 and 64),
  event_type text not null check (event_type in (
    'page_view',
    'page_leave',
    'project_view',
    'blog_view',
    'whatsapp_click',
    'map_click',
    'phone_click',
    'email_click',
    'lightbox_open',
    'scroll_depth',
    'search',
    'filter_change',
    'external_click'
  )),
  path text not null check (char_length(path) between 1 and 240),
  target text not null default '' check (char_length(target) <= 240),
  referrer_host text not null default '' check (char_length(referrer_host) <= 120),
  utm_source text not null default '' check (char_length(utm_source) <= 80),
  device_type text not null default 'desktop' check (device_type in ('mobile', 'tablet', 'desktop')),
  browser text not null default 'Other' check (char_length(browser) <= 40),
  os text not null default 'Other' check (char_length(os) <= 40),
  screen_res text not null default '' check (char_length(screen_res) <= 24),
  duration_ms integer check (duration_ms is null or (duration_ms >= 0 and duration_ms <= 1800000)),
  scroll_pct smallint check (scroll_pct is null or (scroll_pct >= 0 and scroll_pct <= 100)),
  meta jsonb not null default '{}'::jsonb
);

create index if not exists idx_site_analytics_created_type
  on public.site_analytics_events (created_at desc, event_type);
create index if not exists idx_site_analytics_path_created
  on public.site_analytics_events (path, created_at desc);
create index if not exists idx_site_analytics_session_created
  on public.site_analytics_events (session_id, created_at desc);
create index if not exists idx_site_analytics_target
  on public.site_analytics_events (event_type, target)
  where target <> '';

alter table public.site_analytics_events enable row level security;

-- Anon & authenticated may INSERT validated telemetry events only (NO SELECT for anon!)
grant insert on table public.site_analytics_events to anon, authenticated;
grant select, delete on table public.site_analytics_events to authenticated;

do $$ begin
  create policy "site_analytics_public_insert" on public.site_analytics_events
    for insert to anon, authenticated
    with check (char_length(path) >= 1 and char_length(session_id) >= 6);
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "site_analytics_staff_read" on public.site_analytics_events
    for select to authenticated
    using (public.cms_is_staff());
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "site_analytics_admin_delete" on public.site_analytics_events
    for delete to authenticated
    using (public.cms_is_super_admin());
exception when duplicate_object then null; end $$;

-- 2. Site Health & Performance Telemetry Table (Core Web Vitals + JS/Media Errors)
create table if not exists public.site_health_logs (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('web_vital', 'js_error', 'promise_rejection', 'resource_error')),
  path text not null check (char_length(path) between 1 and 240),
  metric_name text not null default '' check (char_length(metric_name) <= 32),
  metric_value double precision check (metric_value is null or (metric_value >= 0 and metric_value <= 600000)),
  rating text not null default '' check (rating in ('', 'good', 'needs-improvement', 'poor')),
  message text not null default '' check (char_length(message) <= 500),
  source text not null default '' check (char_length(source) <= 300),
  device_type text not null default 'desktop' check (device_type in ('mobile', 'tablet', 'desktop')),
  browser text not null default 'Other' check (char_length(browser) <= 40)
);

create index if not exists idx_site_health_created_kind
  on public.site_health_logs (created_at desc, kind);
create index if not exists idx_site_health_vitals
  on public.site_health_logs (metric_name, created_at desc)
  where kind = 'web_vital';

alter table public.site_health_logs enable row level security;

grant insert on table public.site_health_logs to anon, authenticated;
grant select, delete on table public.site_health_logs to authenticated;

do $$ begin
  create policy "site_health_public_insert" on public.site_health_logs
    for insert to anon, authenticated
    with check (char_length(path) >= 1);
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "site_health_staff_read" on public.site_health_logs
    for select to authenticated
    using (public.cms_is_staff());
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "site_health_admin_delete" on public.site_health_logs
    for delete to authenticated
    using (public.cms_is_super_admin());
exception when duplicate_object then null; end $$;

-- 3. SECURITY INVOKER Aggregation RPC (enforces RLS strictly, no row-limit truncation)
create or replace function public.cms_analytics_report(p_days integer default 30)
returns jsonb
language plpgsql
stable
security invoker
set search_path = public
as $$
declare
  v_days integer := greatest(1, least(coalesce(p_days, 30), 365));
  v_since timestamptz := now() - make_interval(days => v_days);
  v_prev_since timestamptz := now() - make_interval(days => v_days * 2);
  v_live_since timestamptz := now() - interval '15 minutes';
  v_result jsonb;
begin
  if not public.cms_is_staff() then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  with cur as (
    select * from public.site_analytics_events
    where created_at >= v_since
  ),
  prev as (
    select * from public.site_analytics_events
    where created_at >= v_prev_since and created_at < v_since
  ),
  vitals as (
    select * from public.site_health_logs
    where kind = 'web_vital' and created_at >= v_since
  ),
  errs as (
    select * from public.site_health_logs
    where kind <> 'web_vital' and created_at >= v_since
  ),
  daily_series as (
    select
      gs::date as day,
      count(*) filter (where e.event_type = 'page_view') as pageviews,
      count(distinct e.visitor_id) filter (where e.event_type = 'page_view') as visitors,
      count(*) filter (where e.event_type in ('whatsapp_click', 'map_click', 'phone_click', 'email_click')) as conversions
    from generate_series(
      (date_trunc('day', v_since))::date,
      (date_trunc('day', now()))::date,
      interval '1 day'
    ) gs
    left join cur e on e.created_at::date = gs::date
    group by gs::date
    order by gs::date
  ),
  hourly_series as (
    select
      to_char(gs, 'HH24:00') as label,
      count(*) filter (where e.event_type = 'page_view') as pageviews,
      count(distinct e.visitor_id) filter (where e.event_type = 'page_view') as visitors,
      count(*) filter (where e.event_type in ('whatsapp_click', 'map_click', 'phone_click', 'email_click')) as conversions
    from generate_series(
      date_trunc('hour', v_since),
      date_trunc('hour', now()),
      interval '1 hour'
    ) gs
    left join cur e on date_trunc('hour', e.created_at) = gs
    group by gs
    order by gs
  )
  select jsonb_build_object(
    'rangeDays', v_days,
    'generatedAt', now(),
    'liveVisitors15m', coalesce((
      select count(distinct visitor_id) from public.site_analytics_events
      where created_at >= v_live_since
    ), 0),
    'summary', jsonb_build_object(
      'pageviews', coalesce((select count(*) from cur where event_type = 'page_view'), 0),
      'prevPageviews', coalesce((select count(*) from prev where event_type = 'page_view'), 0),
      'visitors', coalesce((select count(distinct visitor_id) from cur where event_type = 'page_view'), 0),
      'prevVisitors', coalesce((select count(distinct visitor_id) from prev where event_type = 'page_view'), 0),
      'sessions', coalesce((select count(distinct session_id) from cur where event_type = 'page_view'), 0),
      'prevSessions', coalesce((select count(distinct session_id) from prev where event_type = 'page_view'), 0),
      'avgDurationSec', coalesce((select round(avg(duration_ms) / 1000.0) from cur where event_type = 'page_leave' and duration_ms > 500), 0),
      'avgScrollPct', coalesce((select round(avg(scroll_pct)) from cur where event_type = 'scroll_depth' and scroll_pct is not null), 0),
      'totalEvents', coalesce((select count(*) from cur), 0),
      'whatsappClicks', coalesce((select count(*) from cur where event_type = 'whatsapp_click'), 0),
      'mapClicks', coalesce((select count(*) from cur where event_type = 'map_click'), 0),
      'phoneClicks', coalesce((select count(*) from cur where event_type = 'phone_click'), 0),
      'emailClicks', coalesce((select count(*) from cur where event_type = 'email_click'), 0),
      'lightboxOpens', coalesce((select count(*) from cur where event_type = 'lightbox_open'), 0),
      'projectViews', coalesce((select count(*) from cur where event_type = 'project_view'), 0),
      'blogViews', coalesce((select count(*) from cur where event_type = 'blog_view'), 0),
      'conversions', coalesce((select count(*) from cur where event_type in ('whatsapp_click', 'map_click', 'phone_click', 'email_click')), 0),
      'prevConversions', coalesce((select count(*) from prev where event_type in ('whatsapp_click', 'map_click', 'phone_click', 'email_click')), 0),
      'errorCount', coalesce((select count(*) from errs), 0)
    ),
    'trend', case
      when v_days <= 1 then coalesce((
        select jsonb_agg(jsonb_build_object(
          'label', label,
          'pageviews', pageviews,
          'visitors', visitors,
          'conversions', conversions
        )) from hourly_series
      ), '[]'::jsonb)
      else coalesce((
        select jsonb_agg(jsonb_build_object(
          'label', to_char(day, 'MM/DD'),
          'pageviews', pageviews,
          'visitors', visitors,
          'conversions', conversions
        )) from daily_series
      ), '[]'::jsonb)
    end,
    'topPages', coalesce((
      select jsonb_agg(t) from (
        select path, count(*) as views, count(distinct visitor_id) as visitors
        from cur where event_type = 'page_view'
        group by path order by views desc limit 10
      ) t
    ), '[]'::jsonb),
    'topProjects', coalesce((
      select jsonb_agg(t) from (
        select target as slug, count(*) as views, count(distinct visitor_id) as visitors
        from cur where event_type = 'project_view' and target <> ''
        group by target order by views desc limit 10
      ) t
    ), '[]'::jsonb),
    'topPosts', coalesce((
      select jsonb_agg(t) from (
        select target as slug, count(*) as views, count(distinct visitor_id) as visitors
        from cur where event_type = 'blog_view' and target <> ''
        group by target order by views desc limit 10
      ) t
    ), '[]'::jsonb),
    'referrers', coalesce((
      select jsonb_agg(t) from (
        select
          case when referrer_host = '' then 'مستقیم (Direct)' else referrer_host end as name,
          count(*) as count
        from cur where event_type = 'page_view'
        group by 1 order by count desc limit 8
      ) t
    ), '[]'::jsonb),
    'utmSources', coalesce((
      select jsonb_agg(t) from (
        select utm_source as name, count(*) as count
        from cur where event_type = 'page_view' and utm_source <> ''
        group by utm_source order by count desc limit 8
      ) t
    ), '[]'::jsonb),
    'devices', coalesce((
      select jsonb_agg(t) from (
        select device_type as name, count(distinct session_id) as count
        from cur where event_type = 'page_view'
        group by device_type order by count desc
      ) t
    ), '[]'::jsonb),
    'browsers', coalesce((
      select jsonb_agg(t) from (
        select browser as name, count(distinct session_id) as count
        from cur where event_type = 'page_view'
        group by browser order by count desc limit 6
      ) t
    ), '[]'::jsonb),
    'operatingSystems', coalesce((
      select jsonb_agg(t) from (
        select os as name, count(distinct session_id) as count
        from cur where event_type = 'page_view'
        group by os order by count desc limit 6
      ) t
    ), '[]'::jsonb),
    'funnel', jsonb_build_object(
      'visitors', coalesce((select count(distinct session_id) from cur where event_type = 'page_view'), 0),
      'projectSessions', coalesce((select count(distinct session_id) from cur where event_type = 'project_view'), 0),
      'engagedSessions', coalesce((select count(distinct session_id) from cur where event_type = 'scroll_depth' and scroll_pct >= 75), 0),
      'lightboxSessions', coalesce((select count(distinct session_id) from cur where event_type = 'lightbox_open'), 0),
      'conversionSessions', coalesce((select count(distinct session_id) from cur where event_type in ('whatsapp_click', 'map_click', 'phone_click', 'email_click')), 0)
    ),
    'webVitals', coalesce((
      select jsonb_agg(t) from (
        select
          metric_name as name,
          round((percentile_cont(0.75) within group (order by metric_value))::numeric, 2) as p75,
          count(*) as samples,
          count(*) filter (where rating = 'good') as good_count,
          count(*) filter (where rating = 'needs-improvement') as warn_count,
          count(*) filter (where rating = 'poor') as poor_count
        from vitals
        where metric_name in ('LCP', 'INP', 'CLS', 'FCP', 'TTFB')
        group by metric_name
        order by metric_name
      ) t
    ), '[]'::jsonb),
    'recentErrors', coalesce((
      select jsonb_agg(t) from (
        select
          kind,
          path,
          message,
          source,
          count(*) as occurrences,
          max(created_at) as last_seen
        from errs
        group by kind, path, message, source
        order by last_seen desc
        limit 25
      ) t
    ), '[]'::jsonb),
    'recentEvents', coalesce((
      select jsonb_agg(t) from (
        select
          id,
          created_at,
          event_type,
          path,
          target,
          device_type,
          browser,
          referrer_host
        from cur
        order by created_at desc
        limit 30
      ) t
    ), '[]'::jsonb),
    'topQueries', coalesce((
      select jsonb_agg(t) from (
        select target as query, count(*) as count
        from cur where event_type = 'search' and target <> ''
        group by target order by count desc limit 8
      ) t
    ), '[]'::jsonb)
  ) into v_result;

  return v_result;
end;
$$;

revoke execute on function public.cms_analytics_report(integer) from public, anon;
grant execute on function public.cms_analytics_report(integer) to authenticated;

-- Note: Old-log cleanup is performed safely from the admin panel using
-- RLS-protected DELETE statements restricted to public.cms_is_super_admin().
