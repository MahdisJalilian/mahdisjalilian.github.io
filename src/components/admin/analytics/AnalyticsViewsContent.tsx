import React, { useState } from 'react';
import { MapPin, MousePointerClick, Image as ImageIcon, Layers, Upload, ExternalLink, Info } from 'lucide-react';
import type { IntelligenceReport } from '../../../types/analytics';
import { parseSimpleCsv } from '../../../services/analyticsApi';
import {
  CHANNEL_LABELS,
  DEVICE_LABELS,
  EVENT_LABELS,
  SectionHeader,
  HBarList,
  EmptyPanel,
  fmtSec,
} from './AnalyticsPrimitives';

/* =====================================================================
   5. PAGES & SECTION-LEVEL ANALYTICS
   ===================================================================== */
export const ViewPages: React.FC<{ report: IntelligenceReport }> = ({ report }) => (
  <div className="space-y-5">
    <SectionHeader
      title="عملکرد صفحات و بخش‌ها (Pages & Sections)"
      subtitle="بررسی بازدید، زمان تعامل، عمق اسکرول، ورود/خروج و تبدیل برای هر صفحه و میزان دیده‌شدن بخش‌های صفحه."
      generatedAt={report.generatedAt}
    />

    <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
      <h3 className="mb-3 text-sm font-extrabold text-[#252525]">جدول جامع صفحات</h3>
      {report.pages.length === 0 ? (
        <EmptyPanel />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-right text-xs">
            <thead>
              <tr className="border-b border-[#E8E5DF] text-[11px] text-[#77736D]">
                <th className="pb-2">صفحه</th>
                <th className="pb-2">بازدید</th>
                <th className="pb-2">کاربر</th>
                <th className="pb-2">ورود</th>
                <th className="pb-2">خروج (نرخ)</th>
                <th className="pb-2">زمان تعامل</th>
                <th className="pb-2">اسکرول</th>
                <th className="pb-2">تبدیل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F1EC]">
              {report.pages.map((p) => {
                const exitPct = p.views > 0 ? Math.round((p.exits / p.views) * 100) : 0;
                return (
                  <tr key={p.path} className="hover:bg-[#F7F6F2]">
                    <td dir="ltr" className="py-2.5 font-mono font-bold text-[#252525]">{p.path}</td>
                    <td className="py-2.5 font-mono tabular-nums">{p.views}</td>
                    <td className="py-2.5 font-mono tabular-nums">{p.users}</td>
                    <td className="py-2.5 font-mono tabular-nums">{p.entrances}</td>
                    <td className="py-2.5 text-[11px] tabular-nums">{p.exits} ({exitPct}%)</td>
                    <td className="py-2.5 text-[11px] tabular-nums">{fmtSec(p.avg_sec)}</td>
                    <td className="py-2.5 font-mono tabular-nums">{p.avg_scroll}%</td>
                    <td className="py-2.5 font-mono font-bold text-emerald-700 tabular-nums">{p.conversions}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>

    <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-[#252525]">
        <Layers className="h-4 w-4 text-[#A58B68]" /> عملکرد بخش‌های صفحه (IntersectionObserver)
      </h3>
      {report.sections.length === 0 ? (
        <EmptyPanel message="هنوز بازدید بخش‌های دارای شناسه (section[id] یا data-analytics-section) ثبت نشده است." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {report.sections.map((sec, i) => (
            <div key={`${sec.section_id}-${i}`} className="rounded-xl border border-[#E8E5DF] bg-[#F7F6F2] p-3.5 text-xs">
              <div dir="ltr" className="font-mono font-bold text-[#252525]">#{sec.section_id}</div>
              <div dir="ltr" className="mt-0.5 text-[10px] text-[#77736D]">{sec.path}</div>
              <div className="mt-2.5 flex justify-between text-[11px] tabular-nums">
                <span>نمایش: <strong>{sec.impressions}</strong></span>
                <span>نشست: <strong>{sec.sessions}</strong></span>
                <span>کلیک CTA: <strong className="text-[#A58B68]">{sec.cta_clicks}</strong></span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
);

/* =====================================================================
   6. IMAGE INTELLIGENCE
   ===================================================================== */
export const ViewImages: React.FC<{ report: IntelligenceReport }> = ({ report }) => {
  const highImpLowClick = report.images.filter((im) => im.impressions >= 5 && im.clicks === 0 && im.lightbox_opens === 0);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="هوشمندی تصاویر (Image Intelligence)"
        subtitle="تفکیک دقیق نمایش واقعی در Viewport (نه درخواست خام شبکه)، کلیک روی تصویر، بازکردن Lightbox و مبدأ فنی میزبانی فایل."
        generatedAt={report.generatedAt}
      />

      <div className="rounded-xl border border-[#E8E5DF] bg-[#F7F6F2] px-4 py-2.5 text-[11px] text-[#77736D]">
        <Info className="ml-1 inline h-3.5 w-3.5 text-[#A58B68]" />
        مبدأ فنی فایل تصویر (مثل `same-origin` یا `supabase-storage`) به‌صورت مستقل از کانال ورودی بازدیدکننده (مثل اینستاگرام) ثبت می‌شود.
      </div>

      {highImpLowClick.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <strong>{highImpLowClick.length} تصویر</strong> دارای نمایش بالا (≥۵) اما بدون کلیک یا بزرگ‌نمایی هستند؛ بررسی کادربندی یا تیتر آن‌ها توصیه می‌شود.
        </div>
      )}

      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-[#252525]">
          <ImageIcon className="h-4 w-4 text-[#A58B68]" /> رتبه‌بندی عملکرد تصاویر پورتفولیو
        </h3>
        {report.images.length === 0 ? (
          <EmptyPanel />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-right text-xs">
              <thead>
                <tr className="border-b border-[#E8E5DF] text-[11px] text-[#77736D]">
                  <th className="pb-2">تصویر / شناسه رسانه</th>
                  <th className="pb-2">مبدأ فنی</th>
                  <th className="pb-2">نمایش (Viewport)</th>
                  <th className="pb-2">نشست یکتا</th>
                  <th className="pb-2">کلیک</th>
                  <th className="pb-2">بازکردن Lightbox</th>
                  <th className="pb-2">زوم</th>
                  <th className="pb-2">نرخ تعامل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F1EC]">
                {report.images.map((im) => {
                  const ctr = im.impressions > 0 ? Math.round(((im.clicks + im.lightbox_opens) / im.impressions) * 100) : 0;
                  return (
                    <tr key={im.media_key} className="hover:bg-[#F7F6F2]">
                      <td className="max-w-[240px] py-2.5">
                        <div className="truncate font-bold text-[#252525]">{im.title || im.media_key}</div>
                        <div dir="ltr" className="truncate font-mono text-[10px] text-[#77736D]">{im.media_key}</div>
                      </td>
                      <td dir="ltr" className="py-2.5 font-mono text-[10px] text-[#77736D]">{im.origin || 'same-origin'}</td>
                      <td className="py-2.5 font-mono tabular-nums">{im.impressions}</td>
                      <td className="py-2.5 font-mono tabular-nums">{im.unique_sessions}</td>
                      <td className="py-2.5 font-mono tabular-nums">{im.clicks}</td>
                      <td className="py-2.5 font-mono font-bold text-[#A58B68] tabular-nums">{im.lightbox_opens}</td>
                      <td className="py-2.5 font-mono tabular-nums">{im.zooms}</td>
                      <td className="py-2.5 font-mono font-bold text-emerald-700 tabular-nums">{ctr}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

/* =====================================================================
   7. BUTTONS & INTERACTIONS
   ===================================================================== */
export const ViewButtons: React.FC<{ report: IntelligenceReport }> = ({ report }) => {
  const s = report.summary;
  const projectClicks = report.buttons
    .filter((b) => b.event_type === 'project_card_click')
    .reduce((sum, b) => sum + b.clicks, 0);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="دکمه‌ها، CTAها و تعاملات"
        subtitle="اندازه‌گیری کلیک‌های واقعی روی لینک‌های هدر، فوتر، کارت‌های پروژه، واتساپ، تماس، ایمیل و لینک‌های خروجی."
        generatedAt={report.generatedAt}
      />

      {/* Side-by-side CTA Comparison */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#C9BBA7] bg-[#FFFBF2] p-4">
          <div className="text-[11px] text-[#77736D]">کلیک سفارش واتساپ</div>
          <div className="mt-1 text-3xl font-black text-[#252525] tabular-nums">{s.whatsappClicks}</div>
        </div>
        <div className="rounded-2xl border border-[#E8E5DF] bg-white p-4">
          <div className="text-[11px] text-[#77736D]">کلیک کارت پروژه‌ها</div>
          <div className="mt-1 text-3xl font-black text-[#252525] tabular-nums">{projectClicks}</div>
        </div>
        <div className="rounded-2xl border border-[#E8E5DF] bg-white p-4">
          <div className="text-[11px] text-[#77736D]">تماس / ایمیل</div>
          <div className="mt-1 text-3xl font-black text-[#252525] tabular-nums">{s.phoneClicks + s.emailClicks}</div>
        </div>
        <div className="rounded-2xl border border-[#E8E5DF] bg-white p-4">
          <div className="text-[11px] text-[#77736D]">لینک‌های خروجی</div>
          <div className="mt-1 text-3xl font-black text-[#252525] tabular-nums">{s.outboundClicks}</div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-[#252525]">
          <MousePointerClick className="h-4 w-4 text-[#A58B68]" /> رتبه‌بندی عناصر تعاملی
        </h3>
        {report.buttons.length === 0 ? (
          <EmptyPanel />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-right text-xs">
              <thead>
                <tr className="border-b border-[#E8E5DF] text-[11px] text-[#77736D]">
                  <th className="pb-2">برچسب / شناسه</th>
                  <th className="pb-2">نوع</th>
                  <th className="pb-2">صفحه</th>
                  <th className="pb-2">کلیک</th>
                  <th className="pb-2">نشست یکتا</th>
                  <th className="pb-2">موبایل / دسکتاپ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F1EC]">
                {report.buttons.map((b) => (
                  <tr key={b.element_id} className="hover:bg-[#F7F6F2]">
                    <td className="max-w-[230px] py-2.5">
                      <div className="truncate font-bold text-[#252525]">{b.label || b.element_id}</div>
                      <div dir="ltr" className="truncate font-mono text-[10px] text-[#77736D]">{b.element_id}</div>
                    </td>
                    <td className="py-2.5 text-[11px]">{EVENT_LABELS[b.event_type] || b.event_type}</td>
                    <td dir="ltr" className="py-2.5 font-mono text-[11px] text-[#77736D]">{b.path}</td>
                    <td className="py-2.5 font-mono font-bold text-[#252525] tabular-nums">{b.clicks}</td>
                    <td className="py-2.5 font-mono tabular-nums">{b.unique_sessions}</td>
                    <td className="py-2.5 text-[11px] text-[#77736D] tabular-nums">{b.mobile_clicks} / {b.desktop_clicks}</td>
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
   8. GOOGLE MAPS & LOCATION ANALYTICS
   ===================================================================== */
export const ViewMaps: React.FC<{
  report: IntelligenceReport;
  mapUrl?: string;
  address?: string;
}> = ({ report, mapUrl, address }) => {
  const [gbpRows, setGbpRows] = useState<{ headers: string[]; rows: string[][] } | null>(null);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="تحلیل گوگل مپ و موقعیت دفتر"
        subtitle="ردیابی کلیک روی لینک نقشه گوگل و کپی آدرس دفتر (کرمانشاه — دفتر آتریم). به‌دلیل رعایت حریم خصوصی، موقعیت دقیق فیزیکی کاربران ذخیره نمی‌شود."
        generatedAt={report.generatedAt}
        action={
          mapUrl && (
            <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl bg-[#252525] px-3.5 py-2 text-[11px] font-bold text-white hover:bg-[#A58B68]">
              <ExternalLink className="h-3.5 w-3.5" /> بازکردن نقشه دفتر
            </a>
          )
        }
      />

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-6 text-amber-900">
        <strong>تمایز دقیق متریک‌ها:</strong> کلیک روی لینک گوگل مپ داخل سایت به معنای «درخواست مسیریابی از Google Business Profile» یا «مراجعه حضوری قطعی» نیست. آمار رسمی بازدید پروفایل گوگل مپ فقط از طریق API مجاز یا ایمپورت دستی CSV در پایین در دسترس است.
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#C9BBA7] bg-[#FFFBF2] p-5">
          <div className="flex items-center justify-between text-xs text-[#77736D]"><span>کلیک لینک گوگل مپ</span><MapPin className="h-4 w-4 text-[#A58B68]" /></div>
          <div className="mt-2 text-3xl font-black text-[#252525] tabular-nums">{report.maps.mapClicks}</div>
        </div>
        <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
          <div className="text-xs text-[#77736D]">نشست‌های یکتای کلیک نقشه</div>
          <div className="mt-2 text-3xl font-black text-[#252525] tabular-nums">{report.maps.mapSessions}</div>
        </div>
        <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
          <div className="text-xs text-[#77736D]">کپی آدرس دفتر</div>
          <div className="mt-2 text-3xl font-black text-[#252525] tabular-nums">{report.maps.addressCopies}</div>
        </div>
      </div>

      {address && (
        <div className="rounded-2xl border border-[#E8E5DF] bg-white p-4 text-xs">
          <span className="font-bold text-[#77736D]">آدرس فعال دفتر: </span>
          <span className="font-semibold text-[#252525]">{address}</span>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
          <h3 className="mb-3 text-sm font-extrabold text-[#252525]">بر اساس صفحه</h3>
          <HBarList items={report.maps.byPage.map((p) => ({ label: p.path, value: p.count, ltr: true }))} />
        </div>
        <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
          <h3 className="mb-3 text-sm font-extrabold text-[#252525]">بر اساس کانال</h3>
          <HBarList color="#252525" items={report.maps.byChannel.map((c) => ({ label: CHANNEL_LABELS[c.name] || c.name, value: c.count }))} />
        </div>
        <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
          <h3 className="mb-3 text-sm font-extrabold text-[#252525]">بر اساس دستگاه</h3>
          <HBarList items={report.maps.byDevice.map((d) => ({ label: DEVICE_LABELS[d.name] || d.name, value: d.count }))} />
        </div>
      </div>

      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-[#252525]">ورود دستی گزارش Google Business Profile (CSV)</h3>
            <p className="text-[11px] text-[#77736D]">خروجی رسمی پنل گوگل بیزینس را برای بررسی کنار آمار سایت بارگذاری کنید (بدون ارسال به سرور خارجی).</p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#C9BBA7] bg-[#F7F6F2] px-3.5 py-2 text-xs font-bold text-[#252525] hover:border-[#A58B68]">
            <Upload className="h-3.5 w-3.5" /> بارگذاری CSV
            <input type="file" accept=".csv,text/csv" className="hidden" onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              setGbpRows(parseSimpleCsv(await f.text()));
            }} />
          </label>
        </div>
        {gbpRows && (
          <div className="overflow-x-auto rounded-xl border border-[#E8E5DF]">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#F7F6F2]">
                <tr>{gbpRows.headers.slice(0, 6).map((h, i) => <th key={i} className="p-2">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-[#F4F1EC]">
                {gbpRows.rows.slice(0, 20).map((r, ri) => (
                  <tr key={ri}>{r.slice(0, 6).map((c, ci) => <td key={ci} className="p-2">{c}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
