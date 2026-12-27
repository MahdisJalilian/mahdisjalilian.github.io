import React from 'react';
import { Calendar, RefreshCw, Download, Filter, Globe } from 'lucide-react';
import { CHANNEL_LABELS } from './AnalyticsPrimitives';

export type DatePreset =
  | 'today'
  | 'yesterday'
  | '7d'
  | '14d'
  | '30d'
  | '90d'
  | '6m'
  | '12m'
  | 'custom';

export type CompareMode = 'prev_period' | 'prev_month' | 'prev_year';

export const DATE_PRESETS: { id: DatePreset; label: string }[] = [
  { id: 'today', label: 'امروز' },
  { id: 'yesterday', label: 'دیروز' },
  { id: '7d', label: '۷ روز' },
  { id: '14d', label: '۱۴ روز' },
  { id: '30d', label: '۳۰ روز' },
  { id: '90d', label: '۹۰ روز' },
  { id: '6m', label: '۶ ماه' },
  { id: '12m', label: '۱۲ ماه' },
  { id: 'custom', label: 'بازه دلخواه' },
];

export function computeDateRange(
  preset: DatePreset,
  compare: CompareMode,
  customStart: string,
  customEnd: string
): { startAt: string; endAt: string; prevStartAt: string; prevEndAt: string } {
  const now = new Date();
  let start = new Date(now);
  let end = new Date(now);

  switch (preset) {
    case 'today':
      start.setHours(0, 0, 0, 0);
      break;
    case 'yesterday':
      start.setDate(start.getDate() - 1);
      start.setHours(0, 0, 0, 0);
      end = new Date(start);
      end.setHours(23, 59, 59, 999);
      break;
    case '7d':
      start.setDate(start.getDate() - 7);
      break;
    case '14d':
      start.setDate(start.getDate() - 14);
      break;
    case '30d':
      start.setDate(start.getDate() - 30);
      break;
    case '90d':
      start.setDate(start.getDate() - 90);
      break;
    case '6m':
      start.setMonth(start.getMonth() - 6);
      break;
    case '12m':
      start.setFullYear(start.getFullYear() - 1);
      break;
    case 'custom': {
      const s = customStart ? new Date(`${customStart}T00:00:00`) : new Date(now.getTime() - 30 * 86400000);
      const e = customEnd ? new Date(`${customEnd}T23:59:59`) : now;
      start = Number.isNaN(s.getTime()) ? new Date(now.getTime() - 30 * 86400000) : s;
      end = Number.isNaN(e.getTime()) ? now : e;
      break;
    }
  }

  const spanMs = Math.max(3600000, end.getTime() - start.getTime());
  let prevStart = new Date(start.getTime() - spanMs);
  let prevEnd = new Date(start.getTime());

  if (compare === 'prev_month') {
    prevStart = new Date(start);
    prevEnd = new Date(end);
    prevStart.setMonth(prevStart.getMonth() - 1);
    prevEnd.setMonth(prevEnd.getMonth() - 1);
  } else if (compare === 'prev_year') {
    prevStart = new Date(start);
    prevEnd = new Date(end);
    prevStart.setFullYear(prevStart.getFullYear() - 1);
    prevEnd.setFullYear(prevEnd.getFullYear() - 1);
  }

  return {
    startAt: start.toISOString(),
    endAt: end.toISOString(),
    prevStartAt: prevStart.toISOString(),
    prevEndAt: prevEnd.toISOString(),
  };
}

export const AnalyticsDateBar: React.FC<{
  preset: DatePreset;
  setPreset: (p: DatePreset) => void;
  compare: CompareMode;
  setCompare: (c: CompareMode) => void;
  customStart: string;
  setCustomStart: (s: string) => void;
  customEnd: string;
  setCustomEnd: (s: string) => void;
  channel: string;
  setChannel: (c: string) => void;
  device: string;
  setDevice: (d: string) => void;
  loading: boolean;
  onRefresh: () => void;
  onExportCsv: () => void;
}> = ({
  preset,
  setPreset,
  compare,
  setCompare,
  customStart,
  setCustomStart,
  customEnd,
  setCustomEnd,
  channel,
  setChannel,
  device,
  setDevice,
  loading,
  onRefresh,
  onExportCsv,
}) => {
  const tz = (() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Tehran';
    } catch {
      return 'Asia/Tehran';
    }
  })();

  return (
    <div className="space-y-3 rounded-2xl border border-[#E8E5DF] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <Calendar className="ml-1 h-4 w-4 text-[#A58B68]" />
          {DATE_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPreset(p.id)}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                preset === p.id
                  ? 'bg-[#252525] text-[#F7F6F2]'
                  : 'bg-[#F7F6F2] text-[#77736D] hover:text-[#252525]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="hidden items-center gap-1 rounded-full bg-[#F7F6F2] px-2.5 py-1 text-[10px] font-mono text-[#77736D] sm:inline-flex">
            <Globe className="h-3 w-3 text-[#A58B68]" /> {tz}
          </span>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E5DF] bg-[#F7F6F2] px-3 py-1.5 text-[11px] font-bold text-[#252525] hover:border-[#A58B68] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            به‌روزرسانی
          </button>
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#A58B68] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#252525]"
          >
            <Download className="h-3.5 w-3.5" />
            CSV
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 border-t border-[#F0EDE7] pt-3">
        <Filter className="h-3.5 w-3.5 text-[#77736D]" />
        {preset === 'custom' && (
          <>
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="rounded-lg border border-[#E8E5DF] bg-[#F7F6F2] px-2.5 py-1.5 text-[11px] text-[#252525]"
            />
            <span className="text-[11px] text-[#77736D]">تا</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="rounded-lg border border-[#E8E5DF] bg-[#F7F6F2] px-2.5 py-1.5 text-[11px] text-[#252525]"
            />
          </>
        )}

        <select
          value={compare}
          onChange={(e) => setCompare(e.target.value as CompareMode)}
          className="rounded-lg border border-[#E8E5DF] bg-[#F7F6F2] px-2.5 py-1.5 text-[11px] font-semibold text-[#252525]"
        >
          <option value="prev_period">مقایسه با دوره قبل</option>
          <option value="prev_month">مقایسه با ماه قبل</option>
          <option value="prev_year">مقایسه با سال قبل</option>
        </select>

        <select
          value={channel}
          onChange={(e) => setChannel(e.target.value)}
          className="rounded-lg border border-[#E8E5DF] bg-[#F7F6F2] px-2.5 py-1.5 text-[11px] font-semibold text-[#252525]"
        >
          <option value="">همه کانال‌های ورودی</option>
          {Object.entries(CHANNEL_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>

        <select
          value={device}
          onChange={(e) => setDevice(e.target.value)}
          className="rounded-lg border border-[#E8E5DF] bg-[#F7F6F2] px-2.5 py-1.5 text-[11px] font-semibold text-[#252525]"
        >
          <option value="">همه دستگاه‌ها</option>
          <option value="mobile">موبایل</option>
          <option value="desktop">دسکتاپ</option>
          <option value="tablet">تبلت</option>
        </select>

        {(channel || device) && (
          <button
            type="button"
            onClick={() => {
              setChannel('');
              setDevice('');
            }}
            className="text-[11px] font-bold text-[#A58B68] hover:underline"
          >
            پاک کردن فیلترها
          </button>
        )}
      </div>
    </div>
  );
};
