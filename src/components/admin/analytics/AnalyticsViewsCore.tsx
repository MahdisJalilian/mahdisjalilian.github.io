import React, { useState, useMemo } from 'react';
import {
  Activity,
  ArrowLeft,
  Compass,
  Globe,
  RefreshCw,
} from 'lucide-react';
import type { IntelligenceReport } from '../../../types/analytics';
import {
  CHANNEL_LABELS,
  DEVICE_LABELS,
  EVENT_LABELS,
  MetricCard,
  SectionHeader,
  IntelligenceTrendChart,
  HBarList,
  EmptyPanel,
  calcDelta,
  fmtSec,
  fmtTimeAgo,
} from './AnalyticsPrimitives';

/* =====================================================================
   1. OVERVIEW (14 Real KPIs + Trend + Top Rankings)
   ===================================================================== */
export const ViewOverview: React.FC<{
  report: IntelligenceReport;
  onJump: (view: string) => void;
}> = ({ report, onJump }) => {
  const s = report.summary;
  const viewsPerSession = s.sessions > 0 ? (s.pageviews / s.sessions).toFixed(2) : '0.00';
  const prevViewsPerSession =
    s.prevSessions > 0 ? (s.prevPageviews / s.prevSessions).toFixed(2) : '0.00';
  const convRate = s.sessions > 0 ? ((s.conversionSessions / s.sessions) * 100).toFixed(1) : '0.0';
  const prevConvRate =
    s.prevSessions > 0 ? ((s.prevConversionSessions / s.prevSessions) * 100).toFixed(1) : '0.0';

  const pvSpark = report.trend.map((t) => t.pageviews);
  const uSpark = report.trend.map((t) => t.users);
  const sSpark = report.trend.map((t) => t.sessions);
  const cSpark = report.trend.map((t) => t.conversions);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="نمای کلی هوشمندی وب‌سایت"
        subtitle="شاخص‌های کلیدی عملکرد، روند بازدید و تبدیل واقعی در بازه زمانی انتخاب‌شده (بدون هیچ داده ساختگی)."
        generatedAt={report.generatedAt}
        action={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            {report.liveUsers15m} کاربر فعال (۱۵ دقیقه اخیر)
          </span>
        }
      />

      {/* 14 Main KPI Cards */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <MetricCard label="کل کاربران" value={s.users} prevValue={s.prevUsers} delta={calcDelta(s.users, s.prevUsers)} spark={uSpark} hint="تعداد شناسه‌های یکتای بازدیدکننده در بازه" />
        <MetricCard label="کاربران جدید" value={s.newUsers} prevValue={s.prevNewUsers} delta={calcDelta(s.newUsers, s.prevNewUsers)} hint="کاربرانی که اولین بار وارد سایت شده‌اند" />
        <MetricCard label="کاربران بازگشتی" value={s.returningUsers} prevValue={s.prevReturningUsers} delta={calcDelta(s.returningUsers, s.prevReturningUsers)} hint="کاربرانی که پیش از این نیز بازدید داشته‌اند" />
        <MetricCard label="کل نشست‌ها (Sessions)" value={s.sessions} prevValue={s.prevSessions} delta={calcDelta(s.sessions, s.prevSessions)} spark={sSpark} hint="نشست‌های ۳۰ دقیقه‌ای" />
        <MetricCard label="نشست‌های درگیر (Engaged)" value={s.engagedSessions} prevValue={s.prevEngagedSessions} delta={calcDelta(s.engagedSessions, s.prevEngagedSessions)} hint="بیش از ۱ صفحه، ≥۱۰ ثانیه حضور، اسکرول ≥۵۰٪ یا تبدیل" />
        <MetricCard label="بازدید صفحات" value={s.pageviews} prevValue={s.prevPageviews} delta={calcDelta(s.pageviews, s.prevPageviews)} spark={pvSpark} hint="مجموع بارگذاری صفحات عمومی" />
        <MetricCard label="صفحه در هر نشست" value={viewsPerSession} prevValue={prevViewsPerSession} hint="میانگین تعداد صفحات دیده‌شده در هر نشست" />
        <MetricCard label="میانگین زمان تعامل" value={fmtSec(s.avgEngagementSec)} prevValue={fmtSec(s.prevAvgEngagementSec)} delta={calcDelta(s.avgEngagementSec, s.prevAvgEngagementSec)} hint="میانگین حضور فعال در هر نشست" />
        <MetricCard label="نرخ پرش (Bounce Rate)" value={`${s.bounceRate}%`} prevValue={`${s.prevBounceRate}%`} delta={calcDelta(s.bounceRate, s.prevBounceRate)} invertDelta hint="نشست‌های تک‌صفحه‌ای کوتاه بدون تعامل و تبدیل" />
        <MetricCard label="نرخ تبدیل نشست" value={`${convRate}%`} prevValue={`${prevConvRate}%`} spark={cSpark} accent hint="درصد نشست‌هایی که منجر به اقدام ارتباطی شده‌اند" />
        <MetricCard label="کلیک سفارش واتساپ" value={s.whatsappClicks} accent hint="سفارش مستقیم از طریق واتساپ (جایگزین فرم)" />
        <MetricCard label="کلیک تماس و ایمیل" value={s.phoneClicks + s.emailClicks} hint={`تماس: ${s.phoneClicks} · ایمیل: ${s.emailClicks}`} />
        <MetricCard label="کلیک لینک‌های خروجی" value={s.outboundClicks} hint="خروج به سایت‌ها و شبکه‌های اجتماعی خارجی" />
        <MetricCard label="تعامل گوگل مپ" value={s.mapClicks + s.addressCopies} hint={`کلیک نقشه: ${s.mapClicks} · کپی آدرس: ${s.addressCopies}`} />
      </div>

      {/* Note about order forms */}
      <div className="rounded-xl border border-[#E8E5DF] bg-[#F7F6F2] px-4 py-2.5 text-[11px] text-[#77736D]">
        <strong>شفافیت داده:</strong> ثبت سفارش این استودیو به‌صورت مستقیم از طریق <strong>واتساپ</strong> انجام می‌شود؛ بنابراین فیلد «ارسال فرم تماس» در این وب‌سایت وجود ندارد و تبدیل‌های واقعی از روی کلیک واتساپ، تماس، ایمیل، نقشه و کپی آدرس اندازه‌گیری می‌شوند.
      </div>

      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-[#252525]">روند بازدید صفحات و کاربران یکتا</h3>
          <span className="text-[11px] text-[#77736D]">کل رویدادها: <strong className="text-[#252525] tabular-nums">{s.totalEvents}</strong></span>
        </div>
        <IntelligenceTrendChart data={report.trend} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#252525]">صفحات پربازدید</h3>
            <button type="button" onClick={() => onJump('pages')} className="text-[11px] font-bold text-[#A58B68] hover:underline">مشاهده همه</button>
          </div>
          <HBarList items={report.pages.slice(0, 6).map((p) => ({ label: p.path, value: p.views, sub: `${p.users} کاربر`, ltr: true }))} />
        </div>
        <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#252525]">کانال‌های برتر جذب</h3>
            <button type="button" onClick={() => onJump('acquisition')} className="text-[11px] font-bold text-[#A58B68] hover:underline">جزئیات</button>
          </div>
          <HBarList color="#252525" items={report.channels.slice(0, 6).map((c) => ({ label: CHANNEL_LABELS[c.channel] || c.channel, value: c.sessions, sub: `${c.conversions} تبدیل` }))} />
        </div>
      </div>
    </div>
  );
};

/* =====================================================================
   2. LIVE ACTIVITY
   ===================================================================== */
export const ViewLive: React.FC<{
  report: IntelligenceReport;
  autoRefreshSec: number;
  setAutoRefreshSec: (n: number) => void;
  onRefresh: () => void;
}> = ({ report, autoRefreshSec, setAutoRefreshSec, onRefresh }) => {
  const recentConversions = report.recentEvents.filter((e) =>
    ['whatsapp_click', 'map_click', 'phone_click', 'email_click', 'address_copy'].includes(e.event_type)
  );

  return (
    <div className="space-y-5">
      <SectionHeader
        title="فعالیت زنده (Live Activity)"
        subtitle="پایش نزدیک به لحظه رویدادها از Supabase (با تأخیر حدود چند ثانیه تا ثبت کوئری؛ نه گزارش تاریخچه‌ای با تأخیر روزانه)."
        generatedAt={report.generatedAt}
        action={
          <div className="flex items-center gap-2">
            <select
              value={autoRefreshSec}
              onChange={(e) => setAutoRefreshSec(Number(e.target.value))}
              className="rounded-lg border border-[#E8E5DF] bg-[#F7F6F2] px-2.5 py-1.5 text-[11px] font-bold text-[#252525]"
            >
              <option value={0}>رفرش خودکار: خاموش</option>
              <option value={15}>هر ۱۵ ثانیه</option>
              <option value={30}>هر ۳۰ ثانیه</option>
              <option value={60}>هر ۶۰ ثانیه</option>
            </select>
            <button type="button" onClick={onRefresh} className="inline-flex items-center gap-1 rounded-lg bg-[#252525] px-3 py-1.5 text-[11px] font-bold text-white">
              <RefreshCw className="h-3.5 w-3.5" /> رفرش
            </button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <div className="text-[11px] font-bold text-emerald-800">کاربران فعال (۱۵ دقیقه اخیر)</div>
          <div className="mt-2 text-4xl font-black text-emerald-900 tabular-nums">{report.liveUsers15m}</div>
        </div>
        <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
          <div className="text-[11px] font-bold text-[#77736D]">تبدیل‌های اخیر در فید</div>
          <div className="mt-2 text-4xl font-black text-[#252525] tabular-nums">{recentConversions.length}</div>
        </div>
        <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
          <div className="text-[11px] font-bold text-[#77736D]">خطاهای ثبت‌شده در بازه</div>
          <div className={`mt-2 text-4xl font-black tabular-nums ${report.summary.errorCount > 0 ? 'text-red-600' : 'text-[#252525]'}`}>
            {report.summary.errorCount}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-[#252525]">
          <Activity className="h-4 w-4 text-[#A58B68]" /> جریان‌زنده رویدادهای اخیر (۴۵ مورد آخر)
        </h3>
        {report.recentEvents.length === 0 ? (
          <EmptyPanel />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-right text-xs">
              <thead>
                <tr className="border-b border-[#E8E5DF] text-[11px] text-[#77736D]">
                  <th className="pb-2">زمان</th>
                  <th className="pb-2">رویداد</th>
                  <th className="pb-2">صفحه</th>
                  <th className="pb-2">کانال</th>
                  <th className="pb-2">جزئیات / عنصر</th>
                  <th className="pb-2">دستگاه</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F1EC]">
                {report.recentEvents.map((ev) => (
                  <tr key={ev.id} className="hover:bg-[#F7F6F2]/70">
                    <td className="py-2 text-[11px] text-[#77736D] whitespace-nowrap">{fmtTimeAgo(ev.created_at)}</td>
                    <td className="py-2">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        ['whatsapp_click', 'map_click', 'phone_click', 'email_click', 'address_copy'].includes(ev.event_type)
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-[#F0EDE7] text-[#252525]'
                      }`}>
                        {EVENT_LABELS[ev.event_type] || ev.event_type}
                      </span>
                    </td>
                    <td dir="ltr" className="py-2 font-mono text-[11px] text-[#252525]">{ev.path}</td>
                    <td className="py-2 text-[11px] text-[#77736D]">{CHANNEL_LABELS[ev.channel] || ev.channel}</td>
                    <td className="max-w-[200px] truncate py-2 text-[11px] text-[#77736D]">{ev.target || ev.media_id || ev.element_id || '—'}</td>
                    <td className="py-2 text-[11px] text-[#77736D]">{DEVICE_LABELS[ev.device_type] || ev.device_type} · {ev.browser}</td>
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
   3. TRAFFIC SOURCES & ACQUISITION
   ===================================================================== */
export const ViewAcquisition: React.FC<{
  report: IntelligenceReport;
  onFilterChannel: (ch: string) => void;
}> = ({ report, onFilterChannel }) => (
  <div className="space-y-5">
    <SectionHeader
      title="منابع ترافیک و جذب مخاطب (Acquisition)"
      subtitle="دسته‌بندی کانال‌ها، ارجاع‌دهندگان خارجی (Referrers)، کمپین‌های UTM و صفحات فرود. موارد فاقد ارجاع با برچسب صادقانه مستقیم/نامشخص نمایش داده می‌شوند."
      generatedAt={report.generatedAt}
    />

    <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-[#252525]">
        <Globe className="h-4 w-4 text-[#A58B68]" /> عملکرد به تفکیک کانال (کلیک روی ردیف برای فیلتر)
      </h3>
      {report.channels.length === 0 ? (
        <EmptyPanel />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-right text-xs">
            <thead>
              <tr className="border-b border-[#E8E5DF] text-[11px] text-[#77736D]">
                <th className="pb-2">کانال</th>
                <th className="pb-2">نشست</th>
                <th className="pb-2">کاربر</th>
                <th className="pb-2">جدید / بازگشتی</th>
                <th className="pb-2">بازدید</th>
                <th className="pb-2">زمان تعامل</th>
                <th className="pb-2">تبدیل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F1EC]">
              {report.channels.map((c) => (
                <tr key={c.channel} onClick={() => onFilterChannel(c.channel)} className="cursor-pointer hover:bg-[#F7F6F2]">
                  <td className="py-2.5 font-bold text-[#252525]">{CHANNEL_LABELS[c.channel] || c.channel}</td>
                  <td className="py-2.5 font-mono tabular-nums">{c.sessions}</td>
                  <td className="py-2.5 font-mono tabular-nums">{c.users}</td>
                  <td className="py-2.5 text-[11px] text-[#77736D] tabular-nums">{c.new_users} / {c.returning_users}</td>
                  <td className="py-2.5 font-mono tabular-nums">{c.pageviews}</td>
                  <td className="py-2.5 text-[11px] tabular-nums">{fmtSec(c.avg_sec)}</td>
                  <td className="py-2.5 font-mono font-bold text-emerald-700 tabular-nums">{c.conversions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>

    <div className="grid gap-5 lg:grid-cols-2">
      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
        <h3 className="mb-3 text-sm font-extrabold text-[#252525]">سایت‌های ارجاع‌دهنده خارجی (Referrers)</h3>
        <HBarList
          items={report.referrers.map((r) => ({
            label: r.domain === 'direct' ? 'مستقیم / بدون Referrer' : r.domain,
            value: r.sessions,
            sub: `${r.users} کاربر`,
            ltr: r.domain !== 'direct',
          }))}
        />
      </div>

      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
        <h3 className="mb-3 text-sm font-extrabold text-[#252525]">صفحات فرود (Landing Pages)</h3>
        {report.landingPages.length === 0 ? (
          <EmptyPanel />
        ) : (
          <div className="space-y-2">
            {report.landingPages.map((lp) => {
              const br = lp.entrances > 0 ? Math.round((lp.bounces / lp.entrances) * 100) : 0;
              return (
                <div key={lp.path} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F7F6F2] px-3 py-2 text-xs">
                  <span dir="ltr" className="truncate font-mono font-semibold text-[#252525]">{lp.path}</span>
                  <span className="text-[11px] text-[#77736D] tabular-nums">
                    ورود: <strong>{lp.entrances}</strong> · پرش: {br}% · تبدیل: <strong className="text-emerald-700">{lp.conversions}</strong>
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>

    <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
      <h3 className="mb-3 text-sm font-extrabold text-[#252525]">کمپین‌های UTM</h3>
      {report.campaigns.length === 0 ? (
        <EmptyPanel
          title="کمپین UTM ثبت نشده است"
          message="برای ردیابی دقیق کمپین‌های اینستاگرام یا تبلیغات، پارامترهایی مانند ?utm_source=instagram&utm_medium=social&utm_campaign=spring را به لینک اضافه کنید."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-right text-xs">
            <thead>
              <tr className="border-b border-[#E8E5DF] text-[11px] text-[#77736D]">
                <th className="pb-2">Source</th>
                <th className="pb-2">Medium</th>
                <th className="pb-2">Campaign</th>
                <th className="pb-2">نشست</th>
                <th className="pb-2">کاربر</th>
                <th className="pb-2">بازدید</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F1EC]">
              {report.campaigns.map((cm, i) => (
                <tr key={i}>
                  <td dir="ltr" className="py-2 font-mono">{cm.source || '—'}</td>
                  <td dir="ltr" className="py-2 font-mono">{cm.medium || '—'}</td>
                  <td dir="ltr" className="py-2 font-mono font-bold text-[#A58B68]">{cm.campaign || '—'}</td>
                  <td className="py-2 font-mono tabular-nums">{cm.sessions}</td>
                  <td className="py-2 font-mono tabular-nums">{cm.users}</td>
                  <td className="py-2 font-mono tabular-nums">{cm.views}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  </div>
);

/* =====================================================================
   4. USER JOURNEYS & PATH EXPLORATION
   ===================================================================== */
export const ViewJourneys: React.FC<{ report: IntelligenceReport }> = ({ report }) => {
  const [fromFilter, setFromFilter] = useState('');
  const [toFilter, setToFilter] = useState('');

  const paths = useMemo(() => {
    const s = new Set<string>();
    for (const t of report.transitions) {
      s.add(t.from_path);
      if (t.to_path !== '__EXIT__') s.add(t.to_path);
    }
    return Array.from(s).sort();
  }, [report.transitions]);

  const filtered = report.transitions.filter((t) => {
    if (fromFilter && t.from_path !== fromFilter) return false;
    if (toFilter && t.to_path !== toFilter) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      <SectionHeader
        title="مسیر حرکت کاربران (User Journeys)"
        subtitle="توالی واقعی انتقال کاربران از هر صفحه به صفحه بعد بر اساس ترتیب زمانی هر نشست در دیتابیس (داده‌های تجمیع‌شده)."
        generatedAt={report.generatedAt}
      />

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E8E5DF] bg-white p-4">
        <Compass className="h-4 w-4 text-[#A58B68]" />
        <select value={fromFilter} onChange={(e) => setFromFilter(e.target.value)} className="rounded-lg border border-[#E8E5DF] bg-[#F7F6F2] px-3 py-1.5 text-xs">
          <option value="">همه صفحات مبدأ</option>
          {paths.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <ArrowLeft className="h-4 w-4 text-[#77736D]" />
        <select value={toFilter} onChange={(e) => setToFilter(e.target.value)} className="rounded-lg border border-[#E8E5DF] bg-[#F7F6F2] px-3 py-1.5 text-xs">
          <option value="">همه صفحات مقصد</option>
          <option value="__EXIT__">خروج از سایت</option>
          {paths.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5 lg:col-span-8">
          <h3 className="mb-3 text-sm font-extrabold text-[#252525]">متداول‌ترین انتقال‌های بین صفحات</h3>
          {filtered.length === 0 ? (
            <EmptyPanel />
          ) : (
            <div className="space-y-2">
              {filtered.map((t, i) => (
                <div key={`${t.from_path}-${t.to_path}-${i}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F0EDE7] bg-[#F7F6F2] px-3.5 py-2.5 text-xs">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <span dir="ltr" className="font-mono font-bold text-[#252525]">{t.from_path}</span>
                    <ArrowLeft className="h-3.5 w-3.5 text-[#A58B68]" />
                    <span dir={t.to_path === '__EXIT__' ? 'rtl' : 'ltr'} className={`font-mono font-bold ${t.to_path === '__EXIT__' ? 'text-red-600' : 'text-[#A58B68]'}`}>
                      {t.to_path === '__EXIT__' ? 'خروج از سایت' : t.to_path}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-[#77736D] tabular-nums">
                    <span><strong className="text-[#252525]">{t.count}</strong> انتقال</span>
                    <span>{t.sessions} نشست</span>
                    {t.to_path !== '__EXIT__' && <span>میانگین {fmtSec(t.avg_step_sec)}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5 lg:col-span-4">
          <h3 className="mb-3 text-sm font-extrabold text-[#252525]">صفحات خروج (Exit Pages)</h3>
          <HBarList color="#252525" items={report.exitPages.map((e) => ({ label: e.path, value: e.exits, ltr: true }))} />
        </div>
      </div>
    </div>
  );
};
