-- =====================================================================
-- Mahdis Jalilian Studio — Enterprise Website Intelligence Schema v2
-- 100% additive & non-destructive (preserves all existing CMS & analytics rows)
-- Project: portfolio (euyqxqfiygoafbirleea)
-- Privacy-first: NO IP addresses, NO fingerprinting, NO PII.
-- =====================================================================

-- 1. Extend site_analytics_events with full attribution, journey, image & CTA fields
alter table public.site_analytics_events
  add column if not exists utm_medium text not null default '' check (char_length(utm_medium) <= 80),
  add column if not exists utm_campaign text not null default '' check (char_length(utm_campaign) <= 120),
  add column if not exists utm_content text not null default '' check (char_length(utm_content) <= 120),
  add column if not exists utm_term text not null default '' check (char_length(utm_term) <= 120),
  add column if not exists channel text not null default 'direct' check (char_length(channel) <= 40),
  add column if not exists referrer_url text not null default '' check (char_length(referrer_url) <= 300),
  add column if not exists landing_page text not null default '' check (char_length(landing_page) <= 240),
  add column if not exists first_touch_source text not null default '' check (char_length(first_touch_source) <= 80),
  add column if not exists section_id text not null default '' check (char_length(section_id) <= 80),
  add column if not exists element_id text not null default '' check (char_length(element_id) <= 120),
  add column if not exists media_id text not null default '' check (char_length(media_id) <= 160),
  add column if not exists media_origin text not null default '' check (char_length(media_origin) <= 120),
  add column if not exists is_returning boolean not null default false,
  add column if not exists tz text not null default '' check (char_length(tz) <= 64);

-- Additional indexes for fast intelligence queries
create index if not exists idx_site_analytics_channel_created
  on public.site_analytics_events (channel, created_at desc);
create index if not exists idx_site_analytics_media_created
  on public.site_analytics_events (media_id, created_at desc)
  where media_id <> '';
create index if not exists idx_site_analytics_element_created
  on public.site_analytics_events (element_id, created_at desc)
  where element_id <> '';

-- 2. Admin-configurable Custom Event Rules (safe selector matching, zero arbitrary JS)
create table if not exists public.analytics_custom_events (
  id text primary key,
  name text not null check (char_length(name) between 1 and 80),
  description text not null default '' check (char_length(description) <= 240),
  category text not null default 'interaction' check (char_length(category) <= 40),
  page_pattern text not null default '*' check (char_length(page_pattern) <= 120),
  selector text not null check (char_length(selector) between 1 and 160),
  event_kind text not null default 'click' check (event_kind in ('click', 'view')),
  is_conversion boolean not null default false,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.analytics_custom_events enable row level security;
grant select on table public.analytics_custom_events to anon, authenticated;
grant insert, update, delete on table public.analytics_custom_events to authenticated;

do $$ begin
  create policy "analytics_custom_events_public_read" on public.analytics_custom_events
    for select to anon, authenticated
    using (enabled = true or public.cms_is_staff());
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "analytics_custom_events_staff_write" on public.analytics_custom_events
    for all to authenticated
    using (public.cms_is_editor_or_admin())
    with check (public.cms_is_editor_or_admin());
exception when duplicate_object then null; end $$;

-- 3. Add optional analytics_config JSONB to cms_settings (consent, retention, goals, integrations)
alter table public.cms_settings
  add column if not exists analytics_config jsonb not null default '{}'::jsonb;

-- 4. SECURITY INVOKER Intelligence Report RPC (custom date range + comparison + channel/device filters)
create or replace function public.cms_intelligence_report(
  p_start timestamptz,
  p_end timestamptz,
  p_prev_start timestamptz default null,
  p_prev_end timestamptz default null,
  p_channel text default null,
  p_device text default null
)
returns jsonb
language plpgsql
stable
security invoker
set search_path = public
as $$
declare
  v_start timestamptz := least(p_start, p_end);
  v_end timestamptz := greatest(p_start, p_end);
  v_span interval := greatest(interval '1 hour', v_end - v_start);
  v_prev_start timestamptz := coalesce(p_prev_start, v_start - v_span);
  v_prev_end timestamptz := coalesce(p_prev_end, v_start);
  v_ch text := nullif(trim(coalesce(p_channel, '')), '');
  v_dev text := nullif(trim(coalesce(p_device, '')), '');
  v_hourly boolean := (v_end - v_start) <= interval '2 days';
  v_live_since timestamptz := now() - interval '15 minutes';
  v_result jsonb;
begin
  if not public.cms_is_staff() then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  with cur as (
    select * from public.site_analytics_events
    where created_at >= v_start and created_at <= v_end
      and (v_ch is null or channel = v_ch)
      and (v_dev is null or device_type = v_dev)
  ),
  prev as (
    select * from public.site_analytics_events
    where created_at >= v_prev_start and created_at < v_prev_end
      and (v_ch is null or channel = v_ch)
      and (v_dev is null or device_type = v_dev)
  ),
  vitals as (
    select * from public.site_health_logs
    where kind = 'web_vital' and created_at >= v_start and created_at <= v_end
      and (v_dev is null or device_type = v_dev)
  ),
  errs as (
    select * from public.site_health_logs
    where kind <> 'web_vital' and created_at >= v_start and created_at <= v_end
      and (v_dev is null or device_type = v_dev)
  ),
  session_stats as (
    select
      session_id,
      visitor_id,
      bool_or(is_returning) as is_returning,
      min(channel) filter (where event_type = 'page_view') as ch,
      min(device_type) as dev,
      min(path) filter (where event_type = 'page_view') as landing,
      count(*) filter (where event_type = 'page_view') as pv,
      coalesce(sum(duration_ms) filter (where event_type = 'page_leave'), 0) as total_ms,
      coalesce(max(scroll_pct) filter (where event_type = 'scroll_depth'), 0) as max_scroll,
      bool_or(event_type in ('whatsapp_click', 'map_click', 'phone_click', 'email_click', 'address_copy')) as converted
    from cur
    group by session_id, visitor_id
  ),
  prev_session_stats as (
    select
      session_id,
      visitor_id,
      bool_or(is_returning) as is_returning,
      count(*) filter (where event_type = 'page_view') as pv,
      coalesce(sum(duration_ms) filter (where event_type = 'page_leave'), 0) as total_ms,
      bool_or(event_type in ('whatsapp_click', 'map_click', 'phone_click', 'email_click', 'address_copy')) as converted
    from prev
    group by session_id, visitor_id
  ),
  pv_ordered as (
    select
      session_id,
      path,
      created_at,
      lead(path) over (partition by session_id order by created_at, id) as next_path,
      lead(created_at) over (partition by session_id order by created_at, id) as next_at,
      row_number() over (partition by session_id order by created_at, id) as rn,
      row_number() over (partition by session_id order by created_at desc, id desc) as rn_desc
    from cur
    where event_type = 'page_view'
  ),
  daily_series as (
    select
      gs::date as day,
      count(*) filter (where e.event_type = 'page_view') as pageviews,
      count(distinct e.visitor_id) filter (where e.event_type = 'page_view') as users,
      count(distinct e.session_id) filter (where e.event_type = 'page_view') as sessions,
      count(*) filter (where e.event_type in ('whatsapp_click', 'map_click', 'phone_click', 'email_click', 'address_copy')) as conversions
    from generate_series(date_trunc('day', v_start)::date, date_trunc('day', v_end)::date, interval '1 day') gs
    left join cur e on e.created_at::date = gs::date
    group by gs::date
    order by gs::date
  ),
  hourly_series as (
    select
      to_char(gs, 'MM/DD HH24:00') as label,
      count(*) filter (where e.event_type = 'page_view') as pageviews,
      count(distinct e.visitor_id) filter (where e.event_type = 'page_view') as users,
      count(distinct e.session_id) filter (where e.event_type = 'page_view') as sessions,
      count(*) filter (where e.event_type in ('whatsapp_click', 'map_click', 'phone_click', 'email_click', 'address_copy')) as conversions
    from generate_series(date_trunc('hour', v_start), date_trunc('hour', v_end), interval '1 hour') gs
    left join cur e on date_trunc('hour', e.created_at) = gs
    group by gs
    order by gs
  )
  select jsonb_build_object(
    'startAt', v_start,
    'endAt', v_end,
    'prevStartAt', v_prev_start,
    'prevEndAt', v_prev_end,
    'generatedAt', now(),
    'liveUsers15m', coalesce((
      select count(distinct visitor_id) from public.site_analytics_events where created_at >= v_live_since
    ), 0),
    'summary', jsonb_build_object(
      'users', coalesce((select count(distinct visitor_id) from session_stats where pv > 0), 0),
      'prevUsers', coalesce((select count(distinct visitor_id) from prev_session_stats where pv > 0), 0),
      'newUsers', coalesce((select count(distinct visitor_id) from session_stats where pv > 0 and not is_returning), 0),
      'prevNewUsers', coalesce((select count(distinct visitor_id) from prev_session_stats where pv > 0 and not is_returning), 0),
      'returningUsers', coalesce((select count(distinct visitor_id) from session_stats where pv > 0 and is_returning), 0),
      'prevReturningUsers', coalesce((select count(distinct visitor_id) from prev_session_stats where pv > 0 and is_returning), 0),
      'sessions', coalesce((select count(*) from session_stats where pv > 0), 0),
      'prevSessions', coalesce((select count(*) from prev_session_stats where pv > 0), 0),
      'engagedSessions', coalesce((select count(*) from session_stats where pv > 1 or total_ms >= 10000 or max_scroll >= 50 or converted), 0),
      'prevEngagedSessions', coalesce((select count(*) from prev_session_stats where pv > 1 or total_ms >= 10000 or converted), 0),
      'pageviews', coalesce((select count(*) from cur where event_type = 'page_view'), 0),
      'prevPageviews', coalesce((select count(*) from prev where event_type = 'page_view'), 0),
      'avgEngagementSec', coalesce((select round(avg(total_ms) / 1000.0) from session_stats where total_ms > 500), 0),
      'prevAvgEngagementSec', coalesce((select round(avg(total_ms) / 1000.0) from prev_session_stats where total_ms > 500), 0),
      'bounceRate', coalesce((
        select round(100.0 * count(*) filter (where pv = 1 and total_ms < 10000 and max_scroll < 50 and not converted) / nullif(count(*), 0), 1)
        from session_stats where pv > 0
      ), 0),
      'prevBounceRate', coalesce((
        select round(100.0 * count(*) filter (where pv = 1 and total_ms < 10000 and not converted) / nullif(count(*), 0), 1)
        from prev_session_stats where pv > 0
      ), 0),
      'conversions', coalesce((select count(*) from cur where event_type in ('whatsapp_click', 'map_click', 'phone_click', 'email_click', 'address_copy')), 0),
      'prevConversions', coalesce((select count(*) from prev where event_type in ('whatsapp_click', 'map_click', 'phone_click', 'email_click', 'address_copy')), 0),
      'conversionSessions', coalesce((select count(*) from session_stats where converted), 0),
      'prevConversionSessions', coalesce((select count(*) from prev_session_stats where converted), 0),
      'whatsappClicks', coalesce((select count(*) from cur where event_type = 'whatsapp_click'), 0),
      'phoneClicks', coalesce((select count(*) from cur where event_type = 'phone_click'), 0),
      'emailClicks', coalesce((select count(*) from cur where event_type = 'email_click'), 0),
      'mapClicks', coalesce((select count(*) from cur where event_type = 'map_click'), 0),
      'addressCopies', coalesce((select count(*) from cur where event_type = 'address_copy'), 0),
      'outboundClicks', coalesce((select count(*) from cur where event_type = 'external_click'), 0),
      'lightboxOpens', coalesce((select count(*) from cur where event_type = 'lightbox_open'), 0),
      'projectViews', coalesce((select count(*) from cur where event_type = 'project_view'), 0),
      'blogViews', coalesce((select count(*) from cur where event_type = 'blog_view'), 0),
      'avgScrollPct', coalesce((select round(avg(scroll_pct)) from cur where event_type = 'scroll_depth' and scroll_pct is not null), 0),
      'errorCount', coalesce((select count(*) from errs), 0),
      'totalEvents', coalesce((select count(*) from cur), 0)
    ),
    'trend', case
      when v_hourly then coalesce((
        select jsonb_agg(jsonb_build_object('label', label, 'pageviews', pageviews, 'users', users, 'sessions', sessions, 'conversions', conversions))
        from hourly_series
      ), '[]'::jsonb)
      else coalesce((
        select jsonb_agg(jsonb_build_object('label', to_char(day, 'MM/DD'), 'pageviews', pageviews, 'users', users, 'sessions', sessions, 'conversions', conversions))
        from daily_series
      ), '[]'::jsonb)
    end,
    'channels', coalesce((
      select jsonb_agg(t) from (
        select
          coalesce(nullif(ch, ''), 'direct') as channel,
          count(*) as sessions,
          count(distinct visitor_id) as users,
          count(*) filter (where not is_returning) as new_users,
          count(*) filter (where is_returning) as returning_users,
          coalesce(sum(pv), 0) as pageviews,
          coalesce(round(avg(nullif(total_ms, 0)) / 1000.0), 0) as avg_sec,
          count(*) filter (where converted) as conversions
        from session_stats where pv > 0
        group by 1 order by sessions desc limit 14
      ) t
    ), '[]'::jsonb),
    'referrers', coalesce((
      select jsonb_agg(t) from (
        select
          case when referrer_host = '' then 'direct' else referrer_host end as domain,
          count(distinct visitor_id) as users,
          count(distinct session_id) as sessions,
          count(*) as views
        from cur where event_type = 'page_view'
        group by 1 order by sessions desc limit 15
      ) t
    ), '[]'::jsonb),
    'campaigns', coalesce((
      select jsonb_agg(t) from (
        select
          utm_source as source,
          utm_medium as medium,
          utm_campaign as campaign,
          utm_content as content,
          utm_term as term,
          count(distinct visitor_id) as users,
          count(distinct session_id) as sessions,
          count(*) as views
        from cur
        where event_type = 'page_view' and (utm_source <> '' or utm_campaign <> '')
        group by utm_source, utm_medium, utm_campaign, utm_content, utm_term
        order by sessions desc limit 15
      ) t
    ), '[]'::jsonb),
    'landingPages', coalesce((
      select jsonb_agg(t) from (
        select
          coalesce(nullif(landing, ''), '/') as path,
          count(*) as entrances,
          count(*) filter (where pv = 1 and total_ms < 10000 and max_scroll < 50 and not converted) as bounces,
          coalesce(round(avg(nullif(total_ms, 0)) / 1000.0), 0) as avg_sec,
          count(*) filter (where converted) as conversions
        from session_stats where pv > 0
        group by 1 order by entrances desc limit 12
      ) t
    ), '[]'::jsonb),
    'transitions', coalesce((
      select jsonb_agg(t) from (
        select
          path as from_path,
          coalesce(next_path, '__EXIT__') as to_path,
          count(*) as count,
          count(distinct session_id) as sessions,
          coalesce(round(avg(extract(epoch from (next_at - created_at))) filter (where next_at is not null and next_at - created_at < interval '30 minutes')), 0) as avg_step_sec
        from pv_ordered
        group by 1, 2
        order by count desc
        limit 40
      ) t
    ), '[]'::jsonb),
    'exitPages', coalesce((
      select jsonb_agg(t) from (
        select path, count(*) as exits
        from pv_ordered where rn_desc = 1
        group by path order by exits desc limit 12
      ) t
    ), '[]'::jsonb),
    'pages', coalesce((
      select jsonb_agg(t) from (
        select
          e.path,
          count(*) filter (where e.event_type = 'page_view') as views,
          count(distinct e.visitor_id) filter (where e.event_type = 'page_view') as users,
          count(distinct e.session_id) filter (where e.event_type = 'page_view') as sessions,
          coalesce(round(avg(e.duration_ms) filter (where e.event_type = 'page_leave' and e.duration_ms > 500) / 1000.0), 0) as avg_sec,
          coalesce(round(avg(e.scroll_pct) filter (where e.event_type = 'scroll_depth' and e.scroll_pct is not null)), 0) as avg_scroll,
          count(*) filter (where e.event_type in ('whatsapp_click', 'map_click', 'phone_click', 'email_click', 'address_copy')) as conversions,
          coalesce((select count(*) from pv_ordered po where po.path = e.path and po.rn = 1), 0) as entrances,
          coalesce((select count(*) from pv_ordered po where po.path = e.path and po.rn_desc = 1), 0) as exits
        from cur e
        where e.event_type in ('page_view', 'page_leave', 'scroll_depth', 'whatsapp_click', 'map_click', 'phone_click', 'email_click', 'address_copy')
        group by e.path
        having count(*) filter (where e.event_type = 'page_view') > 0
        order by views desc limit 25
      ) t
    ), '[]'::jsonb),
    'sections', coalesce((
      select jsonb_agg(t) from (
        select
          section_id,
          path,
          count(*) filter (where event_type = 'section_view') as impressions,
          count(distinct session_id) filter (where event_type = 'section_view') as sessions,
          count(*) filter (where event_type in ('button_click', 'whatsapp_click', 'map_click', 'phone_click', 'email_click')) as cta_clicks
        from cur where section_id <> ''
        group by section_id, path
        order by impressions desc limit 25
      ) t
    ), '[]'::jsonb),
    'images', coalesce((
      select jsonb_agg(t) from (
        select
          coalesce(nullif(media_id, ''), nullif(target, ''), 'unknown') as media_key,
          max(target) as title,
          max(path) as path,
          max(media_origin) as origin,
          count(*) filter (where event_type = 'image_impression') as impressions,
          count(distinct session_id) filter (where event_type = 'image_impression') as unique_sessions,
          count(*) filter (where event_type = 'image_click') as clicks,
          count(*) filter (where event_type = 'lightbox_open') as lightbox_opens,
          count(*) filter (where event_type = 'image_zoom') as zooms,
          count(*) filter (where event_type = 'image_nav') as nav_views
        from cur
        where event_type in ('image_impression', 'image_click', 'lightbox_open', 'image_zoom', 'image_nav')
        group by 1
        order by (count(*) filter (where event_type = 'lightbox_open') * 4 + count(*) filter (where event_type = 'image_click') * 2 + count(*) filter (where event_type = 'image_impression')) desc
        limit 30
      ) t
    ), '[]'::jsonb),
    'buttons', coalesce((
      select jsonb_agg(t) from (
        select
          coalesce(nullif(element_id, ''), event_type) as element_id,
          max(nullif(target, '')) as label,
          max(path) as path,
          max(section_id) as section_id,
          max(event_type) as event_type,
          count(*) as clicks,
          count(distinct session_id) as unique_sessions,
          count(*) filter (where device_type = 'mobile') as mobile_clicks,
          count(*) filter (where device_type = 'desktop') as desktop_clicks
        from cur
        where event_type in ('button_click', 'whatsapp_click', 'map_click', 'phone_click', 'email_click', 'address_copy', 'external_click', 'nav_click', 'project_card_click')
        group by 1
        order by clicks desc
        limit 30
      ) t
    ), '[]'::jsonb),
    'maps', jsonb_build_object(
      'mapClicks', coalesce((select count(*) from cur where event_type = 'map_click'), 0),
      'mapSessions', coalesce((select count(distinct session_id) from cur where event_type = 'map_click'), 0),
      'addressCopies', coalesce((select count(*) from cur where event_type = 'address_copy'), 0),
      'byPage', coalesce((
        select jsonb_agg(t) from (
          select path, count(*) as count from cur where event_type in ('map_click', 'address_copy') group by path order by count desc limit 10
        ) t
      ), '[]'::jsonb),
      'byChannel', coalesce((
        select jsonb_agg(t) from (
          select channel as name, count(*) as count from cur where event_type in ('map_click', 'address_copy') group by channel order by count desc limit 10
        ) t
      ), '[]'::jsonb),
      'byDevice', coalesce((
        select jsonb_agg(t) from (
          select device_type as name, count(*) as count from cur where event_type in ('map_click', 'address_copy') group by device_type order by count desc
        ) t
      ), '[]'::jsonb)
    ),
    'projects', coalesce((
      select jsonb_agg(t) from (
        select
          target as slug,
          count(*) filter (where event_type = 'project_view') as views,
          count(distinct visitor_id) filter (where event_type = 'project_view') as users,
          coalesce((
            select count(*) from cur c2
            where c2.event_type = 'lightbox_open' and c2.path = '/projects/' || cur.target
          ), 0) as gallery_opens,
          coalesce((
            select round(avg(c2.duration_ms) / 1000.0) from cur c2
            where c2.event_type = 'page_leave' and c2.duration_ms > 500 and c2.path = '/projects/' || cur.target
          ), 0) as avg_sec,
          coalesce((
            select count(distinct c2.session_id) from cur c2
            join session_stats ss on ss.session_id = c2.session_id and ss.converted
            where c2.event_type = 'project_view' and c2.target = cur.target
          ), 0) as assisted_conversions
        from cur where event_type = 'project_view' and target <> ''
        group by target order by views desc limit 20
      ) t
    ), '[]'::jsonb),
    'blog', coalesce((
      select jsonb_agg(t) from (
        select
          target as slug,
          count(*) filter (where event_type = 'blog_view') as views,
          count(distinct visitor_id) filter (where event_type = 'blog_view') as users,
          coalesce((
            select round(avg(c2.duration_ms) / 1000.0) from cur c2
            where c2.event_type = 'page_leave' and c2.duration_ms > 500 and c2.path = '/blog/' || cur.target
          ), 0) as avg_sec,
          coalesce((
            select round(avg(c2.scroll_pct)) from cur c2
            where c2.event_type = 'scroll_depth' and c2.path = '/blog/' || cur.target
          ), 0) as avg_scroll,
          coalesce((
            select count(distinct c2.session_id) from cur c2
            join session_stats ss on ss.session_id = c2.session_id and ss.converted
            where c2.event_type = 'blog_view' and c2.target = cur.target
          ), 0) as assisted_conversions
        from cur where event_type = 'blog_view' and target <> ''
        group by target order by views desc limit 20
      ) t
    ), '[]'::jsonb),
    'funnel', jsonb_build_object(
      'visitSessions', coalesce((select count(*) from session_stats where pv > 0), 0),
      'portfolioSessions', coalesce((select count(distinct session_id) from cur where event_type = 'page_view' and path = '/projects'), 0),
      'projectSessions', coalesce((select count(distinct session_id) from cur where event_type = 'project_view'), 0),
      'gallerySessions', coalesce((select count(distinct session_id) from cur where event_type in ('lightbox_open', 'image_zoom')), 0),
      'contactPageSessions', coalesce((select count(distinct session_id) from cur where event_type = 'page_view' and path in ('/about-contact', '/contact', '/about')), 0),
      'conversionSessions', coalesce((select count(*) from session_stats where converted), 0)
    ),
    'devices', coalesce((
      select jsonb_agg(t) from (
        select
          device_type as name,
          count(distinct session_id) as sessions,
          count(*) filter (where event_type in ('whatsapp_click', 'map_click', 'phone_click', 'email_click', 'address_copy')) as conversions
        from cur where event_type in ('page_view', 'whatsapp_click', 'map_click', 'phone_click', 'email_click', 'address_copy')
        group by device_type order by sessions desc
      ) t
    ), '[]'::jsonb),
    'browsers', coalesce((
      select jsonb_agg(t) from (
        select browser as name, count(distinct session_id) as count
        from cur where event_type = 'page_view' group by browser order by count desc limit 8
      ) t
    ), '[]'::jsonb),
    'operatingSystems', coalesce((
      select jsonb_agg(t) from (
        select os as name, count(distinct session_id) as count
        from cur where event_type = 'page_view' group by os order by count desc limit 8
      ) t
    ), '[]'::jsonb),
    'screens', coalesce((
      select jsonb_agg(t) from (
        select coalesce(nullif(screen_res, ''), 'unknown') as name, count(distinct session_id) as count
        from cur where event_type = 'page_view' group by 1 order by count desc limit 8
      ) t
    ), '[]'::jsonb),
    'timezones', coalesce((
      select jsonb_agg(t) from (
        select coalesce(nullif(tz, ''), 'unknown') as name, count(distinct session_id) as count
        from cur where event_type = 'page_view' group by 1 order by count desc limit 10
      ) t
    ), '[]'::jsonb),
    'queries', coalesce((
      select jsonb_agg(t) from (
        select target as query, count(*) as count
        from cur where event_type = 'search' and target <> '' group by target order by count desc limit 12
      ) t
    ), '[]'::jsonb),
    'customEvents', coalesce((
      select jsonb_agg(t) from (
        select target as name, count(*) as count, count(distinct session_id) as sessions
        from cur where event_type = 'custom_event' and target <> '' group by target order by count desc limit 15
      ) t
    ), '[]'::jsonb),
    'webVitals', coalesce((
      select jsonb_agg(t) from (
        select
          metric_name as name,
          round((percentile_cont(0.75) within group (order by metric_value))::numeric, 2) as p75,
          count(*) as samples,
          count(*) filter (where rating = 'good') as good_count,
          count(*) filter (where rating = 'needs-improvement') as warn_count,
          count(*) filter (where rating = 'poor') as poor_count
        from vitals where metric_name in ('LCP', 'INP', 'CLS', 'FCP', 'TTFB')
        group by metric_name order by metric_name
      ) t
    ), '[]'::jsonb),
    'errors', coalesce((
      select jsonb_agg(t) from (
        select kind, path, message, source, count(*) as occurrences, max(created_at) as last_seen
        from errs group by kind, path, message, source order by last_seen desc limit 30
      ) t
    ), '[]'::jsonb),
    'recentEvents', coalesce((
      select jsonb_agg(t) from (
        select id, created_at, event_type, path, target, channel, device_type, browser, section_id, element_id, media_id
        from cur order by created_at desc limit 45
      ) t
    ), '[]'::jsonb)
  ) into v_result;

  return v_result;
end;
$$;

revoke execute on function public.cms_intelligence_report(timestamptz, timestamptz, timestamptz, timestamptz, text, text) from public, anon;
grant execute on function public.cms_intelligence_report(timestamptz, timestamptz, timestamptz, timestamptz, text, text) to authenticated;
