import React, { useState } from 'react';
import {
  ArrowUpRight,
  ArrowDownRight,
  Info,
  Clock,
  Database,
} from 'lucide-react';
import type { IntelligenceTrendPoint } from '../../../types/analytics';

export const CHANNEL_LABELS: Record<string, string> = {
  google_organic: 'جستجوی ارگانیک گوگل',
  google_ads: 'تبلیغات گوگل (Ads)',
  instagram: 'اینستاگرام',
  facebook: 'فیسبوک',
  pinterest: 'پینترست',
  linkedin: 'لینکدین',
  direct: 'مستقیم (Direct)',
  referral: 'ارجاع خارجی (Referral)',
  email: 'ایمیل مارکتینگ',
  other_search: 'سایر موتورهای جستجو',
  other_social: 'سایر شبکه‌های اجتماعی',
  unknown: 'نامشخص / بدون ارجاع',
};

export const EVENT_LABELS: Record<string, string> = {
  page_view: 'بازدید صفحه',
  page_leave: 'خروج از صفحه',
  project_view: 'مشاهده پروژه',
  blog_view: 'مطالعه مقاله',
  whatsapp_click: 'کلیک واتساپ',
  map_click: 'کلیک گوگل مپ',
  phone_click: 'کلیک تماس',
  email_click: 'کلیک ایمیل',
  address_copy: 'کپی آدرس',
  lightbox_open: 'بازکردن گالری',
  image_impression: 'نمایش تصویر',
  image_click: 'کلیک تصویر',
  image_zoom: 'زوم تصویر',
  image_nav: 'تغییر اسلاید گالری',
  button_click: 'کلیک دکمه',
  section_view: 'مشاهده بخش',
  project_card_click: 'کلیک کارت پروژه',
  nav_click: 'کلیک ناوبری',
  external_click: 'لینک خروجی',
  scroll_depth: 'عمق اسکرول',
  search: 'جستجو',
  filter_change: 'فیلتر',
  custom_event: 'رویداد سفارشی',
  share_click: 'اشتراک‌گذاری',
};

export const DEVICE_LABELS: Record<string, string> = {
  mobile: 'موبایل',
  desktop: 'دسکتاپ',
  tablet: 'تبلت',
};

export function fmtSec(sec: number): string {
  if (!sec || sec <= 0) return '۰ث';
  if (sec < 60) return `${Math.round(sec)}ث`;
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return s > 0 ? `${m}د ${s}ث` : `${m}د`;
}

export function fmtTimeAgo(iso: string): string {
  const diffSec = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return 'لحظاتی پیش';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} دقیقه پیش`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} ساعت پیش`;
  return `${Math.floor(diffSec / 86400)} روز پیش`;
}

export function calcDelta(cur: number, prev: number): { pct: number; positive: boolean } | null {
  if (prev <= 0) return cur > 0 ? { pct: 100, positive: true } : null;
  const pct = Math.round(((cur - prev) / prev) * 100);
  return { pct: Math.abs(pct), positive: pct >= 0 };
}

export const SectionHeader: React.FC<{
  title: string;
  subtitle?: string;
  source?: string;
  generatedAt?: string;
  action?: React.ReactNode;
}> = ({ title, subtitle, source = 'Supabase First-Party', generatedAt, action }) => (
  <div className="flex flex-col gap-3 rounded-2xl border border-[#E8E5DF] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
    <div className="min-w-0">
      <h2 className="text-base font-black text-[#252525]">{title}</h2>
      {subtitle && <p className="mt-1 text-xs leading-5 text-[#77736D]">{subtitle}</p>}
      <div className="mt-2 flex flex-wrap items-center gap-3 text-[10px] text-[#77736D]">
        <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F6F2] px-2 py-0.5 font-semibold">
          <Database className="h-3 w-3 text-[#A58B68]" /> منبع: {source}
        </span>
        {generatedAt && (
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" /> به‌روزرسانی: {new Date(generatedAt).toLocaleTimeString('fa-IR')}
          </span>
        )}
      </div>
    </div>
    {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
  </div>
);

export const MetricCard: React.FC<{
  label: string;
  value: string | number;
  prevValue?: string | number;
  delta?: { pct: number; positive: boolean } | null;
  invertDelta?: boolean;
  spark?: number[];
  hint: string;
  source?: string;
  accent?: boolean;
}> = ({ label, value, prevValue, delta, invertDelta = false, spark, hint, source = 'First-Party', accent = false }) => {
  const isGood = delta ? (invertDelta ? !delta.positive : delta.positive) : true;
  const maxS = spark && spark.length ? Math.max(1, ...spark) : 1;
  const pts =
    spark && spark.length > 1
      ? spark.map((v, i) => `${(i / (spark.length - 1)) * 100},${24 - (v / maxS) * 20}`).join(' ')
      : '';

  return (
    <div
      className={`group relative rounded-2xl border p-4 transition hover:border-[#A58B68] ${
        accent ? 'border-[#C9BBA7] bg-[#FFFBF2]' : 'border-[#E8E5DF] bg-white'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-semibold text-[#77736D]">{label}</span>
        <span className="relative cursor-help text-[#A58B68]/70 hover:text-[#A58B68]" title={`${hint} — منبع: ${source}`}>
          <Info className="h-3.5 w-3.5" />
        </span>
      </div>

      <div className="mt-2 flex items-end justify-between gap-2">
        <div className="text-2xl font-black text-[#252525] tabular-nums">{value}</div>
        {pts && (
          <svg viewBox="0 0 100 26" className="h-6 w-16 shrink-0 overflow-visible" style={{ direction: 'ltr' }}>
            <polyline fill="none" stroke={accent ? '#A58B68' : '#252525'} strokeOpacity="0.6" strokeWidth="1.8" points={pts} />
          </svg>
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-[10px]">
        {delta ? (
          <span className={`inline-flex items-center gap-0.5 font-bold ${isGood ? 'text-emerald-700' : 'text-red-600'}`}>
            {delta.positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {delta.pct}%
          </span>
        ) : (
          <span className="text-[#77736D]">بدون مقایسه</span>
        )}
        {prevValue !== undefined && (
          <span className="text-[#77736D] tabular-nums">قبل: {prevValue}</span>
        )}
      </div>
    </div>
  );
};

export const EmptyPanel: React.FC<{ title?: string; message?: string }> = ({
  title = 'داده‌ای موجود نیست',
  message = 'در بازه زمانی و فیلترهای انتخاب‌شده هنوز رویداد واقعی ثبت نشده است. هیچ داده ساختگی نمایش داده نمی‌شود.',
}) => (
  <div className="rounded-xl border border-dashed border-[#E8E5DF] bg-[#F7F6F2]/70 px-5 py-8 text-center">
    <div className="text-xs font-extrabold text-[#252525]">{title}</div>
    <p className="mx-auto mt-1.5 max-w-md text-[11px] leading-5 text-[#77736D]">{message}</p>
  </div>
);

export const HBarList: React.FC<{
  items: { label: string; value: number; sub?: string; ltr?: boolean; onClick?: () => void }[];
  color?: string;
}> = ({ items, color = '#A58B68' }) => {
  if (!items.length) return <EmptyPanel />;
  const maxV = Math.max(1, ...items.map((x) => x.value));
  return (
    <div className="space-y-2.5">
      {items.map((item, idx) => (
        <div
          key={`${item.label}-${idx}`}
          onClick={item.onClick}
          className={item.onClick ? 'cursor-pointer rounded-lg p-1 -m-1 transition hover:bg-[#F7F6F2]' : ''}
        >
          <div className="flex items-center justify-between gap-3 text-xs">
            <span dir={item.ltr ? 'ltr' : 'rtl'} className="truncate font-semibold text-[#252525]">
              {item.label}
            </span>
            <span className="shrink-0 font-mono text-[11px] font-bold text-[#77736D] tabular-nums">
              {item.value}
              {item.sub ? ` · ${item.sub}` : ''}
            </span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#EEECE6]">
            <div className="h-full rounded-full transition-all" style={{ width: `${(item.value / maxV) * 100}%`, backgroundColor: color }} />
          </div>
        </div>
      ))}
    </div>
  );
};

export const DonutRing: React.FC<{
  items: { label: string; value: number }[];
  centerLabel?: string;
}> = ({ items, centerLabel = 'نشست' }) => {
  const total = items.reduce((s, x) => s + x.value, 0);
  const colors = ['#A58B68', '#252525', '#C9BBA7', '#77736D', '#4A4640'];
  const r = 44;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  if (total === 0) return <EmptyPanel />;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative h-28 w-28 shrink-0">
        <svg viewBox="0 0 112 112" className="h-full w-full -rotate-90">
          <circle cx="56" cy="56" r={r} fill="none" stroke="#EEECE6" strokeWidth="12" />
          {items.map((item, i) => {
            const dash = (item.value / total) * circ;
            const el = (
              <circle
                key={`${item.label}-${i}`}
                cx="56"
                cy="56"
                r={r}
                fill="none"
                stroke={colors[i % colors.length]}
                strokeWidth="12"
                strokeDasharray={`${dash} ${circ - dash}`}
                strokeDashoffset={-offset}
              />
            );
            offset += dash;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-lg font-black text-[#252525] tabular-nums">{total}</span>
          <span className="text-[10px] text-[#77736D]">{centerLabel}</span>
        </div>
      </div>
      <div className="w-full flex-1 space-y-2">
        {items.map((item, i) => (
          <div key={`${item.label}-${i}`} className="flex items-center justify-between rounded-lg bg-[#F7F6F2] px-3 py-1.5 text-xs">
            <span className="inline-flex items-center gap-2 font-semibold text-[#252525]">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colors[i % colors.length] }} />
              {item.label}
            </span>
            <span className="font-mono text-[11px] font-bold text-[#252525] tabular-nums">
              {Math.round((item.value / total) * 100)}% ({item.value})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const IntelligenceTrendChart: React.FC<{ data: IntelligenceTrendPoint[] }> = ({ data }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  if (!data.length) return <EmptyPanel />;

  const w = 740;
  const h = 230;
  const pad = { top: 18, right: 18, bottom: 30, left: 40 };
  const innerW = w - pad.left - pad.right;
  const innerH = h - pad.top - pad.bottom;
  const maxVal = Math.max(4, ...data.map((d) => Math.max(d.pageviews, d.users, d.sessions)));
  const xStep = data.length > 1 ? innerW / (data.length - 1) : innerW / 2;
  const toX = (i: number) => (data.length > 1 ? pad.left + i * xStep : pad.left + innerW / 2);
  const toY = (v: number) => pad.top + innerH - (v / maxVal) * innerH;

  const pvLine = data.map((d, i) => `${toX(i)},${toY(d.pageviews)}`).join(' ');
  const uLine = data.map((d, i) => `${toX(i)},${toY(d.users)}`).join(' ');
  const pvArea = `${toX(0)},${pad.top + innerH} ${pvLine} ${toX(data.length - 1)},${pad.top + innerH}`;
  const stride = Math.max(1, Math.ceil(data.length / 8));
  const active = hoverIdx !== null ? data[hoverIdx] : null;

  return (
    <div className="relative" dir="ltr">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-[220px] w-full overflow-visible sm:h-[250px]">
        <defs>
          <linearGradient id="intelPvGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#A58B68" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#A58B68" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = pad.top + innerH * (1 - t);
          return (
            <g key={t}>
              <line x1={pad.left} x2={w - pad.right} y1={y} y2={y} stroke="#E8E5DF" strokeDasharray="3 3" />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#77736D">
                {Math.round(maxVal * t)}
              </text>
            </g>
          );
        })}
        <polygon points={pvArea} fill="url(#intelPvGrad)" />
        {data.length > 1 && (
          <>
            <polyline fill="none" stroke="#A58B68" strokeWidth="2.4" strokeLinejoin="round" points={pvLine} />
            <polyline fill="none" stroke="#252525" strokeWidth="1.9" strokeDasharray="4 3" points={uLine} />
          </>
        )}
        {data.map((d, i) => {
          const cx = toX(i);
          return (
            <g key={`${d.label}-${i}`}>
              {(i % stride === 0 || i === data.length - 1) && (
                <text x={cx} y={h - 8} textAnchor="middle" fontSize="9.5" fill="#77736D">
                  {d.label}
                </text>
              )}
              {(data.length <= 16 || hoverIdx === i) && (
                <>
                  <circle cx={cx} cy={toY(d.pageviews)} r={hoverIdx === i ? 5 : 2.8} fill="#A58B68" stroke="#fff" strokeWidth="1.5" />
                  <circle cx={cx} cy={toY(d.users)} r={hoverIdx === i ? 4.5 : 2.2} fill="#252525" stroke="#fff" strokeWidth="1.5" />
                </>
              )}
              {hoverIdx === i && (
                <line x1={cx} x2={cx} y1={pad.top} y2={pad.top + innerH} stroke="#A58B68" strokeDasharray="2 2" />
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
          className="pointer-events-none absolute top-2 z-10 min-w-[150px] rounded-xl border border-[#E8E5DF] bg-[#252525]/95 px-3 py-2 text-[11px] text-[#F7F6F2] shadow-xl"
          style={{
            left: hoverIdx > data.length / 2 ? '12px' : undefined,
            right: hoverIdx <= data.length / 2 ? '12px' : undefined,
          }}
        >
          <div className="mb-1 font-mono text-[10px] text-[#C5A16B]">{active.label}</div>
          <div className="flex justify-between gap-4"><span>بازدید صفحه:</span><strong className="tabular-nums">{active.pageviews}</strong></div>
          <div className="flex justify-between gap-4"><span>کاربران یکتا:</span><strong className="tabular-nums">{active.users}</strong></div>
          <div className="flex justify-between gap-4"><span>نشست‌ها:</span><strong className="tabular-nums">{active.sessions}</strong></div>
          <div className="flex justify-between gap-4 text-emerald-300"><span>تبدیل:</span><strong className="tabular-nums">{active.conversions}</strong></div>
        </div>
      )}

      <div dir="rtl" className="mt-2 flex flex-wrap items-center justify-center gap-5 text-[11px] text-[#77736D]">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#A58B68]" /> بازدید صفحه</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#252525]" /> کاربران یکتا</span>
      </div>
    </div>
  );
};
