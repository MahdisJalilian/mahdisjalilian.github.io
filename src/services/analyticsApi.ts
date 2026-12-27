import { supabase } from '../lib/supabase';
import type { AnalyticsReport } from '../types/analytics';

export async function fetchAnalyticsReport(
  days = 30
): Promise<{ data: AnalyticsReport | null; error?: string }> {
  if (!supabase) return { data: null, error: 'Supabase متصل نیست.' };
  const { data, error } = await supabase.rpc('cms_analytics_report', { p_days: days });
  if (error) return { data: null, error: error.message };
  return { data: (data as AnalyticsReport) ?? null };
}

export async function pruneOldAnalytics(
  keepDays = 180
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase متصل نیست.' };
  const cutoff = new Date(Date.now() - keepDays * 24 * 60 * 60 * 1000).toISOString();
  const [r1, r2] = await Promise.all([
    supabase.from('site_analytics_events').delete().lt('created_at', cutoff),
    supabase.from('site_health_logs').delete().lt('created_at', cutoff),
  ]);
  const err = r1.error || r2.error;
  if (err) return { ok: false, error: err.message };
  return { ok: true };
}

export async function checkTelemetryHealth(): Promise<{
  ok: boolean;
  latencyMs: number;
  error?: string;
}> {
  if (!supabase) return { ok: false, latencyMs: 0, error: 'Supabase پیکربندی نشده است.' };
  const t0 = performance.now();
  const { error } = await supabase.rpc('cms_analytics_report', { p_days: 1 });
  const latencyMs = Math.round(performance.now() - t0);
  if (error) return { ok: false, latencyMs, error: error.message };
  return { ok: true, latencyMs };
}

function escapeCsvCell(v: string | number): string {
  const s = String(v ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function downloadAnalyticsCsv(report: AnalyticsReport): void {
  const rows: (string | number)[][] = [
    ['گزارش آنالیز استودیو مهدیس جلیلیان'],
    ['بازه زمانی (روز)', report.rangeDays],
    ['تاریخ تولید گزارش', report.generatedAt],
    [],
    ['شاخص', 'مقدار'],
    ['کل بازدید صفحات', report.summary.pageviews],
    ['بازدیدکنندگان یکتا', report.summary.visitors],
    ['نشست‌ها', report.summary.sessions],
    ['میانگین زمان حضور (ثانیه)', report.summary.avgDurationSec],
    ['میانگین عمق اسکرول (%)', report.summary.avgScrollPct],
    ['کلیک واتساپ', report.summary.whatsappClicks],
    ['کلیک گوگل مپ', report.summary.mapClicks],
    ['کلیک تماس تلفنی', report.summary.phoneClicks],
    ['کلیک ایمیل', report.summary.emailClicks],
    ['بازکردن گالری (Lightbox)', report.summary.lightboxOpens],
    ['بازدید پروژه‌ها', report.summary.projectViews],
    ['بازدید مقالات', report.summary.blogViews],
    ['خطاهای ثبت‌شده', report.summary.errorCount],
    [],
    ['روند زمانی', 'بازدید صفحه', 'بازدیدکننده یکتا', 'تبدیل'],
    ...report.trend.map((t) => [t.label, t.pageviews, t.visitors, t.conversions]),
    [],
    ['صفحات پربازدید', 'بازدید', 'بازدیدکننده یکتا'],
    ...report.topPages.map((p) => [p.path, p.views, p.visitors]),
    [],
    ['پروژه‌های پربازدید', 'بازدید', 'بازدیدکننده یکتا'],
    ...report.topProjects.map((p) => [p.slug, p.views, p.visitors]),
  ];

  // UTF-8 BOM ensures Excel opens Persian text properly
  const csv = '\uFEFF' + rows.map((r) => r.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `mahdis-analytics-${report.rangeDays}d.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}
