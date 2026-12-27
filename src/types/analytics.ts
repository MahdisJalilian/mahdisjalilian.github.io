export type AnalyticsEventType =
  | 'page_view'
  | 'page_leave'
  | 'project_view'
  | 'blog_view'
  | 'whatsapp_click'
  | 'map_click'
  | 'phone_click'
  | 'email_click'
  | 'lightbox_open'
  | 'scroll_depth'
  | 'search'
  | 'filter_change'
  | 'external_click';

export type HealthLogKind = 'web_vital' | 'js_error' | 'promise_rejection' | 'resource_error';

export type VitalRating = 'good' | 'needs-improvement' | 'poor';

export interface AnalyticsTrendPoint {
  label: string;
  pageviews: number;
  visitors: number;
  conversions: number;
}

export interface AnalyticsSummary {
  pageviews: number;
  prevPageviews: number;
  visitors: number;
  prevVisitors: number;
  sessions: number;
  prevSessions: number;
  avgDurationSec: number;
  avgScrollPct: number;
  totalEvents: number;
  whatsappClicks: number;
  mapClicks: number;
  phoneClicks: number;
  emailClicks: number;
  lightboxOpens: number;
  projectViews: number;
  blogViews: number;
  conversions: number;
  prevConversions: number;
  errorCount: number;
}

export interface AnalyticsTopPath {
  path: string;
  views: number;
  visitors: number;
}

export interface AnalyticsTopSlug {
  slug: string;
  views: number;
  visitors: number;
}

export interface AnalyticsNameCount {
  name: string;
  count: number;
}

export interface AnalyticsFunnel {
  visitors: number;
  projectSessions: number;
  engagedSessions: number;
  lightboxSessions: number;
  conversionSessions: number;
}

export interface WebVitalStat {
  name: 'LCP' | 'INP' | 'CLS' | 'FCP' | 'TTFB';
  p75: number;
  samples: number;
  good_count: number;
  warn_count: number;
  poor_count: number;
}

export interface ErrorGroupItem {
  kind: Exclude<HealthLogKind, 'web_vital'>;
  path: string;
  message: string;
  source: string;
  occurrences: number;
  last_seen: string;
}

export interface RecentAnalyticsEvent {
  id: number;
  created_at: string;
  event_type: AnalyticsEventType;
  path: string;
  target: string;
  device_type: 'mobile' | 'tablet' | 'desktop';
  browser: string;
  referrer_host: string;
}

export interface AnalyticsReport {
  rangeDays: number;
  generatedAt: string;
  liveVisitors15m: number;
  summary: AnalyticsSummary;
  trend: AnalyticsTrendPoint[];
  topPages: AnalyticsTopPath[];
  topProjects: AnalyticsTopSlug[];
  topPosts: AnalyticsTopSlug[];
  referrers: AnalyticsNameCount[];
  utmSources: AnalyticsNameCount[];
  devices: AnalyticsNameCount[];
  browsers: AnalyticsNameCount[];
  operatingSystems: AnalyticsNameCount[];
  funnel: AnalyticsFunnel;
  webVitals: WebVitalStat[];
  recentErrors: ErrorGroupItem[];
  recentEvents: RecentAnalyticsEvent[];
  topQueries: { query: string; count: number }[];
}
