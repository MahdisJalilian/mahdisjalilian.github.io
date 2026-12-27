import React, { useState, useEffect, useMemo } from 'react';
import {
  Gauge,
  AlertTriangle,
  CheckCircle2,
  Download,
  Printer,
  Plus,
  Trash2,
  ShieldCheck,
  Sparkles,
  Activity,
  FileSpreadsheet,
} from 'lucide-react';
import type {
  AnalyticsIntegrationConfig,
  CustomEventRule,
  IntelligenceReport,
  WebVitalStat,
} from '../../../types/analytics';
import {
  checkTelemetryHealth,
  deleteCustomEvent,
  exportFullReportCsv,
  exportReportCsv,
  exportReportExcelXml,
  listCustomEvents,
  pruneOldAnalytics,
  saveCustomEvent,
} from '../../../services/analyticsApi';
import { getAnalyticsConsent, resetAnalyticsConsent } from '../../../utils/consent';
import { ConfirmDialog } from '../../ConfirmDialog';
import {
  CHANNEL_LABELS,
  DEVICE_LABELS,
  SectionHeader,
  DonutRing,
  HBarList,
  EmptyPanel,
  fmtTimeAgo,
} from './AnalyticsPrimitives';

const VITAL_META: Record<
  WebVitalStat['name'],
  { title: string; unit: string; goodMax: number; warnMax: number; hint: string }
> = {
  LCP: { title: 'بارگذاری اصلی (LCP)', unit: 'ms', goodMax: 2500, warnMax: 4000, hint: 'هدف: ≤ ۲۵۰۰ms' },
  INP: { title: 'پاسخ تعاملی (INP)', unit: 'ms', goodMax: 200, warnMax: 500, hint: 'هدف: ≤ ۲۰۰ms' },
  CLS: { title: 'پایداری چیدمان (CLS)', unit: '', goodMax: 0.1, warnMax: 0.25, hint: 'هدف: ≤ ۰.۱' },
  FCP: { title: 'اولین محتوا (FCP)', unit: 'ms', goodMax: 1800, warnMax: 3000, hint: 'هدف: ≤ ۱۸۰۰ms' },
  TTFB: { title: 'پاسخ سرور (TTFB)', unit: 'ms', goodMax: 800, warnMax: 1800, hint: 'هدف: ≤ ۸۰۰ms' },
};

/* =====================================================================
   14. DEVICES, TECH & PRIVACY-SAFE TIMEZONES
   ===================================================================== */
export const ViewDevices: React.FC<{ report: IntelligenceReport }> = ({ report }) => (
  <div className="space-y-5">
    <SectionHeader
      title="دستگاه‌ها، مرورگرها و موقعیت زمانی (حریم خصوصی)"
      subtitle="بدون اثرانگشت‌نگاری مرورگر (Fingerprinting) و بدون ذخیره IP. به‌دلیل عدم استفاده از GeoIP سمت سرور، پراکندگی جغرافیایی از روی منطقه زمانی (Timezone) نمایش داده می‌شود."
      generatedAt={report.generatedAt}
    />

    <div className="grid gap-5 lg:grid-cols-2">
      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
        <h3 className="mb-4 text-sm font-extrabold text-[#252525]">توزیع دستگاه‌ها و تبدیل</h3>
        <DonutRing items={report.devices.map((d) => ({ label: DEVICE_LABELS[d.name] || d.name, value: d.sessions }))} />
        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px]">
          {report.devices.map((d) => {
            const cr = d.sessions > 0 ? ((d.conversions / d.sessions) * 100).toFixed(1) : '0.0';
            return (
              <div key={d.name} className="rounded-xl bg-[#F7F6F2] p-2.5">
                <div className="font-bold text-[#252525]">{DEVICE_LABELS[d.name] || d.name}</div>
                <div className="text-[10px] text-[#77736D]">نرخ تبدیل: <strong className="text-emerald-700">{cr}%</strong></div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
        <h3 className="mb-3 text-sm font-extrabold text-[#252525]">مناطق زمانی (Timezone Distribution)</h3>
        <HBarList items={report.timezones.map((t) => ({ label: t.name, value: t.count, ltr: true }))} />
      </div>

      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
        <h3 className="mb-3 text-sm font-extrabold text-[#252525]">مرورگرها</h3>
        <HBarList color="#252525" items={report.browsers.map((b) => ({ label: b.name, value: b.count, ltr: true }))} />
      </div>

      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
        <h3 className="mb-3 text-sm font-extrabold text-[#252525]">سیستم‌عامل‌ها</h3>
        <HBarList items={report.operatingSystems.map((o) => ({ label: o.name, value: o.count, ltr: true }))} />
      </div>

      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5 lg:col-span-2">
        <h3 className="mb-3 text-sm font-extrabold text-[#252525]">رزولوشن صفحه‌نمایش</h3>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {report.screens.length === 0 ? (
            <div className="col-span-full"><EmptyPanel /></div>
          ) : (
            report.screens.map((sc) => (
              <div key={sc.name} className="flex items-center justify-between rounded-xl bg-[#F7F6F2] px-3 py-2 text-xs">
                <span dir="ltr" className="font-mono font-bold text-[#252525]">{sc.name}</span>
                <span className="font-mono text-[#A58B68] font-bold">{sc.count}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  </div>
);

/* =====================================================================
   15. TECHNICAL HEALTH & CORE WEB VITALS
   ===================================================================== */
export const ViewHealth: React.FC<{
  report: IntelligenceReport;
  uptimeUrl?: string;
  onToast: (msg: string, type?: 'ok' | 'err') => void;
}> = ({ report, uptimeUrl, onToast }) => {
  const [ping, setPing] = useState<{ ok: boolean; latencyMs: number; error?: string } | null>(null);

  const runPing = async () => {
    const res = await checkTelemetryHealth();
    setPing(res);
    onToast(res.ok ? `پاسخ‌دهی دیتابیس سالم (${res.latencyMs}ms)` : res.error || 'خطای اتصال', res.ok ? 'ok' : 'err');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="سلامت فنی و Core Web Vitals"
        subtitle="پایش سرعت واقعی کاربران (p75)، خطاهای JavaScript، Promiseهای بدون catch و تصاویر/اسکریپت‌های خراب."
        generatedAt={report.generatedAt}
        action={
          <div className="flex items-center gap-2">
            {uptimeUrl && (
              <a href={uptimeUrl} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-[#E8E5DF] bg-[#F7F6F2] px-3 py-1.5 text-[11px] font-bold text-[#252525]">
                وضعیت Uptime
              </a>
            )}
            <button type="button" onClick={runPing} className="inline-flex items-center gap-1.5 rounded-xl bg-[#252525] px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#A58B68]">
              <Activity className="h-3.5 w-3.5" /> تست پاسخ سرور
            </button>
          </div>
        }
      />

      {ping && (
        <div className={`rounded-xl border px-4 py-2.5 text-xs font-bold ${ping.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-red-50 text-red-700'}`}>
          {ping.ok ? `اتصال Supabase برقرار و سالم · تأخیر: ${ping.latencyMs} میلی‌ثانیه` : `خطا: ${ping.error}`}
        </div>
      )}

      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold text-[#252525]">
          <Gauge className="h-4 w-4 text-[#A58B68]" /> Core Web Vitals (p75)
        </h3>
        {report.webVitals.length === 0 ? (
          <EmptyPanel />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {report.webVitals.map((v) => {
              const meta = VITAL_META[v.name];
              const rating = v.p75 <= meta.goodMax ? 'good' : v.p75 <= meta.warnMax ? 'warn' : 'poor';
              const tot = Math.max(1, v.samples);
              return (
                <div key={v.name} className="rounded-xl border border-[#E8E5DF] bg-[#F7F6F2] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#252525]">{meta.title}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${rating === 'good' ? 'bg-emerald-100 text-emerald-700' : rating === 'warn' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                      {rating === 'good' ? 'عالی' : rating === 'warn' ? 'متوسط' : 'ضعیف'}
                    </span>
                  </div>
                  <div className="mt-2 font-mono text-2xl font-black text-[#252525] tabular-nums">
                    {v.p75}{meta.unit && <span className="mr-1 text-xs font-normal text-[#77736D]">{meta.unit}</span>}
                  </div>
                  <div className="mt-0.5 text-[10px] text-[#77736D]">{meta.hint} · {v.samples} نمونه</div>
                  <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-[#E8E5DF]">
                    <div className="bg-emerald-500" style={{ width: `${(v.good_count / tot) * 100}%` }} />
                    <div className="bg-amber-400" style={{ width: `${(v.warn_count / tot) * 100}%` }} />
                    <div className="bg-red-500" style={{ width: `${(v.poor_count / tot) * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-[#252525]">
          <AlertTriangle className="h-4 w-4 text-amber-600" /> گزارش خطاهای JS و تصاویر خراب
        </h3>
        {report.errors.length === 0 ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 py-6 text-xs font-bold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" /> هیچ خطایی در این بازه ثبت نشده است.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[660px] text-right text-xs">
              <thead>
                <tr className="border-b border-[#E8E5DF] text-[11px] text-[#77736D]">
                  <th className="pb-2">نوع</th>
                  <th className="pb-2">پیام</th>
                  <th className="pb-2">منبع</th>
                  <th className="pb-2">تعداد</th>
                  <th className="pb-2">آخرین مشاهده</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F1EC]">
                {report.errors.map((err, i) => (
                  <tr key={i}>
                    <td className="py-2"><span className="rounded bg-red-50 px-2 py-0.5 font-mono text-[10px] font-bold text-red-700">{err.kind}</span></td>
                    <td className="max-w-[260px] truncate py-2 text-[#252525]">{err.message}</td>
                    <td dir="ltr" className="max-w-[200px] truncate py-2 font-mono text-[10px] text-[#77736D]">{err.source || err.path}</td>
                    <td className="py-2 font-mono font-bold tabular-nums">{err.occurrences}</td>
                    <td className="py-2 text-[11px] text-[#77736D]">{fmtTimeAgo(err.last_seen)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

/* =====================================================================
   16. REPORTS & DATA EXPORT (CSV / Excel XML / Print-to-PDF)
   ===================================================================== */
export const ViewReports: React.FC<{ report: IntelligenceReport }> = ({ report }) => {
  const reports: { title: string; desc: string; kind: 'csv' | 'xls' | 'pdf'; onClick: () => void }[] = [
    {
      title: 'گزارش جامع کامل (CSV)',
      desc: 'تمام KPIها، کانال‌ها، صفحات و تصاویر (UTF-8 BOM فارسی)',
      kind: 'csv',
      onClick: () => exportFullReportCsv(report),
    },
    {
      title: 'گزارش ترافیک و روند (Excel)',
      desc: 'روند روزانه/ساعتی بازدید، کاربران یکتا، نشست و تبدیل',
      kind: 'xls',
      onClick: () =>
        exportReportExcelXml(
          'mahdis-traffic-trend.xls',
          'Traffic',
          ['بازه', 'بازدید صفحه', 'کاربر یکتا', 'نشست', 'تبدیل'],
          report.trend.map((t) => [t.label, t.pageviews, t.users, t.sessions, t.conversions])
        ),
    },
    {
      title: 'گزارش جذب و کمپین‌ها (Excel)',
      desc: 'کانال‌ها، کاربران جدید/بازگشتی، زمان تعامل و تبدیل',
      kind: 'xls',
      onClick: () =>
        exportReportExcelXml(
          'mahdis-acquisition.xls',
          'Acquisition',
          ['کانال', 'نشست', 'کاربر', 'جدید', 'بازگشتی', 'بازدید', 'تعامل (ث)', 'تبدیل'],
          report.channels.map((c) => [c.channel, c.sessions, c.users, c.new_users, c.returning_users, c.pageviews, c.avg_sec, c.conversions])
        ),
    },
    {
      title: 'گزارش صفحات (Excel)',
      desc: 'ورود، خروج، اسکرول، زمان حضور و تبدیل هر صفحه',
      kind: 'xls',
      onClick: () =>
        exportReportExcelXml(
          'mahdis-pages-report.xls',
          'Pages',
          ['مسیر صفحه', 'بازدید', 'کاربر', 'ورود', 'خروج', 'اسکرول %', 'تبدیل'],
          report.pages.map((p) => [p.path, p.views, p.users, p.entrances, p.exits, p.avg_scroll, p.conversions])
        ),
    },
    {
      title: 'گزارش مسیر کاربران (CSV)',
      desc: 'انتقال‌های مبدأ → مقصد، تعداد نشست و میانگین زمان بین مراحل',
      kind: 'csv',
      onClick: () =>
        exportReportCsv(
          'mahdis-journeys.csv',
          ['صفحه مبدأ', 'صفحه مقصد', 'تعداد انتقال', 'نشست', 'میانگین زمان (ث)'],
          report.transitions.map((t) => [t.from_path, t.to_path === '__EXIT__' ? 'EXIT' : t.to_path, t.count, t.sessions, t.avg_step_sec])
        ),
    },
    {
      title: 'گزارش هوشمندی تصاویر (Excel)',
      desc: 'مبدأ فنی، نمایش Viewport، کلیک، لایت‌باکس و زوم',
      kind: 'xls',
      onClick: () =>
        exportReportExcelXml(
          'mahdis-images-report.xls',
          'Images',
          ['تصویر', 'مبدأ فنی', 'نمایش', 'نشست یکتا', 'کلیک', 'لایت‌باکس', 'زوم'],
          report.images.map((im) => [im.title || im.media_key, im.origin, im.impressions, im.unique_sessions, im.clicks, im.lightbox_opens, im.zooms])
        ),
    },
    {
      title: 'گزارش دکمه‌ها و CTAها (CSV)',
      desc: 'کلیک کل، نشست یکتا و تفکیک موبایل/دسکتاپ',
      kind: 'csv',
      onClick: () =>
        exportReportCsv(
          'mahdis-buttons.csv',
          ['شناسه عنصر', 'برچسب', 'نوع', 'صفحه', 'کلیک', 'نشست یکتا', 'موبایل', 'دسکتاپ'],
          report.buttons.map((b) => [b.element_id, b.label || '', b.event_type, b.path, b.clicks, b.unique_sessions, b.mobile_clicks, b.desktop_clicks])
        ),
    },
    {
      title: 'گزارش گوگل مپ و موقعیت (CSV)',
      desc: 'کلیک لینک نقشه و کپی آدرس به تفکیک صفحه/کانال/دستگاه',
      kind: 'csv',
      onClick: () =>
        exportReportCsv(
          'mahdis-google-maps.csv',
          ['بُعد', 'مقدار', 'تعداد'],
          [
            ['خلاصه', 'کلیک لینک نقشه', report.maps.mapClicks],
            ['خلاصه', 'نشست یکتای نقشه', report.maps.mapSessions],
            ['خلاصه', 'کپی آدرس دفتر', report.maps.addressCopies],
            ...report.maps.byPage.map((p) => ['صفحه', p.path, p.count]),
            ...report.maps.byChannel.map((c) => ['کانال', c.name, c.count]),
          ]
        ),
    },
    {
      title: 'گزارش پروژه‌ها و وبلاگ (Excel)',
      desc: 'بازدید، بازکردن گالری، عمق مطالعه و تبدیل کمکی',
      kind: 'xls',
      onClick: () =>
        exportReportExcelXml(
          'mahdis-projects-blog.xls',
          'Content',
          ['نوع', 'اسلاگ', 'بازدید', 'کاربر یکتا', 'زمان (ث)', 'تبدیل کمکی'],
          [
            ...report.projects.map((p) => ['Project', p.slug, p.views, p.users, p.avg_sec, p.assisted_conversions]),
            ...report.blog.map((b) => ['Blog', b.slug, b.views, b.users, b.avg_sec, b.assisted_conversions]),
          ]
        ),
    },
    {
      title: 'گزارش سلامت فنی و خطاها (CSV)',
      desc: 'Core Web Vitals (p75) و خطاهای گروه‌بندی‌شده',
      kind: 'csv',
      onClick: () =>
        exportReportCsv(
          'mahdis-technical-health.csv',
          ['بخش', 'نام/نوع', 'مقدار/پیام', 'تعداد/نمونه', 'منبع'],
          [
            ...report.webVitals.map((v) => ['WebVital', v.name, `p75=${v.p75}`, v.samples, `good:${v.good_count} warn:${v.warn_count} poor:${v.poor_count}`]),
            ...report.errors.map((e) => ['Error', e.kind, e.message, e.occurrences, e.source || e.path]),
          ]
        ),
    },
    {
      title: 'نسخه چاپی / PDF استودیو',
      desc: 'استفاده از Print-to-PDF مرورگر برای خروجی تمیز',
      kind: 'pdf',
      onClick: () => window.print(),
    },
  ];

  return (
    <div className="space-y-5">
      <SectionHeader
        title="گزارش‌ها و خروجی‌گیری (CSV / Excel / PDF)"
        subtitle="تمام ۱۱ قالب گزارش مستقیماً از داده‌های واقعی بازه زمانی انتخاب‌شده تولید می‌شوند."
        generatedAt={report.generatedAt}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {reports.map((rep) => (
          <button
            key={rep.title}
            type="button"
            onClick={rep.onClick}
            className={`rounded-2xl border p-5 text-right transition hover:border-[#A58B68] ${
              rep.kind === 'pdf' ? 'border-[#C9BBA7] bg-[#FFFBF2]' : 'border-[#E8E5DF] bg-white'
            }`}
          >
            {rep.kind === 'pdf' ? (
              <Printer className="h-5 w-5 text-[#A58B68]" />
            ) : rep.kind === 'xls' ? (
              <FileSpreadsheet className="h-5 w-5 text-emerald-700" />
            ) : (
              <Download className="h-5 w-5 text-[#252525]" />
            )}
            <div className="mt-3 text-sm font-extrabold text-[#252525]">{rep.title}</div>
            <div className="mt-1 text-[11px] leading-5 text-[#77736D]">{rep.desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
};

/* =====================================================================
   17. CUSTOM TRACKING CONFIGURATION
   ===================================================================== */
export const ViewTrackingConfig: React.FC<{
  report: IntelligenceReport;
  onToast: (msg: string, type?: 'ok' | 'err') => void;
}> = ({ report, onToast }) => {
  const [rules, setRules] = useState<CustomEventRule[]>([]);
  const [form, setForm] = useState<CustomEventRule>({
    id: '',
    name: '',
    description: '',
    category: 'interaction',
    page_pattern: '*',
    selector: '',
    event_kind: 'click',
    is_conversion: false,
    enabled: true,
  });

  const refresh = () => listCustomEvents().then(setRules);
  useEffect(() => { void refresh(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.selector.trim()) {
      onToast('نام و CSS Selector الزامی هستند.', 'err');
      return;
    }
    const res = await saveCustomEvent({ ...form, id: form.id || `ev_${Date.now()}` });
    if (res.ok) {
      onToast('رویداد سفارشی ذخیره شد (بدون نیاز به تغییر کد یا اجرای JS دلخواه).');
      setForm({ id: '', name: '', description: '', category: 'interaction', page_pattern: '*', selector: '', event_kind: 'click', is_conversion: false, enabled: true });
      await refresh();
    } else onToast(res.error || 'خطا در ذخیره رویداد.', 'err');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="پیکربندی رویدادهای سفارشی"
        subtitle="تعریف رویداد جدید با CSS Selector امن — هیچ کد جاوااسکریپت دلخواه توسط ادمین اجرا نمی‌شود."
      />

      <form onSubmit={handleSave} className="grid gap-3 rounded-2xl border border-[#E8E5DF] bg-white p-5 sm:grid-cols-2 lg:grid-cols-3">
        <input placeholder="نام رویداد (مثلاً کلیک بنر هیرو)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl border border-[#E8E5DF] bg-[#F7F6F2] px-3 py-2 text-xs" />
        <input dir="ltr" placeholder="CSS Selector (مثلاً a.btn-gold)" value={form.selector} onChange={(e) => setForm({ ...form, selector: e.target.value })} className="rounded-xl border border-[#E8E5DF] bg-[#F7F6F2] px-3 py-2 font-mono text-xs" />
        <input dir="ltr" placeholder="الگوی صفحه (* برای همه)" value={form.page_pattern} onChange={(e) => setForm({ ...form, page_pattern: e.target.value })} className="rounded-xl border border-[#E8E5DF] bg-[#F7F6F2] px-3 py-2 font-mono text-xs" />
        <label className="flex items-center gap-2 text-xs text-[#252525]">
          <input type="checkbox" checked={form.is_conversion} onChange={(e) => setForm({ ...form, is_conversion: e.target.checked })} /> علامت‌گذاری به‌عنوان تبدیل
        </label>
        <label className="flex items-center gap-2 text-xs text-[#252525]">
          <input type="checkbox" checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} /> فعال
        </label>
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#252525] px-4 py-2 text-xs font-bold text-white hover:bg-[#A58B68]">
          <Plus className="h-3.5 w-3.5" /> ثبت رویداد
        </button>
      </form>

      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
        <h3 className="mb-3 text-sm font-extrabold text-[#252525]">قوانین ثبت‌شده ({rules.length})</h3>
        {rules.length === 0 ? (
          <EmptyPanel />
        ) : (
          <div className="space-y-2">
            {rules.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F7F6F2] px-3.5 py-2.5 text-xs">
                <div>
                  <span className="font-bold text-[#252525]">{r.name}</span>
                  <span dir="ltr" className="mr-2 rounded bg-white px-2 py-0.5 font-mono text-[10px] text-[#77736D]">{r.selector}</span>
                </div>
                <button type="button" onClick={async () => { await deleteCustomEvent(r.id); await refresh(); onToast('رویداد حذف شد.'); }} className="text-red-600 hover:underline">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {report.customEvents.length > 0 && (
        <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
          <h3 className="mb-3 text-sm font-extrabold text-[#252525]">آمار رویدادهای سفارشی ثبت‌شده</h3>
          <HBarList items={report.customEvents.map((c) => ({ label: c.name, value: c.count, sub: `${c.sessions} نشست` }))} />
        </div>
      )}
    </div>
  );
};

/* =====================================================================
   18. INTEGRATIONS
   ===================================================================== */
export const ViewIntegrations: React.FC<{
  config: AnalyticsIntegrationConfig;
  onSave: (next: AnalyticsIntegrationConfig) => Promise<void>;
}> = ({ config, onSave }) => {
  const [draft, setDraft] = useState(config);
  const [busy, setBusy] = useState(false);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="اتصال‌ها و سرویس‌های خارجی"
        subtitle="پیکربندی ایمن شناسه‌های عمومی ابزارهای تحلیلی (هیچ کلید خصوصی یا Secret سمت مرورگر ذخیره نمی‌شود)."
      />
      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { key: 'ga4MeasurementId', label: 'Google Analytics 4 (Measurement ID)', ph: 'G-XXXXXXXXXX' },
            { key: 'clarityProjectId', label: 'Microsoft Clarity (Project ID)', ph: 'abc123defg' },
            { key: 'posthogKey', label: 'PostHog Public Key', ph: 'phc_...' },
            { key: 'posthogHost', label: 'PostHog Host', ph: 'https://eu.i.posthog.com' },
            { key: 'gscPropertyUrl', label: 'آدرس پنل Search Console', ph: 'https://search.google.com/search-console' },
            { key: 'gbpProfileUrl', label: 'آدرس Google Business Profile', ph: 'https://business.google.com/' },
            { key: 'uptimeMonitorUrl', label: 'لینک داشبورد Uptime Monitor', ph: 'https://stats.uptimerobot.com/...' },
          ].map((f) => (
            <div key={f.key}>
              <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">{f.label}</label>
              <input
                type="text"
                dir="ltr"
                placeholder={f.ph}
                value={String(draft[f.key as keyof AnalyticsIntegrationConfig] ?? '')}
                onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
                className="w-full rounded-xl border border-[#E8E5DF] bg-[#F7F6F2] px-3.5 py-2 text-left font-mono text-xs text-[#252525]"
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={async () => { setBusy(true); await onSave(draft); setBusy(false); }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#A58B68] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#252525] disabled:opacity-50"
        >
          <CheckCircle2 className="h-3.5 w-3.5" /> {busy ? 'در حال ذخیره...' : 'ذخیره تنظیمات اتصال'}
        </button>
      </div>
    </div>
  );
};

/* =====================================================================
   19. PRIVACY & DATA RETENTION
   ===================================================================== */
export const ViewPrivacy: React.FC<{
  config: AnalyticsIntegrationConfig;
  userRole: string;
  onSave: (next: AnalyticsIntegrationConfig) => Promise<void>;
  onToast: (msg: string, type?: 'ok' | 'err') => void;
  onAfterPrune: () => void;
}> = ({ config, userRole, onSave, onToast, onAfterPrune }) => {
  const [pruneDays, setPruneDays] = useState<number | null>(null);
  const currentConsent = getAnalyticsConsent();

  return (
    <div className="space-y-5">
      <SectionHeader title="حریم خصوصی، رضایت کاربر و نگهداری داده" subtitle="حداقل‌سازی داده، بدون IP، بدون اثرانگشت‌نگاری مرورگر و دسترسی محدود RLS." />
      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-6 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-700" />
          <div className="text-xs leading-6 text-[#252525]">
            این پلتفرم هیچ آدرس IP، نام، شماره تماس یا مقدار فیلد فرم را در جداول آنالیز ذخیره نمی‌کند. وضعیت رضایت این مرورگر: <strong className="font-mono">{currentConsent}</strong>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onSave({ ...config, consentRequired: !config.consentRequired })}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${config.consentRequired ? 'bg-emerald-700 text-white' : 'border border-[#E8E5DF] bg-[#F7F6F2] text-[#252525]'}`}
          >
            {config.consentRequired ? 'اجباری‌بودن رضایت (فعال)' : 'حالت پیش‌فرض بدون کوکی تبلیغاتی'}
          </button>
          <button type="button" onClick={() => { resetAnalyticsConsent(); onToast('وضعیت رضایت مرورگر بازنشانی شد.'); }} className="rounded-xl border border-[#E8E5DF] px-4 py-2 text-xs font-bold text-[#77736D]">
            بازنشانی وضعیت رضایت مرورگر
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-6 space-y-3">
        <h3 className="text-sm font-extrabold text-[#252525]">پاک‌سازی لاگ‌های قدیمی (Super Admin)</h3>
        <div className="flex flex-wrap gap-2">
          {[90, 180, 365].map((d) => (
            <button key={d} type="button" disabled={userRole !== 'super_admin'} onClick={() => setPruneDays(d)} className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-40">
              <Trash2 className="h-3.5 w-3.5" /> حذف قدیمی‌تر از {d} روز
            </button>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={pruneDays !== null}
        title="تأیید پاک‌سازی لاگ‌های قدیمی"
        description={`تمام لاگ‌های آنالیز و سلامت قدیمی‌تر از ${pruneDays ?? 180} روز به‌صورت دائم حذف می‌شوند.`}
        confirmLabel="حذف شود"
        cancelLabel="انصراف"
        danger
        onConfirm={async () => {
          const d = pruneDays!;
          setPruneDays(null);
          const res = await pruneOldAnalytics(d);
          if (res.ok) { onToast(`لاگ‌های قدیمی‌تر از ${d} روز پاک‌سازی شدند.`); onAfterPrune(); }
          else onToast(res.error || 'خطا در پاک‌سازی', 'err');
        }}
        onCancel={() => setPruneDays(null)}
      />
    </div>
  );
};

/* =====================================================================
   20. EVIDENCE-BASED INTELLIGENT INSIGHTS (strict minimum-sample guard)
   ===================================================================== */
export const ViewInsights: React.FC<{ report: IntelligenceReport }> = ({ report }) => {
  const insights = useMemo(() => {
    const out: { title: string; evidence: string; action: string; tone: 'gold' | 'green' | 'warn' }[] = [];
    const s = report.summary;

    if (s.sessions < 5) {
      return [];
    }

    if (report.channels.length > 0) {
      const top = report.channels[0];
      const share = Math.round((top.sessions / Math.max(1, s.sessions)) * 100);
      out.push({
        title: `اصلی‌ترین کانال جذب: ${CHANNEL_LABELS[top.channel] || top.channel}`,
        evidence: `${top.sessions} از ${s.sessions} نشست (${share}%) با ${top.conversions} تبدیل در بازه انتخابی.`,
        action: 'تمرکز محتوای معرفی و کمپین‌های دارای UTM را روی این کانال تقویت کنید.',
        tone: 'gold',
      });
    }

    const mob = report.devices.find((d) => d.name === 'mobile');
    const desk = report.devices.find((d) => d.name === 'desktop');
    if (mob && desk && mob.sessions >= 5 && desk.sessions >= 5) {
      const mcr = (mob.conversions / mob.sessions) * 100;
      const dcr = (desk.conversions / desk.sessions) * 100;
      if (dcr > mcr * 1.4) {
        out.push({
          title: 'شکاف نرخ تبدیل موبایل در مقایسه با دسکتاپ',
          evidence: `دسکتاپ: ${dcr.toFixed(1)}% (${desk.conversions}/${desk.sessions}) در مقابل موبایل: ${mcr.toFixed(1)}% (${mob.conversions}/${mob.sessions}).`,
          action: 'دسترسی به دکمه واتساپ و خوانایی CTA روی نمایشگر موبایل را بازبینی کنید.',
          tone: 'warn',
        });
      }
    }

    if (report.projects.length > 0) {
      const topProj = report.projects[0];
      out.push({
        title: 'پربازدیدترین پروژه پورتفولیو',
        evidence: `${topProj.slug} با ${topProj.views} بازدید، ${topProj.gallery_opens} بازکردن گالری و ${topProj.assisted_conversions} تبدیل کمکی.`,
        action: 'از همین پروژه در صفحه اصلی و پست‌های معرفی شبکه اجتماعی بیشتر استفاده کنید.',
        tone: 'green',
      });
    }

    if (s.bounceRate >= 65 && s.sessions >= 10) {
      out.push({
        title: 'نرخ پرش نسبتاً بالا',
        evidence: `نرخ پرش ${s.bounceRate}% در ${s.sessions} نشست (تعامل کوتاه و بدون اسکرول عمیق).`,
        action: 'سرعت بارگذاری تصویر هیرو و وضوح CTA بالای صفحه را بررسی نمایید.',
        tone: 'warn',
      });
    }

    if (s.mapClicks > 0 || s.addressCopies > 0) {
      out.push({
        title: 'تعامل کاربران با موقعیت دفتر',
        evidence: `${s.mapClicks} کلیک لینک نقشه گوگل و ${s.addressCopies} کپی آدرس در بازه انتخابی.`,
        action: 'نشان می‌دهد بخشی از مخاطبان به مراجعه حضوری یا بررسی موقعیت دفتر علاقه‌مندند (توجه: کلیک نقشه به معنی مراجعه قطعی نیست).',
        tone: 'green',
      });
    }

    return out;
  }, [report]);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="تحلیل‌های هوشمند مبتنی بر شواهد (Insights)"
        subtitle="فقط زمانی مشاهده تولید می‌شود که حجم نمونه واقعی کافی باشد (حداقل ۵ نشست). همبستگی به‌عنوان علیّت قطعی معرفی نمی‌شود."
        generatedAt={report.generatedAt}
      />

      {insights.length === 0 ? (
        <EmptyPanel
          title="حجم داده برای نتیجه‌گیری هوشمند کافی نیست"
          message="برای جلوگیری از خطای آماری، حداقل ۵ نشست واقعی در بازه انتخاب‌شده لازم است. پس از جذب ترافیک واقعی، تحلیل‌ها به‌صورت خودکار نمایش داده می‌شوند."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {insights.map((ins, i) => (
            <div
              key={i}
              className={`rounded-2xl border p-5 space-y-2 ${
                ins.tone === 'warn'
                  ? 'border-amber-200 bg-amber-50'
                  : ins.tone === 'green'
                  ? 'border-emerald-200 bg-emerald-50'
                  : 'border-[#C9BBA7] bg-[#FFFBF2]'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#252525]">
                <Sparkles className="h-4 w-4 text-[#A58B68]" /> {ins.title}
              </div>
              <p className="text-xs leading-6 text-[#252525]/85"><strong>شاهد آماری:</strong> {ins.evidence}</p>
              <p className="text-xs leading-6 text-[#77736D]"><strong>پیشنهاد عملی:</strong> {ins.action}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
