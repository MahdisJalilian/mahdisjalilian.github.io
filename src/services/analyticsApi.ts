import { supabase } from '../lib/supabase';
import type { AnalyticsReport, CustomEventRule, IntelligenceReport } from '../types/analytics';

export interface IntelligenceQuery {
  startAt: string;
  endAt: string;
  prevStartAt?: string;
  prevEndAt?: string;
  channel?: string;
  device?: string;
}

export async function fetchIntelligenceReport(
  q: IntelligenceQuery
): Promise<{ data: IntelligenceReport | null; error?: string }> {
  if (!supabase) return { data: null, error: 'Supabase متصل نیست.' };
  const { data, error } = await supabase.rpc('cms_intelligence_report', {
    p_start: q.startAt,
    p_end: q.endAt,
    p_prev_start: q.prevStartAt || null,
    p_prev_end: q.prevEndAt || null,
    p_channel: q.channel || null,
    p_device: q.device || null,
  });
  if (error) return { data: null, error: error.message };
  return { data: (data as IntelligenceReport) ?? null };
}

/** Lightweight wrapper used by AdminDashboard mini card */
export async function fetchAnalyticsReport(
  days = 7
): Promise<{ data: AnalyticsReport | null; error?: string }> {
  if (!supabase) return { data: null, error: 'Supabase متصل نیست.' };
  const { data, error } = await supabase.rpc('cms_analytics_report', { p_days: days });
  if (error) return { data: null, error: error.message };
  return { data: (data as AnalyticsReport) ?? null };
}

export async function listCustomEvents(): Promise<CustomEventRule[]> {
  if (!supabase) return [];
  const { data } = await supabase
    .from('analytics_custom_events')
    .select('*')
    .order('created_at', { ascending: false });
  return (data as CustomEventRule[]) ?? [];
}

export async function saveCustomEvent(
  rule: CustomEventRule
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase متصل نیست.' };
  const { error } = await supabase.from('analytics_custom_events').upsert({
    id: rule.id,
    name: rule.name.trim().slice(0, 80),
    description: rule.description.trim().slice(0, 240),
    category: rule.category.trim().slice(0, 40) || 'interaction',
    page_pattern: rule.page_pattern.trim().slice(0, 120) || '*',
    selector: rule.selector.trim().slice(0, 160),
    event_kind: rule.event_kind,
    is_conversion: Boolean(rule.is_conversion),
    enabled: Boolean(rule.enabled),
    updated_at: new Date().toISOString(),
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function deleteCustomEvent(id: string): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase متصل نیست.' };
  const { error } = await supabase.from('analytics_custom_events').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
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
  const { error } = await supabase.rpc('cms_intelligence_report', {
    p_start: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    p_end: new Date().toISOString(),
  });
  const latencyMs = Math.round(performance.now() - t0);
  if (error) return { ok: false, latencyMs, error: error.message };
  return { ok: true, latencyMs };
}

function escapeCsvCell(v: string | number | null | undefined): string {
  const s = String(v ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function exportReportCsv(
  filename: string,
  headers: string[],
  rows: (string | number | null | undefined)[][]
): void {
  const csv =
    '\uFEFF' +
    [headers, ...rows].map((r) => r.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

/** Excel-compatible SpreadsheetML (.xls) export requiring zero external dependencies */
export function exportReportExcelXml(
  filename: string,
  sheetName: string,
  headers: string[],
  rows: (string | number | null | undefined)[][]
): void {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const xmlRows = [headers, ...rows]
    .map(
      (r) =>
        `<Row>${r
          .map((c) => {
            const isNum = typeof c === 'number' && Number.isFinite(c);
            return `<Cell><Data ss:Type="${isNum ? 'Number' : 'String'}">${esc(String(c ?? ''))}</Data></Cell>`;
          })
          .join('')}</Row>`
    )
    .join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Worksheet ss:Name="${esc(sheetName.slice(0, 31))}"><Table>${xmlRows}</Table></Worksheet>
</Workbook>`;
  const blob = new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename.endsWith('.xls') ? filename : `${filename}.xls`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function exportFullReportCsv(report: IntelligenceReport): void {
  const rows: (string | number)[][] = [
    ['گزارش جامع هوشمندی وب‌سایت — استودیو مهدیس جلیلیان'],
    ['شروع بازه', report.startAt],
    ['پایان بازه', report.endAt],
    ['تولید گزارش', report.generatedAt],
    [],
    ['شاخص', 'مقدار فعلی', 'دوره قبل'],
    ['کل کاربران', report.summary.users, report.summary.prevUsers],
    ['کاربران جدید', report.summary.newUsers, report.summary.prevNewUsers],
    ['کاربران بازگشتی', report.summary.returningUsers, report.summary.prevReturningUsers],
    ['نشست‌ها', report.summary.sessions, report.summary.prevSessions],
    ['نشست‌های درگیر', report.summary.engagedSessions, report.summary.prevEngagedSessions],
    ['بازدید صفحات', report.summary.pageviews, report.summary.prevPageviews],
    ['میانگین تعامل (ثانیه)', report.summary.avgEngagementSec, report.summary.prevAvgEngagementSec],
    ['نرخ پرش (%)', report.summary.bounceRate, report.summary.prevBounceRate],
    ['تبدیل‌ها', report.summary.conversions, report.summary.prevConversions],
    ['کلیک واتساپ', report.summary.whatsappClicks, ''],
    ['کلیک گوگل مپ', report.summary.mapClicks, ''],
    ['کپی آدرس', report.summary.addressCopies, ''],
    ['کلیک تماس', report.summary.phoneClicks, ''],
    ['کلیک ایمیل', report.summary.emailClicks, ''],
    ['کلیک لینک خروجی', report.summary.outboundClicks, ''],
    ['بازکردن گالری', report.summary.lightboxOpens, ''],
    [],
    ['کانال', 'نشست', 'کاربر', 'بازدید', 'تبدیل'],
    ...report.channels.map((c) => [c.channel, c.sessions, c.users, c.pageviews, c.conversions]),
    [],
    ['صفحه', 'بازدید', 'کاربر', 'ورود', 'خروج', 'میانگین اسکرول'],
    ...report.pages.map((p) => [p.path, p.views, p.users, p.entrances, p.exits, p.avg_scroll]),
    [],
    ['تصویر', 'نمایش', 'کلیک', 'لایت‌باکس', 'زوم', 'مبدأ فنی'],
    ...report.images.map((im) => [im.title || im.media_key, im.impressions, im.clicks, im.lightbox_opens, im.zooms, im.origin]),
  ];
  exportReportCsv('mahdis-intelligence-full.csv', ['گزارش', 'مقدار ۱', 'مقدار ۲', 'مقدار ۳', 'مقدار ۴', 'مقدار ۵'], rows);
}

/** Parse simple Google Search Console / GBP CSV exports safely client-side */
export function parseSimpleCsv(raw: string): { headers: string[]; rows: string[][] } {
  const lines = raw.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return { headers: [], rows: [] };
  const split = (line: string) => {
    const out: string[] = [];
    let cur = '';
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
        else inQ = !inQ;
      } else if (ch === ',' && !inQ) {
        out.push(cur.trim()); cur = '';
      } else cur += ch;
    }
    out.push(cur.trim());
    return out;
  };
  return { headers: split(lines[0]), rows: lines.slice(1, 200).map(split) };
}
