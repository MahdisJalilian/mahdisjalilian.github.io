import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { AnalyticsEventType, HealthLogKind, VitalRating } from '../types/analytics';

const VISITOR_KEY = 'mj_anon_vid';
const SESSION_KEY = 'mj_anon_sid';
const SESSION_TS_KEY = 'mj_anon_sts';
const SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutes
const DEDUPE_MS = 2000;

const BOT_RE = /bot|crawler|spider|crawling|headlesschrome|lighthouse|pagespeed|pingdom|gtmetrix|uptime/i;

let listenersBound = false;
let vitalsBound = false;
let errorCountThisSession = 0;
let activePath = '/';
let pageEnterTs = 0;
let maxScrollPct = 0;
let scrollReportedForPath = '';
const recentEventKeys = new Map<string, number>();

function makeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
  return `${prefix}_${rand}`.slice(0, 48);
}

function getVisitorId(): string {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id || id.length < 6) {
      id = makeId('v');
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return makeId('v');
  }
}

function getSessionId(): string {
  try {
    const now = Date.now();
    const sid = sessionStorage.getItem(SESSION_KEY);
    const lastTs = Number(sessionStorage.getItem(SESSION_TS_KEY) || '0');
    if (sid && sid.length >= 6 && now - lastTs < SESSION_TTL_MS) {
      sessionStorage.setItem(SESSION_TS_KEY, String(now));
      return sid;
    }
    const next = makeId('s');
    sessionStorage.setItem(SESSION_KEY, next);
    sessionStorage.setItem(SESSION_TS_KEY, String(now));
    return next;
  } catch {
    return makeId('s');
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

function getReferrerHost(): string {
  try {
    if (!document.referrer) return '';
    const refUrl = new URL(document.referrer);
    if (refUrl.hostname === window.location.hostname) return '';
    return refUrl.hostname.replace(/^www\./i, '').slice(0, 120);
  } catch {
    return '';
  }
}

function getUtmSource(): string {
  try {
    const search = new URLSearchParams(window.location.search);
    const hashQueryIdx = window.location.hash.indexOf('?');
    const hashSearch =
      hashQueryIdx >= 0 ? new URLSearchParams(window.location.hash.slice(hashQueryIdx + 1)) : null;
    return (
      search.get('utm_source') ||
      hashSearch?.get('utm_source') ||
      ''
    )
      .trim()
      .slice(0, 80);
  } catch {
    return '';
  }
}

function isTrackableEnvironment(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  if (!isSupabaseConfigured || !supabase) return false;
  if (BOT_RE.test(navigator.userAgent || '')) return false;
  // Never inflate public stats from /admin
  const hash = window.location.hash || '';
  if (/\/admin\/?$/i.test(window.location.pathname) || hash.startsWith('#/admin')) {
    return false;
  }
  return true;
}

function isDuplicate(key: string): boolean {
  const now = Date.now();
  const prev = recentEventKeys.get(key) || 0;
  if (now - prev < DEDUPE_MS) return true;
  recentEventKeys.set(key, now);
  if (recentEventKeys.size > 100) {
    const cutoff = now - DEDUPE_MS * 2;
    for (const [k, t] of recentEventKeys) {
      if (t < cutoff) recentEventKeys.delete(k);
    }
  }
  return false;
}

function normalizePath(rawPath: string): string {
  const clean = (rawPath || '/').split('?')[0].split('#')[0] || '/';
  return (clean.startsWith('/') ? clean : `/${clean}`).slice(0, 240);
}

export function trackEvent(
  eventType: AnalyticsEventType,
  target = '',
  opts?: {
    path?: string;
    durationMs?: number;
    scrollPct?: number;
    meta?: Record<string, string | number | boolean>;
  }
): void {
  if (!isTrackableEnvironment() || !supabase) return;
  const path = normalizePath(opts?.path || activePath);
  const safeTarget = String(target || '').trim().slice(0, 240);

  if (eventType !== 'page_leave' && eventType !== 'scroll_depth') {
    if (isDuplicate(`${eventType}|${path}|${safeTarget}`)) return;
  }

  const payload = {
    session_id: getSessionId(),
    visitor_id: getVisitorId(),
    event_type: eventType,
    path,
    target: safeTarget,
    referrer_host: eventType === 'page_view' ? getReferrerHost() : '',
    utm_source: eventType === 'page_view' ? getUtmSource() : '',
    device_type: detectDevice(),
    browser: detectBrowser(),
    os: detectOs(),
    screen_res: `${window.screen?.width || 0}x${window.screen?.height || 0}`.slice(0, 24),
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

  void supabase.from('site_analytics_events').insert(payload).then(({ error }) => {
    if (error && import.meta.env.DEV) {
      console.warn('[analytics] insert failed:', error.message);
    }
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
  if (projMatch) {
    trackEvent('project_view', decodeURIComponent(projMatch[1]), { path: nextPath });
  }
  const blogMatch = nextPath.match(/^\/blog\/([^/]+)$/);
  if (blogMatch) {
    trackEvent('blog_view', decodeURIComponent(blogMatch[1]), { path: nextPath });
  }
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

  // TTFB
  try {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (nav && nav.responseStart > 0) {
      reportOnce('TTFB', nav.responseStart);
    }
  } catch {
    // ignore unsupported entry
  }

  // FCP
  try {
    const fcpObs = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name === 'first-contentful-paint') {
          reportOnce('FCP', entry.startTime);
          fcpObs.disconnect();
        }
      }
    });
    fcpObs.observe({ type: 'paint', buffered: true });
  } catch {
    // ignore
  }

  // LCP (flush on page hide)
  let latestLcp = 0;
  try {
    const lcpObs = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const last = entries[entries.length - 1];
      if (last) latestLcp = last.startTime;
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

  // CLS
  let clsValue = 0;
  try {
    const clsObs = new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & { hadRecentInput?: boolean; value?: number })[]) {
        if (!entry.hadRecentInput && entry.value) {
          clsValue += entry.value;
        }
      }
    });
    clsObs.observe({ type: 'layout-shift', buffered: true });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        reportOnce('CLS', clsValue);
        clsObs.disconnect();
      }
    });
  } catch {
    // ignore
  }

  // INP (approximate max interaction duration)
  let worstInp = 0;
  try {
    const inpObs = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.duration > worstInp) worstInp = entry.duration;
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

  // Scroll depth milestone tracker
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

  // Flush dwell time & scroll depth when hiding/leaving tab
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushEngagement();
    } else if (document.visibilityState === 'visible' && !pageEnterTs) {
      pageEnterTs = Date.now();
    }
  });

  // Global delegated click tracker for real conversion CTAs
  document.addEventListener(
    'click',
    (e) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      const label = (anchor.textContent || anchor.getAttribute('aria-label') || href).trim().slice(0, 80);

      if (/wa\.me|whatsapp\.com/i.test(href)) {
        trackEvent('whatsapp_click', label);
      } else if (/maps\.app\.goo\.gl|google\.[^/]+\/maps/i.test(href)) {
        trackEvent('map_click', label);
      } else if (/^tel:/i.test(href)) {
        trackEvent('phone_click', href.replace(/^tel:/i, '').slice(0, 40));
      } else if (/^mailto:/i.test(href)) {
        trackEvent('email_click', href.replace(/^mailto:/i, '').slice(0, 80));
      } else if (/^https?:\/\//i.test(href)) {
        try {
          const u = new URL(href);
          if (u.hostname !== window.location.hostname) {
            trackEvent('external_click', u.hostname);
          }
        } catch {
          // ignore malformed href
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
        logHealth({
          kind: 'resource_error',
          message: `خطا در بارگذاری ${el.tagName.toLowerCase()}`,
          source: src,
        });
        return;
      }
      if (event.message) {
        logHealth({
          kind: 'js_error',
          message: event.message,
          source: `${event.filename || ''}:${event.lineno || 0}`,
        });
      }
    },
    true
  );

  window.addEventListener('unhandledrejection', (event) => {
    if (!isTrackableEnvironment()) return;
    const msg =
      event.reason instanceof Error
        ? event.reason.message
        : String(event.reason || 'Unhandled Promise rejection');
    logHealth({
      kind: 'promise_rejection',
      message: msg,
    });
  });

  bindWebVitals();
}

/** Optional GA4 / Microsoft Clarity injection (validated strictly, skipped on /admin) */
export function loadOptionalExternalAnalytics(ga4Id?: string, clarityId?: string): void {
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
    w.gtag = (...args: unknown[]) => {
      w.dataLayer?.push(args);
    };
    w.gtag('js', new Date());
    w.gtag('config', cleanGa, { anonymize_ip: true });
  }

  const cleanClarity = (clarityId || '').trim();
  if (/^[a-z0-9]{6,20}$/i.test(cleanClarity) && !document.getElementById('mj-clarity-script')) {
    const w = window as unknown as {
      clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
    };
    w.clarity =
      w.clarity ||
      function (...args: unknown[]) {
        (w.clarity!.q = w.clarity!.q || []).push(args);
      };
    const s = document.createElement('script');
    s.id = 'mj-clarity-script';
    s.async = true;
    s.src = `https://www.clarity.ms/tag/${encodeURIComponent(cleanClarity)}`;
    document.head.appendChild(s);
  }
}
