import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Activity,
  BarChart3,
  RefreshCw,
  Download,
  Users,
  Eye,
  Clock,
  MousePointerClick,
  ArrowUpRight,
  ArrowDownRight,
  Smartphone,
  Monitor,
  Tablet,
  AlertTriangle,
  Gauge,
  CheckCircle2,
  MessageCircle,
  MapPin,
  Phone,
  Mail,
  Trash2,
  ShieldCheck,
  Search,
  Globe,
  Layers,
  Image as ImageIcon,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import {
  fetchAnalyticsReport,
  downloadAnalyticsCsv,
  pruneOldAnalytics,
  checkTelemetryHealth,
} from '../../services/analyticsApi';
import type { AnalyticsReport, AnalyticsTrendPoint, WebVitalStat } from '../../types/analytics';
import { ConfirmDialog } from '../ConfirmDialog';

type SubTab = 'overview' | 'audience' | 'funnel' | 'health' | 'settings';

const RANGE_OPTIONS = [
  { days: 1, label: '۲۴ ساعت اخیر' },
  { days: 7, label: '۷ روز اخیر' },
  { days: 30, label: '۳۰ روز اخیر' },
  { days: 90, label: '۹۰ روز اخیر' },
  { days: 365, label: '۱ سال اخیر' },
];

const EVENT_LABELS: Record<string, string> = {
  page_view: 'بازدید صفحه',
  page_leave: 'خروج از صفحه',
  project_view: 'مشاهده پروژه',
  blog_view: 'مطالعه مقاله',
  whatsapp_click: 'کلیک واتساپ',
  map_click: 'کلیک گوگل مپ',
  phone_click: 'کلیک تماس',
  email_click: 'کلیک ایمیل',
  lightbox_open: 'بزرگ‌نمایی تصویر',
  scroll_depth: 'عمق اسکرول',
  search: 'جستجو',
  filter_change: 'فیلتر نمونه‌کار',
  external_click: 'لینک خروجی',
};

const DEVICE_LABELS: Record<string, string> = {
  mobile: 'موبایل',
  desktop: 'دسکتاپ',
  tablet: 'تبلت',
};

const VITAL_META: Record<
  WebVitalStat['name'],
  { title: string; unit: string; goodMax: number; warnMax: number; hint: string }
> = {
  LCP: { title: 'بارگذاری اصلی (LCP)', unit: 'ms', goodMax: 2500, warnMax: 4000, hint: 'هدف گوگل: ≤ ۲۵۰۰ms' },
  INP: { title: 'پاسخ تعاملی (INP)', unit: 'ms', goodMax: 200, warnMax: 500, hint: 'هدف گوگل: ≤ ۲۰۰ms' },
  CLS: { title: 'پایداری چیدمان (CLS)', unit: '', goodMax: 0.1, warnMax: 0.25, hint: 'هدف گوگل: ≤ ۰.۱' },
  FCP: { title: 'اولین محتوا (FCP)', unit: 'ms', goodMax: 1800, warnMax: 3000, hint: 'هدف گوگل: ≤ ۱۸۰۰ms' },
  TTFB: { title: 'پاسخ سرور (TTFB)', unit: 'ms', goodMax: 800, warnMax: 1800, hint: 'هدف گوگل: ≤ ۸۰۰ms' },
};

function formatDuration(sec: number): string {
  if (!sec || sec <= 0) return '۰ ثانیه';
  if (sec < 60) return `${sec} ثانیه`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s > 0 ? `${m} دقیقه و ${s} ث` : `${m} دقیقه`;
}

function calcDelta(cur: number, prev: number): { pct: number; positive: boolean } | null {
  if (prev <= 0) return cur > 0 ? { pct: 100, positive: true } : null;
  const pct = Math.round(((cur - prev) / prev) * 100);
  return { pct: Math.abs(pct), positive: pct >= 0 };
}

function formatTimeAgo(iso: string): string {
  const diffSec = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return 'چند لحظه پیش';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} دقیقه پیش`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} ساعت پیش`;
  return `${Math.floor(diffSec / 86400)} روز پیش`;
}

/* Crisp Dependency-Free Architectural SVG Trend Chart */
const TrendAreaChart: React.FC<{ data: AnalyticsTrendPoint[] }> = ({ data }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const w = 720;
  const h = 230;
  const pad = { top: 20, right: 20, bottom: 32, left: 42 };
  const innerW = w - pad.left - pad.right;
  const innerH = h - pad.top - pad.bottom;

  const maxVal = Math.max(4, ...data.map((d) => Math.max(d.pageviews, d.visitors)));
  const xStep = data.length > 1 ? innerW / (data.length - 1) : innerW / 2;

  const toX = (i: number) => (data.length > 1 ? pad.left + i * xStep : pad.left + innerW / 2);
  const toY = (v: number) => pad.top + innerH - (v / maxVal) * innerH;

  const pvPoints = data.map((d, i) => `${toX(i)},${toY(d.pageviews)}`).join(' ');
  const visPoints = data.map((d, i) => `${toX(i)},${toY(d.visitors)}`).join(' ');
  const pvArea = data.length
    ? `${toX(0)},${pad.top + innerH} ${pvPoints} ${toX(data.length - 1)},${pad.top + innerH}`
    : '';
  const visArea = data.length
    ? `${toX(0)},${pad.top + innerH} ${visPoints} ${toX(data.length - 1)},${pad.top + innerH}`
    : '';

  const gridLines = [0, 0.25, 0.5, 0.75, 1];
  const labelStride = Math.max(1, Math.ceil(data.length / 7));
  const active = hoverIdx !== null ? data[hoverIdx] : null;

  return (
    <div className="relative" dir="ltr">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-[220px] w-full overflow-visible sm:h-[250px]">
        <defs>
          <linearGradient id="mjPvGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#A58B68" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#A58B68" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="mjVisGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#252525" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#252525" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {gridLines.map((t) => {
          const y = pad.top + innerH * (1 - t);
          return (
            <g key={t}>
              <line x1={pad.left} x2={w - pad.right} y1={y} y2={y} stroke="#EAE4DB" strokeDasharray="3 3" />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#77736D">
                {Math.round(maxVal * t)}
              </text>
            </g>
          );
        })}

        {pvArea && <polygon points={pvArea} fill="url(#mjPvGrad)" />}
        {visArea && <polygon points={visArea} fill="url(#mjVisGrad)" />}
        {data.length > 1 && (
          <>
            <polyline fill="none" stroke="#A58B68" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" points={pvPoints} />
            <polyline fill="none" stroke="#252525" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="4 3" points={visPoints} />
          </>
        )}

        {data.map((d, i) => {
          const cx = toX(i);
          const showTick = i % labelStride === 0 || i === data.length - 1;
          return (
            <g key={`${d.label}-${i}`}>
              {showTick && (
                <text x={cx} y={h - 8} textAnchor="middle" fontSize="10" fill="#77736D">
                  {d.label}
                </text>
              )}
              {(data.length <= 15 || hoverIdx === i) && (
                <>
                  <circle cx={cx} cy={toY(d.pageviews)} r={hoverIdx === i ? 5 : 3} fill="#A58B68" stroke="#fff" strokeWidth="1.5" />
                  <circle cx={cx} cy={toY(d.visitors)} r={hoverIdx === i ? 4.5 : 2.5} fill="#252525" stroke="#fff" strokeWidth="1.5" />
                </>
              )}
              {hoverIdx === i && (
                <line x1={cx} x2={cx} y1={pad.top} y2={pad.top + innerH} stroke="#C9BBA7" strokeWidth="1" strokeDasharray="2 2" />
              )}
              <rect
                x={cx - Math.max(8, xStep / 2)}
                y={pad.top}
                width={Math.max(16, xStep)}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(i)}
                onMouseLeave={() => setHoverIdx(null)}
              />
            </g>
          );
        })}
      </svg>

      {active && hoverIdx !== null && (
        <div
          dir="rtl"
          className="pointer-events-none absolute top-2 z-10 min-w-[140px] rounded-xl border border-[#DDD7CE] bg-[#252525]/95 px-3 py-2 text-[11px] text-[#F7F6F2] shadow-xl backdrop-blur-sm"
          style={{
            left: hoverIdx > data.length / 2 ? '12px' : undefined,
            right: hoverIdx <= data.length / 2 ? '12px' : undefined,
          }}
        >
          <div className="mb-1 font-mono text-[10px] text-[#C5A16B]">{active.label}</div>
          <div className="flex items-center justify-between gap-3">
            <span>بازدید صفحه:</span>
            <span className="font-bold tabular-nums">{active.pageviews}</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span>بازدیدکننده یکتا:</span>
            <span className="font-bold tabular-nums">{active.visitors}</span>
          </div>
          <div className="flex items-center justify-between gap-3 text-emerald-300">
            <span>تبدیل (کلیک):</span>
            <span className="font-bold tabular-nums">{active.conversions}</span>
          </div>
        </div>
      )}

      <div dir="rtl" className="mt-2 flex flex-wrap items-center justify-center gap-5 text-[11px] text-[#77736D]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#A58B68]" /> بازدید صفحه
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#252525]" /> بازدیدکننده یکتا
        </span>
      </div>
    </div>
  );
};

/* Crisp Device Donut Chart */
const DeviceDonutChart: React.FC<{ items: { name: string; count: number }[] }> = ({ items }) => {
  const total = items.reduce((s, x) => s + x.count, 0);
  const colors = ['#A58B68', '#252525', '#C9BBA7'];
  const r = 46;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-between">
      <div className="relative h-32 w-32 shrink-0">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle cx="60" cy="60" r={r} fill="none" stroke="#EEECE6" strokeWidth="14" />
          {total > 0 &&
            items.map((item, i) => {
              const frac = item.count / total;
              const dash = frac * circ;
              const seg = (
                <circle
                  key={item.name}
                  cx="60"
                  cy="60"
                  r={r}
                  fill="none"
                  stroke={colors[i % colors.length]}
                  strokeWidth="14"
                  strokeDasharray={`${dash} ${circ - dash}`}
                  strokeDashoffset={-offset}
                />
              );
              offset += dash;
              return seg;
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-black text-[#252525] tabular-nums">{total}</span>
          <span className="text-[10px] text-[#77736D]">نشست</span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-2.5">
        {items.length === 0 ? (
          <p className="text-xs text-[#77736D]">هنوز داده‌ای ثبت نشده است.</p>
        ) : (
          items.map((item, i) => {
            const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
            const Icon = item.name === 'mobile' ? Smartphone : item.name === 'tablet' ? Tablet : Monitor;
            return (
              <div key={item.name} className="flex items-center justify-between gap-3 rounded-xl bg-[#F7F6F2] px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-2 font-semibold text-[#252525]">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colors[i % colors.length] }} />
                  <Icon className="h-3.5 w-3.5 text-[#77736D]" />
                  {DEVICE_LABELS[item.name] || item.name}
                </span>
                <span className="font-mono text-[11px] font-bold text-[#252525] tabular-nums">
                  {pct}% ({item.count})
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export const AdminAnalytics: React.FC<{
  onToast: (msg: string, type?: 'ok' | 'err') => void;
}> = ({ onToast }) => {
  const { settings, saveSettings, projects, posts, userEmail, userRole, isCloudConnected } = useCms();
  const [rangeDays, setRangeDays] = useState(30);
  const [subTab, setSubTab] = useState<SubTab>('overview');
  const [report, setReport] = useState<AnalyticsReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pingResult, setPingResult] = useState<{ ok: boolean; latencyMs: number; error?: string } | null>(null);
  const [ga4Input, setGa4Input] = useState(settings.seoDefaults.ga4MeasurementId || '');
  const [clarityInput, setClarityInput] = useState(settings.seoDefaults.clarityProjectId || '');
  const [savingExt, setSavingExt] = useState(false);
  const [pruneDays, setPruneDays] = useState<number | null>(null);

  const projectTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of projects) map.set(p.slug, p.title);
    return map;
  }, [projects]);

  const postTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of posts) map.set(p.slug, p.title);
    return map;
  }, [posts]);

  const loadReport = useCallback(
    async (days = rangeDays) => {
      if (!isCloudConnected || !userEmail) return;
      setLoading(true);
      setError(null);
      const res = await fetchAnalyticsReport(days);
      setLoading(false);
      if (res.error) {
        setError(res.error);
        return;
      }
      setReport(res.data);
    },
    [isCloudConnected, userEmail, rangeDays]
  );

  useEffect(() => {
    loadReport(rangeDays);
  }, [loadReport, rangeDays]);

  const handleSaveExternal = async () => {
    const cleanGa = ga4Input.trim().toUpperCase();
    const cleanClarity = clarityInput.trim();
    if (cleanGa && !/^G-[A-Z0-9]{4,16}$/.test(cleanGa)) {
      onToast('فرمت شناسه GA4 باید شبیه G-XXXXXXXXXX باشد.', 'err');
      return;
    }
    if (cleanClarity && !/^[a-z0-9]{6,20}$/i.test(cleanClarity)) {
      onToast('فرمت شناسه Microsoft Clarity معتبر نیست.', 'err');
      return;
    }
    setSavingExt(true);
    const res = await saveSettings({
      ...settings,
      seoDefaults: {
        ...settings.seoDefaults,
        ga4MeasurementId: cleanGa,
        clarityProjectId: cleanClarity,
      },
    });
    setSavingExt(false);
    if (res.ok) onToast('تنظیمات اتصال ابزارهای آنالیز خارجی ذخیره شد.');
    else onToast(res.error || 'خطا در ذخیره تنظیمات.', 'err');
  };

  const handlePing = async () => {
    const res = await checkTelemetryHealth();
    setPingResult(res);
    if (res.ok) onToast(`اتصال دیتابیس آنالیز سالم است (${res.latencyMs}ms).`);
    else onToast(res.error || 'خطا در بررسی اتصال.', 'err');
  };

  const handlePruneConfirm = async () => {
    if (!pruneDays) return;
    const days = pruneDays;
    setPruneDays(null);
    const res = await pruneOldAnalytics(days);
    if (res.ok) {
      onToast(`لاگ‌های قدیمی‌تر از ${days} روز پاک‌سازی شدند.`);
      await loadReport(rangeDays);
    } else {
      onToast(res.error || 'خطا در پاک‌سازی لاگ‌ها.', 'err');
    }
  };

  if (!isCloudConnected || !userEmail) {
    return (
      <div className="rounded-2xl border border-[#DDD7CE] bg-white p-8 text-center">
        <BarChart3 className="mx-auto mb-3 h-10 w-10 text-[#A58B68]" />
        <h2 className="text-base font-extrabold text-[#252525]">
          برای مشاهده آمار واقعی سایت وارد حساب مدیر شوید
        </h2>
        <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-[#77736D]">
          داده‌های آنالیز و مانیتورینگ مستقیماً در جداول امن Supabase با RLS ثبت و فقط برای مدیران
          احرازهویت‌شده قابل مشاهده هستند. هیچ عدد ساختگی در این بخش نمایش داده نمی‌شود.
        </p>
      </div>
    );
  }

  const s = report?.summary;
  const pvDelta = s ? calcDelta(s.pageviews, s.prevPageviews) : null;
  const visDelta = s ? calcDelta(s.visitors, s.prevVisitors) : null;
  const sesDelta = s ? calcDelta(s.sessions, s.prevSessions) : null;
  const convDelta = s ? calcDelta(s.conversions, s.prevConversions) : null;
  const convRate = s && s.sessions > 0 ? ((s.conversions / s.sessions) * 100).toFixed(1) : '0.0';

  const renderDelta = (delta: { pct: number; positive: boolean } | null) => {
    if (!delta) return <span className="text-[10px] text-[#77736D]">داده دوره قبل موجود نیست</span>;
    return (
      <span
        className={`inline-flex items-center gap-0.5 text-[11px] font-bold ${
          delta.positive ? 'text-emerald-700' : 'text-red-600'
        }`}
      >
        {delta.positive ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
        {delta.pct}% نسبت به دوره قبل
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Controls & Live Indicator */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#DDD7CE] bg-white p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-base font-black text-[#252525]">مرکز آنالیز و مانیتورینگ زنده</h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              {report ? `${report.liveVisitors15m} بازدیدکننده فعال (۱۵ دقیقه اخیر)` : 'در حال اتصال...'}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#77736D]">
            ردیابی اختصاصی First-Party بدون کوکی تبلیغاتی و بدون ارسال IP؛ مقاوم در برابر مسدودکننده تبلیغات.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={rangeDays}
            onChange={(e) => setRangeDays(Number(e.target.value))}
            className="rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 text-xs font-bold text-[#252525] outline-none focus:border-[#A58B68]"
          >
            {RANGE_OPTIONS.map((o) => (
              <option key={o.days} value={o.days}>
                {o.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => loadReport(rangeDays)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs font-bold text-[#252525] transition hover:border-[#A58B68] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            به‌روزرسانی
          </button>

          <button
            type="button"
            disabled={!report}
            onClick={() => report && downloadAnalyticsCsv(report)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#252525] px-3.5 py-2 text-xs font-bold text-[#F7F6F2] transition hover:bg-[#A58B68] disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            خروجی CSV
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>خطا در دریافت گزارش از Supabase: {error}</span>
        </div>
      )}

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'overview', label: 'نمای کلی و ترافیک', icon: BarChart3 },
          { id: 'audience', label: 'منابع و دستگاه‌ها', icon: Globe },
          { id: 'funnel', label: 'قیف تبدیل و تعامل', icon: MousePointerClick },
          {
            id: 'health',
            label: `سلامت و سرعت${s?.errorCount ? ` (${s.errorCount})` : ''}`,
            icon: Gauge,
          },
          { id: 'settings', label: 'اتصال و نگهداری', icon: ShieldCheck },
        ].map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as SubTab)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                active
                  ? 'bg-[#252525] text-[#F7F6F2]'
                  : 'border border-[#DDD7CE] bg-white text-[#77736D] hover:border-[#A58B68] hover:text-[#252525]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* KPI Strip (Always visible) */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#77736D]">
            <span>کل بازدید صفحات</span>
            <Eye className="h-4 w-4 text-[#A58B68]" />
          </div>
          <div className="mt-2.5 text-3xl font-black text-[#252525] tabular-nums">
            {s?.pageviews ?? 0}
          </div>
          <div className="mt-1.5">{renderDelta(pvDelta)}</div>
        </div>

        <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#77736D]">
            <span>بازدیدکنندگان یکتا</span>
            <Users className="h-4 w-4 text-[#A58B68]" />
          </div>
          <div className="mt-2.5 text-3xl font-black text-[#252525] tabular-nums">
            {s?.visitors ?? 0}
          </div>
          <div className="mt-1.5">{renderDelta(visDelta)}</div>
        </div>

        <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#77736D]">
            <span>نشست‌ها و زمان حضور</span>
            <Clock className="h-4 w-4 text-[#A58B68]" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-black text-[#252525] tabular-nums">{s?.sessions ?? 0}</span>
            <span className="text-[11px] font-semibold text-[#77736D]">
              · میانگین {formatDuration(s?.avgDurationSec ?? 0)}
            </span>
          </div>
          <div className="mt-1.5">{renderDelta(sesDelta)}</div>
        </div>

        <div className="rounded-2xl border border-[#C9BBA7] bg-[#FFFBF2] p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#77736D]">
            <span>تبدیل واقعی (CTA)</span>
            <MousePointerClick className="h-4 w-4 text-[#A58B68]" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-black text-[#252525] tabular-nums">{s?.conversions ?? 0}</span>
            <span className="rounded-full bg-[#A58B68]/15 px-2 py-0.5 text-[10px] font-bold text-[#A58B68]">
              نرخ تبدیل {convRate}%
            </span>
          </div>
          <div className="mt-1.5">{renderDelta(convDelta)}</div>
        </div>
      </div>

      {/* TAB 1: OVERVIEW */}
      {subTab === 'overview' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#252525]">
                روند بازدید و کاربران یکتا ({RANGE_OPTIONS.find((r) => r.days === rangeDays)?.label})
              </h3>
              <span className="text-[11px] text-[#77736D]">
                مجموع رویدادهای ثبت‌شده: <strong className="text-[#252525] tabular-nums">{s?.totalEvents ?? 0}</strong>
              </span>
            </div>
            {report && report.trend.length > 0 ? (
              <TrendAreaChart data={report.trend} />
            ) : (
              <div className="flex h-48 items-center justify-center text-xs text-[#77736D]">
                {loading ? 'در حال بارگذاری نمودار...' : 'هنوز بازدیدی در این بازه ثبت نشده است.'}
              </div>
            )}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Top Pages */}
            <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold text-[#252525]">
                <Layers className="h-4 w-4 text-[#A58B68]" /> صفحات پربازدید
              </h3>
              {report && report.topPages.length > 0 ? (
                <div className="space-y-2.5">
                  {report.topPages.map((p) => {
                    const maxV = Math.max(1, report.topPages[0].views);
                    return (
                      <div key={p.path} className="space-y-1">
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <span dir="ltr" className="truncate font-mono text-[#252525]">
                            {p.path}
                          </span>
                          <span className="shrink-0 font-mono text-[11px] font-bold text-[#77736D] tabular-nums">
                            {p.views} بازدید · {p.visitors} یکتا
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-[#EEECE6]">
                          <div className="h-full rounded-full bg-[#A58B68]" style={{ width: `${(p.views / maxV) * 100}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="py-6 text-center text-xs text-[#77736D]">داده‌ای در این بازه ثبت نشده است.</p>
              )}
            </div>

            {/* Top Projects */}
            <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold text-[#252525]">
                <ImageIcon className="h-4 w-4 text-[#A58B68]" /> پروژه‌های محبوب
              </h3>
              {report && report.topProjects.length > 0 ? (
                <div className="space-y-2.5">
                  {report.topProjects.map((p) => {
                    const maxV = Math.max(1, report.topProjects[0].views);
                    return (
                      <div key={p.slug} className="space-y-1">
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <span className="truncate font-semibold text-[#252525]">
                            {projectTitleMap.get(p.slug) || p.slug}
                          </span>
                          <span className="shrink-0 font-mono text-[11px] font-bold text-[#77736D] tabular-nums">
                            {p.views} نمایش · {p.visitors} یکتا
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-[#EEECE6]">
                          <div className="h-full rounded-full bg-[#252525]" style={{ width: `${(p.views / maxV) * 100}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="py-6 text-center text-xs text-[#77736D]">هنوز بازدید پروژه‌ای ثبت نشده است.</p>
              )}
            </div>
          </div>

          {/* Live Recent Events Feed */}
          <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold text-[#252525]">
              <Activity className="h-4 w-4 text-[#A58B68]" /> فید زنده آخرین رویدادها
            </h3>
            {report && report.recentEvents.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-right text-xs">
                  <thead>
                    <tr className="border-b border-[#EEECE6] text-[11px] text-[#77736D]">
                      <th className="pb-2 font-semibold">زمان</th>
                      <th className="pb-2 font-semibold">رویداد</th>
                      <th className="pb-2 font-semibold">مسیر</th>
                      <th className="pb-2 font-semibold">جزئیات / هدف</th>
                      <th className="pb-2 font-semibold">دستگاه</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3EFE8]">
                    {report.recentEvents.map((ev) => (
                      <tr key={ev.id} className="hover:bg-[#F7F6F2]/70">
                        <td className="py-2.5 text-[11px] text-[#77736D] whitespace-nowrap">{formatTimeAgo(ev.created_at)}</td>
                        <td className="py-2.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              ['whatsapp_click', 'map_click', 'phone_click', 'email_click'].includes(ev.event_type)
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-[#EEECE6] text-[#252525]'
                            }`}
                          >
                            {EVENT_LABELS[ev.event_type] || ev.event_type}
                          </span>
                        </td>
                        <td dir="ltr" className="py-2.5 font-mono text-[11px] text-[#252525]">
                          {ev.path}
                        </td>
                        <td className="max-w-[200px] truncate py-2.5 text-[11px] text-[#77736D]">
                          {ev.target || ev.referrer_host || '—'}
                        </td>
                        <td className="py-2.5 text-[11px] text-[#77736D]">
                          {DEVICE_LABELS[ev.device_type] || ev.device_type} · {ev.browser}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="py-8 text-center text-xs text-[#77736D]">
                به‌محض اینکه کاربری وارد صفحات عمومی سایت شود، رویدادهای واقعی در این جدول نمایش داده می‌شوند.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: AUDIENCE, REFERRERS, DEVICES */}
      {subTab === 'audience' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5">
            <h3 className="mb-4 text-sm font-extrabold text-[#252525]">توزیع دستگاه کاربران</h3>
            <DeviceDonutChart items={report?.devices ?? []} />
          </div>

          <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5">
            <h3 className="mb-4 text-sm font-extrabold text-[#252525]">منابع ورودی (Referrers)</h3>
            {report && report.referrers.length > 0 ? (
              <div className="space-y-2">
                {report.referrers.map((r) => (
                  <div key={r.name} className="flex items-center justify-between rounded-xl bg-[#F7F6F2] px-3.5 py-2.5 text-xs">
                    <span dir={r.name.includes('مستقیم') ? 'rtl' : 'ltr'} className="font-semibold text-[#252525]">
                      {r.name}
                    </span>
                    <span className="font-mono font-bold text-[#A58B68] tabular-nums">{r.count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-6 text-center text-xs text-[#77736D]">منبع ورودی ثبت نشده است.</p>
            )}
          </div>

          <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5">
            <h3 className="mb-4 text-sm font-extrabold text-[#252525]">مرورگرها</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {(report?.browsers ?? []).length > 0 ? (
                report!.browsers.map((b) => (
                  <div key={b.name} className="flex items-center justify-between rounded-xl bg-[#F7F6F2] px-3.5 py-2.5 text-xs">
                    <span className="font-semibold text-[#252525]">{b.name}</span>
                    <span className="font-mono font-bold text-[#252525] tabular-nums">{b.count}</span>
                  </div>
                ))
              ) : (
                <p className="col-span-2 py-4 text-center text-xs text-[#77736D]">داده‌ای موجود نیست.</p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5">
            <h3 className="mb-4 text-sm font-extrabold text-[#252525]">سیستم‌عامل‌ها</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {(report?.operatingSystems ?? []).length > 0 ? (
                report!.operatingSystems.map((o) => (
                  <div key={o.name} className="flex items-center justify-between rounded-xl bg-[#F7F6F2] px-3.5 py-2.5 text-xs">
                    <span className="font-semibold text-[#252525]">{o.name}</span>
                    <span className="font-mono font-bold text-[#252525] tabular-nums">{o.count}</span>
                  </div>
                ))
              ) : (
                <p className="col-span-2 py-4 text-center text-xs text-[#77736D]">داده‌ای موجود نیست.</p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold text-[#252525]">
              <Search className="h-4 w-4 text-[#A58B68]" /> عبارات جستجوشده در نمونه‌کارها
            </h3>
            {report && report.topQueries.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {report.topQueries.map((q) => (
                  <span key={q.query} className="inline-flex items-center gap-2 rounded-full border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-1.5 text-xs">
                    <span className="font-semibold text-[#252525]">{q.query}</span>
                    <span className="rounded-full bg-[#252525] px-1.5 text-[10px] font-bold text-white tabular-nums">{q.count}</span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="py-4 text-center text-xs text-[#77736D]">هنوز جستجویی ثبت نشده است.</p>
            )}
          </div>

          <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5">
            <h3 className="mb-4 text-sm font-extrabold text-[#252525]">کمپین‌ها (UTM Source) & مقالات محبوب</h3>
            {(report?.utmSources ?? []).length > 0 ? (
              <div className="mb-4 space-y-2">
                {report!.utmSources.map((u) => (
                  <div key={u.name} className="flex items-center justify-between rounded-xl bg-[#FFFBF2] px-3.5 py-2 text-xs">
                    <span dir="ltr" className="font-mono font-bold text-[#A58B68]">{u.name}</span>
                    <span className="font-mono font-bold text-[#252525] tabular-nums">{u.count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mb-3 text-xs text-[#77736D]">لینک‌های کمپین (مثل `?utm_source=instagram`) به‌صورت خودکار این‌جا تفکیک می‌شوند.</p>
            )}
            {(report?.topPosts ?? []).length > 0 && (
              <div className="space-y-1.5 border-t border-[#EEECE6] pt-3">
                {report!.topPosts.map((p) => (
                  <div key={p.slug} className="flex items-center justify-between text-xs">
                    <span className="truncate text-[#252525]">{postTitleMap.get(p.slug) || p.slug}</span>
                    <span className="font-mono text-[11px] font-bold text-[#77736D]">{p.views}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: CONVERSION FUNNEL */}
      {subTab === 'funnel' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'کلیک سفارش واتساپ', value: s?.whatsappClicks ?? 0, icon: MessageCircle, color: 'text-emerald-700 bg-emerald-50' },
              { label: 'کلیک مسیریابی گوگل مپ', value: s?.mapClicks ?? 0, icon: MapPin, color: 'text-[#A58B68] bg-[#A58B68]/10' },
              { label: 'کلیک شماره تماس', value: s?.phoneClicks ?? 0, icon: Phone, color: 'text-[#252525] bg-[#EEECE6]' },
              { label: 'کلیک ایمیل', value: s?.emailClicks ?? 0, icon: Mail, color: 'text-amber-700 bg-amber-50' },
            ].map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.label} className="flex items-center gap-3 rounded-2xl border border-[#DDD7CE] bg-white p-5">
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${c.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-[#77736D]">{c.label}</div>
                    <div className="text-2xl font-black text-[#252525] tabular-nums">{c.value}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl border border-[#DDD7CE] bg-white p-6">
            <h3 className="mb-1 text-sm font-extrabold text-[#252525]">قیف تبدیل مخاطب به سفارش</h3>
            <p className="mb-5 text-xs text-[#77736D]">
              نشان می‌دهد چه درصدی از نشست‌های سایت از بازدید ساده تا مشاهده پروژه و کلیک روی CTA پیش رفته‌اند.
            </p>
            <div className="space-y-4">
              {[
                { label: '۱. ورود به سایت (Sessions)', val: report?.funnel.visitors ?? 0 },
                { label: '۲. مشاهده صفحه اختصاصی پروژه', val: report?.funnel.projectSessions ?? 0 },
                { label: '۳. تعامل عمیق (اسکرول ≥ ۷۵٪)', val: report?.funnel.engagedSessions ?? 0 },
                { label: '۴. بزرگ‌نمایی تصاویر (Lightbox)', val: report?.funnel.lightboxSessions ?? 0 },
                { label: '۵. اقدام به ارتباط (واتساپ / نقشه / تماس)', val: report?.funnel.conversionSessions ?? 0 },
              ].map((step) => {
                const base = Math.max(1, report?.funnel.visitors ?? 0);
                const pct = report?.funnel.visitors ? Math.round((step.val / base) * 100) : 0;
                return (
                  <div key={step.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#252525]">{step.label}</span>
                      <span className="font-mono text-[11px] font-bold text-[#77736D] tabular-nums">
                        {step.val} نشست ({pct}%)
                      </span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-[#EEECE6]">
                      <div
                        className="h-full rounded-full bg-gradient-to-l from-[#A58B68] to-[#252525] transition-all duration-500"
                        style={{ width: `${Math.max(step.val > 0 ? 4 : 0, Math.min(100, pct))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-5 grid gap-3 border-t border-[#EEECE6] pt-4 text-xs sm:grid-cols-2">
              <div className="rounded-xl bg-[#F7F6F2] p-3">
                میانگین عمق اسکرول: <strong className="text-[#252525] tabular-nums">{s?.avgScrollPct ?? 0}%</strong>
              </div>
              <div className="rounded-xl bg-[#F7F6F2] p-3">
                تعداد بازکردن Lightbox: <strong className="text-[#252525] tabular-nums">{s?.lightboxOpens ?? 0} بار</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SITE HEALTH & CORE WEB VITALS */}
      {subTab === 'health' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#DDD7CE] bg-white p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#252525]">
                <Gauge className="h-4 w-4 text-[#A58B68]" /> شاخص‌های واقعی سرعت و تجربه کاربری (Core Web Vitals · p75)
              </h3>
              <span className="text-[11px] text-[#77736D]">اندازه‌گیری‌شده روی مرورگر بازدیدکنندگان واقعی</span>
            </div>

            {report && report.webVitals.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {report.webVitals.map((v) => {
                  const meta = VITAL_META[v.name];
                  const rating =
                    v.p75 <= meta.goodMax ? 'good' : v.p75 <= meta.warnMax ? 'warn' : 'poor';
                  const total = Math.max(1, v.samples);
                  return (
                    <div key={v.name} className="rounded-xl border border-[#EEECE6] bg-[#F7F6F2] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#252525]">{meta.title}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            rating === 'good'
                              ? 'bg-emerald-100 text-emerald-700'
                              : rating === 'warn'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {rating === 'good' ? 'عالی' : rating === 'warn' ? 'نیازمند بهبود' : 'ضعیف'}
                        </span>
                      </div>
                      <div className="mt-2 font-mono text-2xl font-black text-[#252525] tabular-nums">
                        {v.p75}
                        {meta.unit && <span className="mr-1 text-xs font-medium text-[#77736D]">{meta.unit}</span>}
                      </div>
                      <div className="mt-1 text-[10px] text-[#77736D]">
                        {meta.hint} · {v.samples} نمونه
                      </div>
                      <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-[#DDD7CE]">
                        <div className="bg-emerald-500" style={{ width: `${(v.good_count / total) * 100}%` }} />
                        <div className="bg-amber-400" style={{ width: `${(v.warn_count / total) * 100}%` }} />
                        <div className="bg-red-500" style={{ width: `${(v.poor_count / total) * 100}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="py-8 text-center text-xs text-[#77736D]">
                هنوز نمونه Core Web Vitals ثبت نشده است. با بازدید کاربران واقعی از سایت عمومی، مقادیر p75 این‌جا نمایش داده می‌شوند.
              </p>
            )}
          </div>

          {/* Errors & Broken Resources */}
          <div className="rounded-2xl border border-[#DDD7CE] bg-white p-6">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold text-[#252525]">
              <AlertTriangle className="h-4 w-4 text-amber-600" /> مانیتور خطاهای JavaScript و تصاویر خراب
            </h3>
            {report && report.recentErrors.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-right text-xs">
                  <thead>
                    <tr className="border-b border-[#EEECE6] text-[11px] text-[#77736D]">
                      <th className="pb-2 font-semibold">نوع</th>
                      <th className="pb-2 font-semibold">پیام خطا</th>
                      <th className="pb-2 font-semibold">مسیر / منبع</th>
                      <th className="pb-2 font-semibold">تعداد</th>
                      <th className="pb-2 font-semibold">آخرین مشاهده</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3EFE8]">
                    {report.recentErrors.map((err, i) => (
                      <tr key={`${err.kind}-${err.path}-${i}`}>
                        <td className="py-2.5">
                          <span className="rounded bg-red-50 px-2 py-0.5 font-mono text-[10px] font-bold text-red-700">
                            {err.kind}
                          </span>
                        </td>
                        <td className="max-w-[260px] truncate py-2.5 font-medium text-[#252525]">{err.message}</td>
                        <td dir="ltr" className="max-w-[220px] truncate py-2.5 font-mono text-[10px] text-[#77736D]">
                          {err.source || err.path}
                        </td>
                        <td className="py-2.5 font-mono font-bold text-[#252525] tabular-nums">{err.occurrences}</td>
                        <td className="py-2.5 text-[11px] text-[#77736D] whitespace-nowrap">{formatTimeAgo(err.last_seen)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 py-6 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> هیچ خطای جاوااسکریپت یا تصویر خرابی در این بازه ثبت نشده است.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: SETTINGS & RETENTION */}
      {subTab === 'settings' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#DDD7CE] bg-white p-6 space-y-4">
            <h3 className="text-sm font-extrabold text-[#252525]">اتصال اختیاری ابزارهای خارجی (GA4 / Microsoft Clarity)</h3>
            <p className="text-xs leading-6 text-[#77736D]">
              سیستم آنالیز داخلی Supabase هم‌اکنون فعال است و به هیچ سرویس خارجی وابسته نیست. اگر مایل به اتصال هم‌زمان گوگل آنالیتیکس ۴ یا هیت‌مپ Microsoft Clarity هستید، شناسه‌های معتبر را وارد کنید (روی پنل `/admin` بارگذاری نمی‌شوند).
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">Google Analytics 4 (Measurement ID)</label>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="G-XXXXXXXXXX"
                  value={ga4Input}
                  onChange={(e) => setGa4Input(e.target.value)}
                  className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-left font-mono text-xs text-[#252525] outline-none focus:border-[#A58B68]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">Microsoft Clarity (Project ID)</label>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="abc123defg"
                  value={clarityInput}
                  onChange={(e) => setClarityInput(e.target.value)}
                  className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-left font-mono text-xs text-[#252525] outline-none focus:border-[#A58B68]"
                />
              </div>
            </div>
            <button
              type="button"
              disabled={savingExt}
              onClick={handleSaveExternal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#A58B68] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#252525] disabled:opacity-50"
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> {savingExt ? 'در حال ذخیره...' : 'ذخیره تنظیمات اتصال'}
            </button>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#DDD7CE] bg-white p-6 space-y-3">
              <h3 className="text-sm font-extrabold text-[#252525]">بررسی سلامت اتصال دیتابیس آنالیز</h3>
              <p className="text-xs leading-6 text-[#77736D]">
                زمان پاسخ RPC گزارش‌گیری و وضعیت دسترسی RLS را مستقیماً تست کنید.
              </p>
              <button
                type="button"
                onClick={handlePing}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#252525] px-4 py-2 text-xs font-bold text-white hover:bg-[#A58B68]"
              >
                <Activity className="h-3.5 w-3.5" /> تست اتصال زنده
              </button>
              {pingResult && (
                <div
                  className={`rounded-xl border px-3.5 py-2.5 text-xs font-bold ${
                    pingResult.ok
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-red-200 bg-red-50 text-red-700'
                  }`}
                >
                  {pingResult.ok
                    ? `اتصال سالم · زمان پاسخ: ${pingResult.latencyMs}ms`
                    : `خطا: ${pingResult.error}`}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#DDD7CE] bg-white p-6 space-y-3">
              <h3 className="text-sm font-extrabold text-[#252525]">پاک‌سازی لاگ‌های قدیمی (Super Admin)</h3>
              <p className="text-xs leading-6 text-[#77736D]">
                برای سبک نگه داشتن فضای دیتابیس Supabase می‌توانید رویدادهای قدیمی‌تر از بازه انتخابی را حذف کنید.
              </p>
              <div className="flex flex-wrap gap-2">
                {[90, 180, 365].map((d) => (
                  <button
                    key={d}
                    type="button"
                    disabled={userRole !== 'super_admin'}
                    onClick={() => setPruneDays(d)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> حذف قدیمی‌تر از {d} روز
                  </button>
                ))}
              </div>
              {userRole !== 'super_admin' && (
                <p className="text-[10px] text-[#77736D]">این عملیات فقط برای نقش `super_admin` مجاز است.</p>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={pruneDays !== null}
        title="تأیید پاک‌سازی لاگ‌های قدیمی"
        description={`تمام رویدادهای آنالیز و خطاهای قدیمی‌تر از ${pruneDays ?? 180} روز برای همیشه حذف می‌شوند. آیا مطمئن هستید؟`}
        confirmLabel="بله، پاک‌سازی شود"
        cancelLabel="انصراف"
        danger
        onConfirm={handlePruneConfirm}
        onCancel={() => setPruneDays(null)}
      />
    </div>
  );
};
