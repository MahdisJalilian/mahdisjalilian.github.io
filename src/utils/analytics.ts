import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { isTrackingAllowed } from './consent';
import type {
  AnalyticsEventType,
  CustomEventRule,
  HealthLogKind,
  TrafficChannel,
  VitalRating,
} from '../types/analytics';

const VISITOR_KEY = 'mj_anon_vid';
const VISITOR_SEEN_KEY = 'mj_anon_seen';
const FIRST_TOUCH_KEY = 'mj_first_touch';
const SESSION_KEY = 'mj_anon_sid';
const SESSION_TS_KEY = 'mj_anon_sts';
const SESSION_LANDING_KEY = 'mj_anon_landing';
const SESSION_CHANNEL_KEY = 'mj_anon_channel';
const SESSION_TTL_MS = 30 * 60 * 1000;
const DEDUPE_MS = 1800;
const BOT_RE =
  /bot|crawler|spider|crawling|headlesschrome|lighthouse|pagespeed|pingdom|gtmetrix|uptime/i;

let consentRequiredSetting = false;
let listenersBound = false;
let vitalsBound = false;
let imgObserver: IntersectionObserver | null = null;
let sectionObserver: IntersectionObserver | null = null;
let customRules: CustomEventRule[] = [];
let errorCountThisSession = 0;
let activePath = '/';
let pageEnterTs = 0;
let maxScrollPct = 0;
let scrollReportedForPath = '';

const recentEventKeys = new Map<string, number>();
const observedImagesSession = new Set<string>();
const observedSectionsSession = new Set<string>();

export function setAnalyticsConsentRequired(required: boolean): void {
  consentRequiredSetting = required;
}

function makeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
  return `${prefix}_${rand}`.slice(0, 48);
}

function getVisitorMeta(): { id: string; isReturning: boolean } {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    const prevSeen = localStorage.getItem(VISITOR_SEEN_KEY);
    const now = Date.now();
    if (!id || id.length < 6) {
      id = makeId('v');
      localStorage.setItem(VISITOR_KEY, id);
      localStorage.setItem(VISITOR_SEEN_KEY, String(now));
      return { id, isReturning: false };
    }
    const isReturning = Boolean(prevSeen && now - Number(prevSeen) > SESSION_TTL_MS);
    return { id, isReturning };
  } catch {
    return { id: makeId('v'), isReturning: false };
  }
}

function getSessionId(currentPath: string): { id: string; landing: string; isNew: boolean } {
  try {
    const now = Date.now();
    const sid = sessionStorage.getItem(SESSION_KEY);
    const lastTs = Number(sessionStorage.getItem(SESSION_TS_KEY) || '0');
    const landing = sessionStorage.getItem(SESSION_LANDING_KEY) || currentPath;
    if (sid && sid.length >= 6 && now - lastTs < SESSION_TTL_MS) {
      sessionStorage.setItem(SESSION_TS_KEY, String(now));
      return { id: sid, landing, isNew: false };
    }
    const next = makeId('s');
    sessionStorage.setItem(SESSION_KEY, next);
    sessionStorage.setItem(SESSION_TS_KEY, String(now));
    sessionStorage.setItem(SESSION_LANDING_KEY, currentPath);
    observedImagesSession.clear();
    observedSectionsSession.clear();
    return { id: next, landing: currentPath, isNew: true };
  } catch {
    return { id: makeId('s'), landing: currentPath, isNew: true };
  }
}

function detectDevice(): 'mobile' | 'tablet' | 'desktop' {
  const w = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  if (/ipad|tablet/i.test(ua) || (w >= 768 && w < 1024)) return 'tablet';
  if (/mobi|android|iphone|ipod/i.test(ua) || w < 768) return 'mobile';
  return 'desktop';
}

function detectBrowser(): string {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  if (/edg\//i.test(ua)) return 'Edge';
  if (/opr\//i.test(ua) || /opera/i.test(ua)) return 'Opera';
  if (/chrome\//i.test(ua) && !/edg\//i.test(ua)) return 'Chrome';
  if (/safari\//i.test(ua) && !/chrome\//i.test(ua)) return 'Safari';
  if (/firefox\//i.test(ua)) return 'Firefox';
  return 'Other';
}

function detectOs(): string {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  if (/windows/i.test(ua)) return 'Windows';
  if (/iphone|ipad|ipod/i.test(ua)) return 'iOS';
  if (/android/i.test(ua)) return 'Android';
  if (/mac os x|macintosh/i.test(ua)) return 'macOS';
  if (/linux/i.test(ua)) return 'Linux';
  return 'Other';
}

function getTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    return '';
  }
}

function getUrlParams(): {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  gclid: string;
} {
  try {
    const q = new URLSearchParams(window.location.search);
    const hashQIdx = window.location.hash.indexOf('?');
    const hq = hashQIdx >= 0 ? new URLSearchParams(window.location.hash.slice(hashQIdx + 1)) : null;
    const pick = (k: string, max: number) => (q.get(k) || hq?.get(k) || '').trim().slice(0, max);
    return {
      utm_source: pick('utm_source', 80),
      utm_medium: pick('utm_medium', 80),
      utm_campaign: pick('utm_campaign', 120),
      utm_content: pick('utm_content', 120),
      utm_term: pick('utm_term', 120),
      gclid: pick('gclid', 60),
    };
  } catch {
    return { utm_source: '', utm_medium: '', utm_campaign: '', utm_content: '', utm_term: '', gclid: '' };
  }
}

function getReferrerInfo(): { host: string; url: string } {
  try {
    if (!document.referrer) return { host: '', url: '' };
    const u = new URL(document.referrer);
    if (u.hostname === window.location.hostname) return { host: '', url: '' };
    return {
      host: u.hostname.replace(/^www\./i, '').slice(0, 120),
      url: `${u.origin}${u.pathname}`.slice(0, 300),
    };
  } catch {
    return { host: '', url: '' };
  }
}

function classifyChannel(
  refHost: string,
  utm: { utm_source: string; utm_medium: string; gclid: string }
): TrafficChannel {
  const src = utm.utm_source.toLowerCase();
  const med = utm.utm_medium.toLowerCase();
  const ref = refHost.toLowerCase();

  if (utm.gclid || (src.includes('google') && /cpc|ppc|paid|ads/.test(med))) return 'google_ads';
  if (/email|newsletter|mail/.test(med) || /mail\./.test(ref)) return 'email';
  if (src.includes('instagram') || ref.includes('instagram.com') || ref.includes('l.instagram.com')) return 'instagram';
  if (src.includes('facebook') || ref.includes('facebook.com') || ref.includes('fb.com')) return 'facebook';
  if (src.includes('pinterest') || ref.includes('pinterest.')) return 'pinterest';
  if (src.includes('linkedin') || ref.includes('linkedin.com') || ref.includes('lnkd.in')) return 'linkedin';
  if (/telegram|t\.me|whatsapp|twitter|x\.com|youtube|aparat|tiktok/.test(`${src} ${ref}`)) return 'other_social';
  if (ref.includes('google.') || src === 'google') return 'google_organic';
  if (/bing\.|duckduckgo\.|yahoo\.|yandex\.|baidu\./.test(ref)) return 'other_search';
  if (ref) return 'referral';
  if (src) return 'unknown';
  return 'direct';
}

function getAttribution(currentPath: string, isNewSession: boolean): {
  channel: TrafficChannel;
  firstTouch: string;
  refHost: string;
  refUrl: string;
  utm: ReturnType<typeof getUrlParams>;
} {
  const ref = getReferrerInfo();
  const utm = getUrlParams();
  let channel = classifyChannel(ref.host, utm);
  try {
    const savedSessionCh = sessionStorage.getItem(SESSION_CHANNEL_KEY) as TrafficChannel | null;
    if (!isNewSession && savedSessionCh && channel === 'direct') {
      channel = savedSessionCh;
    } else if (channel !== 'direct' || !savedSessionCh) {
      sessionStorage.setItem(SESSION_CHANNEL_KEY, channel);
    }
    let firstTouch = localStorage.getItem(FIRST_TOUCH_KEY) || '';
    if (!firstTouch) {
      firstTouch = utm.utm_source || ref.host || channel;
      localStorage.setItem(FIRST_TOUCH_KEY, firstTouch.slice(0, 80));
    }
    return { channel, firstTouch, refHost: ref.host, refUrl: ref.url, utm };
  } catch {
    return { channel, firstTouch: channel, refHost: ref.host, refUrl: ref.url, utm };
  }
}

function normalizePath(rawPath: string): string {
  const clean = (rawPath || '/').split('?')[0].split('#')[0] || '/';
  return (clean.startsWith('/') ? clean : `/${clean}`).slice(0, 240);
}

function isTrackableEnvironment(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  if (!isSupabaseConfigured || !supabase) return false;
  if (BOT_RE.test(navigator.userAgent || '')) return false;
  const hash = window.location.hash || '';
  if (/\/admin\/?$/i.test(window.location.pathname) || hash.startsWith('#/admin')) {
    return false;
  }
  return isTrackingAllowed(consentRequiredSetting);
}

function isDuplicate(key: string): boolean {
  const now = Date.now();
  const prev = recentEventKeys.get(key) || 0;
  if (now - prev < DEDUPE_MS) return true;
  recentEventKeys.set(key, now);
  if (recentEventKeys.size > 150) {
    const cutoff = now - DEDUPE_MS * 2;
    for (const [k, t] of recentEventKeys) {
      if (t < cutoff) recentEventKeys.delete(k);
    }
  }
  return false;
}

function getMediaOrigin(src: string): string {
  if (!src) return 'unknown';
  try {
    const u = new URL(src, window.location.origin);
    if (u.hostname === window.location.hostname) return 'same-origin';
    if (u.hostname.includes('supabase.co')) return 'supabase-storage';
    return u.hostname.slice(0, 120);
  } catch {
    return 'local';
  }
}

function getMediaKey(src: string): string {
  try {
    const u = new URL(src, window.location.origin);
    return u.pathname.replace(/^\/+/, '').slice(0, 160) || 'image';
  } catch {
    return src.slice(0, 160);
  }
}

export function trackEvent(
  eventType: AnalyticsEventType,
  target = '',
  opts?: {
    path?: string;
    durationMs?: number;
    scrollPct?: number;
    sectionId?: string;
    elementId?: string;
    mediaId?: string;
    mediaOrigin?: string;
    meta?: Record<string, string | number | boolean>;
  }
): void {
  if (!isTrackableEnvironment() || !supabase) return;
  const path = normalizePath(opts?.path || activePath);
  const safeTarget = String(target || '').trim().slice(0, 240);

  if (!['page_leave', 'scroll_depth', 'image_nav'].includes(eventType)) {
    const dk = `${eventType}|${path}|${opts?.elementId || ''}|${opts?.mediaId || ''}|${safeTarget}`;
    if (isDuplicate(dk)) return;
  }

  const vis = getVisitorMeta();
  const ses = getSessionId(path);
  const attr = getAttribution(path, ses.isNew);

  const payload = {
    session_id: ses.id,
    visitor_id: vis.id,
    is_returning: vis.isReturning,
    event_type: eventType,
    path,
    target: safeTarget,
    referrer_host: eventType === 'page_view' ? attr.refHost : '',
    referrer_url: eventType === 'page_view' ? attr.refUrl : '',
    landing_page: ses.landing,
    first_touch_source: attr.firstTouch,
    channel: attr.channel,
    utm_source: eventType === 'page_view' ? attr.utm.utm_source : '',
    utm_medium: eventType === 'page_view' ? attr.utm.utm_medium : '',
    utm_campaign: eventType === 'page_view' ? attr.utm.utm_campaign : '',
    utm_content: eventType === 'page_view' ? attr.utm.utm_content : '',
    utm_term: eventType === 'page_view' ? attr.utm.utm_term : '',
    section_id: (opts?.sectionId || '').slice(0, 80),
    element_id: (opts?.elementId || '').slice(0, 120),
    media_id: (opts?.mediaId || '').slice(0, 160),
    media_origin: (opts?.mediaOrigin || '').slice(0, 120),
    device_type: detectDevice(),
    browser: detectBrowser(),
    os: detectOs(),
    screen_res: `${window.screen?.width || 0}x${window.screen?.height || 0}`.slice(0, 24),
    tz: getTimezone().slice(0, 64),
    duration_ms:
      typeof opts?.durationMs === 'number'
        ? Math.min(1800000, Math.max(0, Math.round(opts.durationMs)))
        : null,
    scroll_pct:
      typeof opts?.scrollPct === 'number'
        ? Math.min(100, Math.max(0, Math.round(opts.scrollPct)))
        : null,
    meta: opts?.meta ?? {},
  };

  void supabase
    .from('site_analytics_events')
    .insert(payload)
    .then(({ error }) => {
      if (error && import.meta.env.DEV) console.warn('[analytics] insert error:', error.message);
    });
}

function logHealth(entry: {
  kind: HealthLogKind;
  metricName?: string;
  metricValue?: number;
  rating?: VitalRating | '';
  message?: string;
  source?: string;
}): void {
  if (!isTrackableEnvironment() || !supabase) return;
  if (entry.kind !== 'web_vital') {
    if (errorCountThisSession >= 10) return;
    errorCountThisSession += 1;
  }
  void supabase
    .from('site_health_logs')
    .insert({
      kind: entry.kind,
      path: normalizePath(activePath),
      metric_name: (entry.metricName || '').slice(0, 32),
      metric_value:
        typeof entry.metricValue === 'number' && Number.isFinite(entry.metricValue)
          ? Math.min(600000, Math.max(0, entry.metricValue))
          : null,
      rating: entry.rating || '',
      message: (entry.message || '').slice(0, 500),
      source: (entry.source || '').slice(0, 300),
      device_type: detectDevice(),
      browser: detectBrowser(),
    })
    .then(() => undefined);
}

function rateVital(name: string, value: number): VitalRating {
  switch (name) {
    case 'LCP':
      return value <= 2500 ? 'good' : value <= 4000 ? 'needs-improvement' : 'poor';
    case 'INP':
      return value <= 200 ? 'good' : value <= 500 ? 'needs-improvement' : 'poor';
    case 'CLS':
      return value <= 0.1 ? 'good' : value <= 0.25 ? 'needs-improvement' : 'poor';
    case 'FCP':
      return value <= 1800 ? 'good' : value <= 3000 ? 'needs-improvement' : 'poor';
    case 'TTFB':
      return value <= 800 ? 'good' : value <= 1800 ? 'needs-improvement' : 'poor';
    default:
      return 'good';
  }
}

function flushEngagement(): void {
  if (!pageEnterTs || !isTrackableEnvironment()) return;
  const elapsed = Date.now() - pageEnterTs;
  if (elapsed >= 800) {
    trackEvent('page_leave', '', { path: activePath, durationMs: elapsed });
  }
  if (maxScrollPct >= 25 && scrollReportedForPath !== activePath) {
    scrollReportedForPath = activePath;
    trackEvent('scroll_depth', '', { path: activePath, scrollPct: maxScrollPct });
  }
  pageEnterTs = 0;
}

/** Observe meaningful rendered images & sections on the active page */
export function scanPageObservers(): void {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;
  if (!isTrackableEnvironment()) return;

  if (!imgObserver) {
    imgObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || entry.intersectionRatio < 0.45) continue;
          const img = entry.target as HTMLImageElement;
          const src = img.currentSrc || img.src;
          if (!src || src.startsWith('data:')) continue;
          const mediaId = getMediaKey(src);
          const sesKey = `${activePath}|${mediaId}`;
          if (observedImagesSession.has(sesKey)) {
            imgObserver?.unobserve(img);
            continue;
          }
          observedImagesSession.add(sesKey);
          const sec = img.closest('section[id], [data-analytics-section]');
          trackEvent('image_impression', img.alt || mediaId, {
            mediaId,
            mediaOrigin: getMediaOrigin(src),
            sectionId: sec?.getAttribute('data-analytics-section') || sec?.id || '',
          });
          imgObserver?.unobserve(img);
        }
      },
      { threshold: [0.45] }
    );
  }

  if (!sectionObserver) {
    sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          const secId = el.getAttribute('data-analytics-section') || el.id || '';
          if (!secId) continue;
          const sesKey = `${activePath}|${secId}`;
          if (observedSectionsSession.has(sesKey)) {
            sectionObserver?.unobserve(el);
            continue;
          }
          observedSectionsSession.add(sesKey);
          trackEvent('section_view', secId, { sectionId: secId });
          sectionObserver?.unobserve(el);
        }
      },
      { threshold: [0.3] }
    );
  }

  window.setTimeout(() => {
    document.querySelectorAll('main img').forEach((node) => {
      const img = node as HTMLImageElement;
      const rect = img.getBoundingClientRect();
      if (rect.width >= 120 && rect.height >= 90) imgObserver?.observe(img);
    });
    document.querySelectorAll('main section[id], main [data-analytics-section]').forEach((el) => {
      sectionObserver?.observe(el);
    });
  }, 500);
}

async function loadCustomEventRules(): Promise<void> {
  if (!supabase) return;
  try {
    const { data } = await supabase
      .from('analytics_custom_events')
      .select('*')
      .eq('enabled', true);
    if (Array.isArray(data)) customRules = data as CustomEventRule[];
  } catch {
    // ignore if offline
  }
}

export function trackRouteChange(rawPath: string): void {
  const nextPath = normalizePath(rawPath);
  if (nextPath.startsWith('/admin')) return;

  if (pageEnterTs && activePath !== nextPath) {
    flushEngagement();
  }
  activePath = nextPath;
  pageEnterTs = Date.now();
  maxScrollPct = 0;
  scrollReportedForPath = '';

  trackEvent('page_view', '', { path: nextPath });
  const projMatch = nextPath.match(/^\/projects\/([^/]+)$/);
  if (projMatch) trackEvent('project_view', decodeURIComponent(projMatch[1]), { path: nextPath });
  const blogMatch = nextPath.match(/^\/blog\/([^/]+)$/);
  if (blogMatch) trackEvent('blog_view', decodeURIComponent(blogMatch[1]), { path: nextPath });

  scanPageObservers();
}

function bindWebVitals(): void {
  if (vitalsBound || typeof window === 'undefined' || typeof PerformanceObserver === 'undefined') return;
  vitalsBound = true;
  const reported = new Set<string>();
  const reportOnce = (name: string, val: number) => {
    if (reported.has(name) || !Number.isFinite(val) || val < 0) return;
    reported.add(name);
    logHealth({
      kind: 'web_vital',
      metricName: name,
      metricValue: Number(val.toFixed(name === 'CLS' ? 3 : 1)),
      rating: rateVital(name, val),
    });
  };

  try {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (nav && nav.responseStart > 0) reportOnce('TTFB', nav.responseStart);
  } catch {
    // ignore
  }
  try {
    const fcpObs = new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (e.name === 'first-contentful-paint') {
          reportOnce('FCP', e.startTime);
          fcpObs.disconnect();
        }
      }
    });
    fcpObs.observe({ type: 'paint', buffered: true });
  } catch {
    // ignore
  }
  let latestLcp = 0;
  try {
    const lcpObs = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      if (entries.length) latestLcp = entries[entries.length - 1].startTime;
    });
    lcpObs.observe({ type: 'largest-contentful-paint', buffered: true });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && latestLcp > 0) {
        reportOnce('LCP', latestLcp);
        lcpObs.disconnect();
      }
    });
  } catch {
    // ignore
  }
  let clsVal = 0;
  try {
    const clsObs = new PerformanceObserver((list) => {
      for (const e of list.getEntries() as (PerformanceEntry & { hadRecentInput?: boolean; value?: number })[]) {
        if (!e.hadRecentInput && e.value) clsVal += e.value;
      }
    });
    clsObs.observe({ type: 'layout-shift', buffered: true });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        reportOnce('CLS', clsVal);
        clsObs.disconnect();
      }
    });
  } catch {
    // ignore
  }
  let worstInp = 0;
  try {
    const inpObs = new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (e.duration > worstInp) worstInp = e.duration;
      }
    });
    inpObs.observe({ type: 'event', buffered: true });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && worstInp > 0) {
        reportOnce('INP', worstInp);
        inpObs.disconnect();
      }
    });
  } catch {
    // ignore
  }
}

export function initAnalyticsListeners(): void {
  if (listenersBound || typeof window === 'undefined') return;
  listenersBound = true;
  void loadCustomEventRules();

  let scrollTick = false;
  window.addEventListener(
    'scroll',
    () => {
      if (scrollTick) return;
      scrollTick = true;
      window.requestAnimationFrame(() => {
        scrollTick = false;
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        if (docH > 0) {
          const pct = Math.min(100, Math.round((window.scrollY / docH) * 100));
          if (pct > maxScrollPct) maxScrollPct = pct;
        }
      });
    },
    { passive: true }
  );

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushEngagement();
    else if (document.visibilityState === 'visible' && !pageEnterTs) pageEnterTs = Date.now();
  });

  // Track address copy events
  document.addEventListener('copy', () => {
    if (!isTrackableEnvironment()) return;
    const sel = String(window.getSelection?.() || '').trim();
    if (sel && /کرمانشاه|بیابانی|مصطفی امامی|آتریم/.test(sel)) {
      trackEvent('address_copy', 'کپی آدرس استودیو', { elementId: 'address_copy' });
    }
  });

  // Global delegated click tracker (CTAs, nav, images, custom rules)
  document.addEventListener(
    'click',
    (e) => {
      if (!isTrackableEnvironment()) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Custom event rules (safe CSS selector match only)
      for (const rule of customRules) {
        if (!rule.enabled || rule.event_kind !== 'click') continue;
        if (rule.page_pattern !== '*' && !activePath.includes(rule.page_pattern)) continue;
        try {
          if (target.closest(rule.selector)) {
            trackEvent('custom_event', rule.name, { elementId: rule.id });
          }
        } catch {
          // ignore invalid CSS selector safely
        }
      }

      const secEl = target.closest('section[id], [data-analytics-section]');
      const sectionId = secEl?.getAttribute('data-analytics-section') || secEl?.id || '';

      // Direct image clicks inside main content
      const img = target.closest('main img') as HTMLImageElement | null;
      if (img && (img.currentSrc || img.src)) {
        const src = img.currentSrc || img.src;
        trackEvent('image_click', img.alt || 'image', {
          mediaId: getMediaKey(src),
          mediaOrigin: getMediaOrigin(src),
          sectionId,
        });
      }

      const anchor = target.closest('a[href]') as HTMLAnchorElement | null;
      if (anchor) {
        const href = anchor.getAttribute('href') || '';
        const label = (anchor.textContent || anchor.getAttribute('aria-label') || href).trim().slice(0, 80);
        const elementId =
          anchor.getAttribute('data-analytics-id') ||
          (anchor.closest('header')
            ? `header:${label}`
            : anchor.closest('footer')
            ? `footer:${label}`
            : `link:${label}`);

        if (/wa\.me|whatsapp\.com/i.test(href)) {
          trackEvent('whatsapp_click', label, { elementId: 'cta:whatsapp', sectionId });
        } else if (/maps\.app\.goo\.gl|google\.[^/]+\/maps/i.test(href)) {
          trackEvent('map_click', label, { elementId: 'cta:google_maps', sectionId });
        } else if (/^tel:/i.test(href)) {
          trackEvent('phone_click', href.replace(/^tel:/i, '').slice(0, 40), { elementId: 'cta:phone', sectionId });
        } else if (/^mailto:/i.test(href)) {
          trackEvent('email_click', href.replace(/^mailto:/i, '').slice(0, 80), { elementId: 'cta:email', sectionId });
        } else if (href.includes('/projects/') || href.includes('#/projects/')) {
          trackEvent('project_card_click', label, { elementId: `project_card:${href.slice(0, 60)}`, sectionId });
        } else if (/^https?:\/\//i.test(href)) {
          try {
            const u = new URL(href);
            if (u.hostname !== window.location.hostname) {
              trackEvent('external_click', u.hostname, { elementId: `ext:${u.hostname}`, sectionId });
            }
          } catch {
            // ignore
          }
        } else if (anchor.closest('header') || anchor.closest('footer')) {
          trackEvent('nav_click', label, { elementId, sectionId });
        }
        return;
      }

      const btn = target.closest('button') as HTMLButtonElement | null;
      if (btn) {
        const label = (btn.textContent || btn.getAttribute('aria-label') || '').trim().slice(0, 80);
        if (label) {
          trackEvent('button_click', label, {
            elementId: btn.getAttribute('data-analytics-id') || `btn:${label}`,
            sectionId,
          });
        }
      }
    },
    { capture: true, passive: true }
  );

  // Runtime JS error & broken image/resource monitor
  window.addEventListener(
    'error',
    (event) => {
      if (!isTrackableEnvironment()) return;
      const el = event.target as HTMLElement | null;
      if (el && el !== (window as unknown) && (el.tagName === 'IMG' || el.tagName === 'SCRIPT' || el.tagName === 'LINK')) {
        const src = (el as HTMLImageElement).src || (el as HTMLLinkElement).href || '';
        logHealth({ kind: 'resource_error', message: `خطا در بارگذاری ${el.tagName.toLowerCase()}`, source: src });
        return;
      }
      if (event.message) {
        logHealth({ kind: 'js_error', message: event.message, source: `${event.filename || ''}:${event.lineno || 0}` });
      }
    },
    true
  );

  window.addEventListener('unhandledrejection', (event) => {
    if (!isTrackableEnvironment()) return;
    const msg = event.reason instanceof Error ? event.reason.message : String(event.reason || 'Unhandled rejection');
    logHealth({ kind: 'promise_rejection', message: msg });
  });

  bindWebVitals();
}

/** Optional GA4 / Microsoft Clarity / PostHog loader (strictly validated & consent-gated) */
export function loadOptionalExternalAnalytics(ga4Id?: string, clarityId?: string, posthogKey?: string, posthogHost?: string): void {
  if (!isTrackableEnvironment()) return;

  const cleanGa = (ga4Id || '').trim().toUpperCase();
  if (/^G-[A-Z0-9]{4,16}$/.test(cleanGa) && !document.getElementById('mj-ga4-script')) {
    const s = document.createElement('script');
    s.id = 'mj-ga4-script';
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${cleanGa}`;
    document.head.appendChild(s);
    const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
    w.dataLayer = w.dataLayer || [];
    w.gtag = (...args: unknown[]) => w.dataLayer?.push(args);
    w.gtag('js', new Date());
    w.gtag('config', cleanGa, { anonymize_ip: true });
  }

  const cleanClarity = (clarityId || '').trim();
  if (/^[a-z0-9]{6,20}$/i.test(cleanClarity) && !document.getElementById('mj-clarity-script')) {
    const w = window as unknown as { clarity?: ((...args: unknown[]) => void) & { q?: unknown[] } };
    w.clarity = w.clarity || function (...args: unknown[]) { (w.clarity!.q = w.clarity!.q || []).push(args); };
    const s = document.createElement('script');
    s.id = 'mj-clarity-script';
    s.async = true;
    s.src = `https://www.clarity.ms/tag/${encodeURIComponent(cleanClarity)}`;
    document.head.appendChild(s);
  }

  const cleanPhKey = (posthogKey || '').trim();
  const cleanPhHost = (posthogHost || 'https://eu.i.posthog.com').trim();
  if (/^phc_[A-Za-z0-9_-]{12,}$/.test(cleanPhKey) && /^https:\/\//.test(cleanPhHost) && !document.getElementById('mj-ph-note')) {
    const meta = document.createElement('meta');
    meta.id = 'mj-ph-note';
    meta.setAttribute('data-posthog-configured', 'true');
    document.head.appendChild(meta);
  }
}
