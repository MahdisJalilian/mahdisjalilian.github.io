import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  BarChart3,
  Activity,
  Globe,
  Compass,
  Layers,
  Image as ImageIcon,
  MousePointerClick,
  MapPin,
  FolderKanban,
  Newspaper,
  Target,
  Flame,
  Search,
  Monitor,
  Gauge,
  Download,
  SlidersHorizontal,
  Plug,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import { useCms } from '../../../context/CmsContext';
import { fetchIntelligenceReport, exportFullReportCsv } from '../../../services/analyticsApi';
import type { AnalyticsIntegrationConfig, IntelligenceReport } from '../../../types/analytics';
import { setAnalyticsConsentRequired } from '../../../utils/analytics';
import {
  AnalyticsDateBar,
  computeDateRange,
  type CompareMode,
  type DatePreset,
} from './AnalyticsDateBar';
import { ViewOverview, ViewLive, ViewAcquisition, ViewJourneys } from './AnalyticsViewsCore';
import { ViewPages, ViewImages, ViewButtons, ViewMaps } from './AnalyticsViewsContent';
import { ViewProjects, ViewBlog, ViewConversions, ViewHeatmaps, ViewSeo } from './AnalyticsViewsBusiness';
import {
  ViewDevices,
  ViewHealth,
  ViewReports,
  ViewTrackingConfig,
  ViewIntegrations,
  ViewPrivacy,
  ViewInsights,
} from './AnalyticsViewsSystem';

type ViewId =
  | 'overview'
  | 'live'
  | 'insights'
  | 'acquisition'
  | 'journeys'
  | 'pages'
  | 'images'
  | 'buttons'
  | 'maps'
  | 'projects'
  | 'blog'
  | 'conversions'
  | 'heatmaps'
  | 'seo'
  | 'devices'
  | 'health'
  | 'reports'
  | 'tracking'
  | 'integrations'
  | 'privacy';

const NAV_GROUPS: {
  label: string;
  items: { id: ViewId; label: string; icon: React.FC<{ className?: string }> }[];
}[] = [
  {
    label: 'تحلیل اصلی',
    items: [
      { id: 'overview', label: 'نمای کلی', icon: BarChart3 },
      { id: 'live', label: 'فعالیت زنده', icon: Activity },
      { id: 'insights', label: 'تحلیل‌های هوشمند', icon: Sparkles },
      { id: 'acquisition', label: 'منابع ترافیک', icon: Globe },
      { id: 'journeys', label: 'مسیر کاربران', icon: Compass },
    ],
  },
  {
    label: 'محتوا و تعامل',
    items: [
      { id: 'pages', label: 'صفحات و بخش‌ها', icon: Layers },
      { id: 'images', label: 'هوشمندی تصاویر', icon: ImageIcon },
      { id: 'buttons', label: 'دکمه‌ها و تعاملات', icon: MousePointerClick },
      { id: 'maps', label: 'گوگل مپ و موقعیت', icon: MapPin },
    ],
  },
  {
    label: 'کسب‌وکار و سئو',
    items: [
      { id: 'projects', label: 'پروژه‌ها', icon: FolderKanban },
      { id: 'blog', label: 'وبلاگ', icon: Newspaper },
      { id: 'conversions', label: 'تبدیل‌ها و قیف', icon: Target },
      { id: 'heatmaps', label: 'نقشه حرارتی', icon: Flame },
      { id: 'seo', label: 'سئو و Search Console', icon: Search },
    ],
  },
  {
    label: 'سیستم و تنظیمات',
    items: [
      { id: 'devices', label: 'دستگاه و زمان‌بندی', icon: Monitor },
      { id: 'health', label: 'سلامت فنی و سرعت', icon: Gauge },
      { id: 'reports', label: 'گزارش‌ها و خروجی', icon: Download },
      { id: 'tracking', label: 'رویدادهای سفارشی', icon: SlidersHorizontal },
      { id: 'integrations', label: 'اتصال‌ها', icon: Plug },
      { id: 'privacy', label: 'حریم خصوصی و نگهداری', icon: ShieldCheck },
    ],
  },
];

export const AnalyticsPlatform: React.FC<{
  onToast: (msg: string, type?: 'ok' | 'err') => void;
}> = ({ onToast }) => {
  const { settings, saveSettings, pages, projects, posts, userEmail, userRole, isCloudConnected } =
    useCms();

  const [view, setView] = useState<ViewId>('overview');
  const [preset, setPreset] = useState<DatePreset>('30d');
  const [compare, setCompare] = useState<CompareMode>('prev_period');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [channel, setChannel] = useState('');
  const [device, setDevice] = useState('');
  const [autoRefreshSec, setAutoRefreshSec] = useState(0);

  const [report, setReport] = useState<IntelligenceReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const config: AnalyticsIntegrationConfig = useMemo(
    () => ({
      consentRequired: Boolean(settings.analyticsConfig?.consentRequired),
      retentionDays: Number(settings.analyticsConfig?.retentionDays || 180),
      ga4MeasurementId: settings.analyticsConfig?.ga4MeasurementId || settings.seoDefaults.ga4MeasurementId || '',
      clarityProjectId: settings.analyticsConfig?.clarityProjectId || settings.seoDefaults.clarityProjectId || '',
      posthogKey: settings.analyticsConfig?.posthogKey || '',
      posthogHost: settings.analyticsConfig?.posthogHost || 'https://eu.i.posthog.com',
      gscPropertyUrl: settings.analyticsConfig?.gscPropertyUrl || '',
      gbpProfileUrl: settings.analyticsConfig?.gbpProfileUrl || '',
      uptimeMonitorUrl: settings.analyticsConfig?.uptimeMonitorUrl || '',
    }),
    [settings.analyticsConfig, settings.seoDefaults]
  );

  const load = useCallback(async () => {
    if (!isCloudConnected || !userEmail) return;
    const range = computeDateRange(preset, compare, customStart, customEnd);
    setLoading(true);
    setError(null);
    const res = await fetchIntelligenceReport({
      ...range,
      channel: channel || undefined,
      device: device || undefined,
    });
    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setReport(res.data);
  }, [isCloudConnected, userEmail, preset, compare, customStart, customEnd, channel, device]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!autoRefreshSec || view !== 'live') return;
    const t = window.setInterval(() => void load(), autoRefreshSec * 1000);
    return () => window.clearInterval(t);
  }, [autoRefreshSec, view, load]);

  const handleSaveConfig = async (next: AnalyticsIntegrationConfig) => {
    const cleanGa = next.ga4MeasurementId.trim().toUpperCase();
    const cleanClarity = next.clarityProjectId.trim();
    if (cleanGa && !/^G-[A-Z0-9]{4,16}$/.test(cleanGa)) {
      onToast('فرمت شناسه GA4 نامعتبر است (مثال: G-XXXXXXXXXX).', 'err');
      return;
    }
    if (cleanClarity && !/^[a-z0-9]{6,20}$/i.test(cleanClarity)) {
      onToast('فرمت شناسه Clarity نامعتبر است.', 'err');
      return;
    }
    setAnalyticsConsentRequired(next.consentRequired);
    const res = await saveSettings({
      ...settings,
      seoDefaults: {
        ...settings.seoDefaults,
        ga4MeasurementId: cleanGa,
        clarityProjectId: cleanClarity,
      },
      analyticsConfig: { ...next, ga4MeasurementId: cleanGa, clarityProjectId: cleanClarity },
    });
    if (res.ok) onToast('تنظیمات پلتفرم آنالیز و اتصال‌ها ذخیره شد.');
    else onToast(res.error || 'خطا در ذخیره تنظیمات.', 'err');
  };

  if (!isCloudConnected || !userEmail) {
    return (
      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-10 text-center">
        <BarChart3 className="mx-auto mb-3 h-10 w-10 text-[#A58B68]" />
        <h2 className="text-base font-extrabold text-[#252525]">
          برای دسترسی به پلتفرم هوشمندی و آنالیز وارد حساب مدیر شوید
        </h2>
        <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-[#77736D]">
          تمام گزارش‌ها مستقیماً از جداول محافظت‌شده Supabase با RLS خوانده می‌شوند و هیچ عدد ساختگی
          یا نمایشی در سیستم وجود ندارد.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <AnalyticsDateBar
        preset={preset}
        setPreset={setPreset}
        compare={compare}
        setCompare={setCompare}
        customStart={customStart}
        setCustomStart={setCustomStart}
        customEnd={customEnd}
        setCustomEnd={setCustomEnd}
        channel={channel}
        setChannel={setChannel}
        device={device}
        setDevice={setDevice}
        loading={loading}
        onRefresh={load}
        onExportCsv={() => report && exportFullReportCsv(report)}
      />

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>خطا در دریافت گزارش: {error}</span>
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-12">
        {/* Internal Analytics Navigation */}
        <aside className="xl:col-span-3">
          <div className="sticky top-[74px] space-y-4 rounded-2xl border border-[#E8E5DF] bg-white p-3.5">
            {NAV_GROUPS.map((grp) => (
              <div key={grp.label}>
                <div className="mb-1.5 px-2.5 text-[10px] font-bold tracking-wider text-[#77736D]">
                  {grp.label}
                </div>
                <div className="flex flex-wrap gap-1 xl:flex-col">
                  {grp.items.map((item) => {
                    const Icon = item.icon;
                    const active = view === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setView(item.id)}
                        className={`inline-flex items-center gap-2 rounded-xl px-2.5 py-2 text-right text-[11px] font-bold transition xl:w-full ${
                          active
                            ? 'bg-[#252525] text-[#F7F6F2]'
                            : 'text-[#77736D] hover:bg-[#F7F6F2] hover:text-[#252525]'
                        }`}
                      >
                        <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-[#C5A16B]' : ''}`} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Active View Panel */}
        <div className="min-w-0 xl:col-span-9">
          {!report && loading && (
            <div className="flex h-64 items-center justify-center rounded-2xl border border-[#E8E5DF] bg-white text-xs text-[#77736D]">
              در حال پردازش و تجمیع داده‌های واقعی از Supabase...
            </div>
          )}

          {view === 'heatmaps' && (
            <ViewHeatmaps clarityId={config.clarityProjectId} posthogKey={config.posthogKey} />
          )}
          {view === 'integrations' && (
            <ViewIntegrations config={config} onSave={handleSaveConfig} />
          )}
          {view === 'privacy' && (
            <ViewPrivacy
              config={config}
              userRole={userRole}
              onSave={handleSaveConfig}
              onToast={onToast}
              onAfterPrune={load}
            />
          )}

          {report && (
            <>
              {view === 'overview' && <ViewOverview report={report} onJump={(v) => setView(v as ViewId)} />}
              {view === 'live' && (
                <ViewLive
                  report={report}
                  autoRefreshSec={autoRefreshSec}
                  setAutoRefreshSec={setAutoRefreshSec}
                  onRefresh={load}
                />
              )}
              {view === 'insights' && <ViewInsights report={report} />}
              {view === 'acquisition' && (
                <ViewAcquisition report={report} onFilterChannel={(ch) => setChannel(ch)} />
              )}
              {view === 'journeys' && <ViewJourneys report={report} />}
              {view === 'pages' && <ViewPages report={report} />}
              {view === 'images' && <ViewImages report={report} />}
              {view === 'buttons' && <ViewButtons report={report} />}
              {view === 'maps' && (
                <ViewMaps report={report} mapUrl={settings.brand.mapUrl} address={settings.brand.address} />
              )}
              {view === 'projects' && <ViewProjects report={report} projects={projects} />}
              {view === 'blog' && <ViewBlog report={report} posts={posts} />}
              {view === 'conversions' && <ViewConversions report={report} />}
              {view === 'seo' && (
                <ViewSeo report={report} pages={pages} gscUrl={config.gscPropertyUrl} />
              )}
              {view === 'devices' && <ViewDevices report={report} />}
              {view === 'health' && (
                <ViewHealth report={report} uptimeUrl={config.uptimeMonitorUrl} onToast={onToast} />
              )}
              {view === 'reports' && <ViewReports report={report} />}
              {view === 'tracking' && <ViewTrackingConfig report={report} onToast={onToast} />}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
