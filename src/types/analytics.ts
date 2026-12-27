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
  | 'external_click'
  | 'image_impression'
  | 'image_click'
  | 'image_zoom'
  | 'image_nav'
  | 'button_click'
  | 'section_view'
  | 'address_copy'
  | 'project_card_click'
  | 'nav_click'
  | 'custom_event'
  | 'share_click';

export type HealthLogKind = 'web_vital' | 'js_error' | 'promise_rejection' | 'resource_error';
export type VitalRating = 'good' | 'needs-improvement' | 'poor';

export type TrafficChannel =
  | 'google_organic'
  | 'google_ads'
  | 'instagram'
  | 'facebook'
  | 'pinterest'
  | 'linkedin'
  | 'direct'
  | 'referral'
  | 'email'
  | 'other_search'
  | 'other_social'
  | 'unknown';

export interface IntelligenceSummary {
  users: number;
  prevUsers: number;
  newUsers: number;
  prevNewUsers: number;
  returningUsers: number;
  prevReturningUsers: number;
  sessions: number;
  prevSessions: number;
  engagedSessions: number;
  prevEngagedSessions: number;
  pageviews: number;
  prevPageviews: number;
  avgEngagementSec: number;
  prevAvgEngagementSec: number;
  bounceRate: number;
  prevBounceRate: number;
  conversions: number;
  prevConversions: number;
  conversionSessions: number;
  prevConversionSessions: number;
  whatsappClicks: number;
  phoneClicks: number;
  emailClicks: number;
  mapClicks: number;
  addressCopies: number;
  outboundClicks: number;
  lightboxOpens: number;
  projectViews: number;
  blogViews: number;
  avgScrollPct: number;
  errorCount: number;
  totalEvents: number;
}

export interface IntelligenceTrendPoint {
  label: string;
  pageviews: number;
  users: number;
  sessions: number;
  conversions: number;
}

export interface ChannelRow {
  channel: string;
  sessions: number;
  users: number;
  new_users: number;
  returning_users: number;
  pageviews: number;
  avg_sec: number;
  conversions: number;
}

export interface ReferrerRow {
  domain: string;
  users: number;
  sessions: number;
  views: number;
}

export interface CampaignRow {
  source: string;
  medium: string;
  campaign: string;
  content: string;
  term: string;
  users: number;
  sessions: number;
  views: number;
}

export interface LandingPageRow {
  path: string;
  entrances: number;
  bounces: number;
  avg_sec: number;
  conversions: number;
}

export interface TransitionRow {
  from_path: string;
  to_path: string;
  count: number;
  sessions: number;
  avg_step_sec: number;
}

export interface PageMetricRow {
  path: string;
  views: number;
  users: number;
  sessions: number;
  avg_sec: number;
  avg_scroll: number;
  conversions: number;
  entrances: number;
  exits: number;
}

export interface SectionMetricRow {
  section_id: string;
  path: string;
  impressions: number;
  sessions: number;
  cta_clicks: number;
}

export interface ImageMetricRow {
  media_key: string;
  title: string;
  path: string;
  origin: string;
  impressions: number;
  unique_sessions: number;
  clicks: number;
  lightbox_opens: number;
  zooms: number;
  nav_views: number;
}

export interface ButtonMetricRow {
  element_id: string;
  label: string | null;
  path: string;
  section_id: string;
  event_type: string;
  clicks: number;
  unique_sessions: number;
  mobile_clicks: number;
  desktop_clicks: number;
}

export interface MapsAnalyticsBlock {
  mapClicks: number;
  mapSessions: number;
  addressCopies: number;
  byPage: { path: string; count: number }[];
  byChannel: { name: string; count: number }[];
  byDevice: { name: string; count: number }[];
}

export interface ProjectAnalyticsRow {
  slug: string;
  views: number;
  users: number;
  gallery_opens: number;
  avg_sec: number;
  assisted_conversions: number;
}

export interface BlogAnalyticsRow {
  slug: string;
  views: number;
  users: number;
  avg_sec: number;
  avg_scroll: number;
  assisted_conversions: number;
}

export interface FunnelMetrics {
  visitSessions: number;
  portfolioSessions: number;
  projectSessions: number;
  gallerySessions: number;
  contactPageSessions: number;
  conversionSessions: number;
}

export interface DeviceMetricRow {
  name: string;
  sessions: number;
  conversions: number;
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

export interface RecentIntelligenceEvent {
  id: number;
  created_at: string;
  event_type: AnalyticsEventType;
  path: string;
  target: string;
  channel: string;
  device_type: 'mobile' | 'tablet' | 'desktop';
  browser: string;
  section_id: string;
  element_id: string;
  media_id: string;
}

export interface IntelligenceReport {
  startAt: string;
  endAt: string;
  prevStartAt: string;
  prevEndAt: string;
  generatedAt: string;
  liveUsers15m: number;
  summary: IntelligenceSummary;
  trend: IntelligenceTrendPoint[];
  channels: ChannelRow[];
  referrers: ReferrerRow[];
  campaigns: CampaignRow[];
  landingPages: LandingPageRow[];
  transitions: TransitionRow[];
  exitPages: { path: string; exits: number }[];
  pages: PageMetricRow[];
  sections: SectionMetricRow[];
  images: ImageMetricRow[];
  buttons: ButtonMetricRow[];
  maps: MapsAnalyticsBlock;
  projects: ProjectAnalyticsRow[];
  blog: BlogAnalyticsRow[];
  funnel: FunnelMetrics;
  devices: DeviceMetricRow[];
  browsers: { name: string; count: number }[];
  operatingSystems: { name: string; count: number }[];
  screens: { name: string; count: number }[];
  timezones: { name: string; count: number }[];
  queries: { query: string; count: number }[];
  customEvents: { name: string; count: number; sessions: number }[];
  webVitals: WebVitalStat[];
  errors: ErrorGroupItem[];
  recentEvents: RecentIntelligenceEvent[];
}

export interface CustomEventRule {
  id: string;
  name: string;
  description: string;
  category: string;
  page_pattern: string;
  selector: string;
  event_kind: 'click' | 'view';
  is_conversion: boolean;
  enabled: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface AnalyticsIntegrationConfig {
  consentRequired: boolean;
  retentionDays: number;
  ga4MeasurementId: string;
  clarityProjectId: string;
  posthogKey: string;
  posthogHost: string;
  gscPropertyUrl: string;
  gbpProfileUrl: string;
  uptimeMonitorUrl: string;
}

export type AnalyticsReport = {
  rangeDays: number;
  generatedAt: string;
  liveVisitors15m: number;
  summary: {
    pageviews: number;
    visitors: number;
    conversions: number;
    errorCount: number;
  };
};
