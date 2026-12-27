import React, { useState } from 'react';
import { FolderKanban, Newspaper, Flame, Search, Upload, ExternalLink, ShieldCheck } from 'lucide-react';
import type { IntelligenceReport } from '../../../types/analytics';
import type { CmsPage, CmsProject, CmsBlogPost } from '../../../types/cms';
import { parseSimpleCsv } from '../../../services/analyticsApi';
import { SectionHeader, HBarList, EmptyPanel, fmtSec } from './AnalyticsPrimitives';

/* =====================================================================
   9. PORTFOLIO PROJECT ANALYTICS (with 2-project side-by-side compare)
   ===================================================================== */
export const ViewProjects: React.FC<{
  report: IntelligenceReport;
  projects: CmsProject[];
}> = ({ report, projects }) => {
  const titleMap = new Map(projects.map((p) => [p.slug, p.title]));
  const [cmpA, setCmpA] = useState('');
  const [cmpB, setCmpB] = useState('');

  const rowA = report.projects.find((p) => p.slug === cmpA);
  const rowB = report.projects.find((p) => p.slug === cmpB);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="تحلیل عملکرد پروژه‌های پورتفولیو"
        subtitle="بررسی بازدید، بازکردن گالری، میانگین زمان تعامل و سهم هر پروژه در تبدیل نهایی کاربران به ارتباط."
        generatedAt={report.generatedAt}
      />

      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-[#252525]">
          <FolderKanban className="h-4 w-4 text-[#A58B68]" /> رتبه‌بندی پروژه‌ها
        </h3>
        {report.projects.length === 0 ? (
          <EmptyPanel />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-right text-xs">
              <thead>
                <tr className="border-b border-[#E8E5DF] text-[11px] text-[#77736D]">
                  <th className="pb-2">پروژه</th>
                  <th className="pb-2">بازدید</th>
                  <th className="pb-2">کاربر یکتا</th>
                  <th className="pb-2">بازکردن گالری</th>
                  <th className="pb-2">میانگین تعامل</th>
                  <th className="pb-2">تبدیل کمکی</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F1EC]">
                {report.projects.map((p) => (
                  <tr key={p.slug} className="hover:bg-[#F7F6F2]">
                    <td className="py-2.5 font-bold text-[#252525]">{titleMap.get(p.slug) || p.slug}</td>
                    <td className="py-2.5 font-mono tabular-nums">{p.views}</td>
                    <td className="py-2.5 font-mono tabular-nums">{p.users}</td>
                    <td className="py-2.5 font-mono text-[#A58B68] font-bold tabular-nums">{p.gallery_opens}</td>
                    <td className="py-2.5 text-[11px] tabular-nums">{fmtSec(p.avg_sec)}</td>
                    <td className="py-2.5 font-mono font-bold text-emerald-700 tabular-nums">{p.assisted_conversions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Compare 2 projects */}
      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5 space-y-4">
        <h3 className="text-sm font-extrabold text-[#252525]">مقایسه دو پروژه کنار هم</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <select value={cmpA} onChange={(e) => setCmpA(e.target.value)} className="rounded-xl border border-[#E8E5DF] bg-[#F7F6F2] px-3 py-2 text-xs">
            <option value="">انتخاب پروژه اول...</option>
            {report.projects.map((p) => <option key={p.slug} value={p.slug}>{titleMap.get(p.slug) || p.slug}</option>)}
          </select>
          <select value={cmpB} onChange={(e) => setCmpB(e.target.value)} className="rounded-xl border border-[#E8E5DF] bg-[#F7F6F2] px-3 py-2 text-xs">
            <option value="">انتخاب پروژه دوم...</option>
            {report.projects.map((p) => <option key={p.slug} value={p.slug}>{titleMap.get(p.slug) || p.slug}</option>)}
          </select>
        </div>
        {(rowA || rowB) && (
          <div className="grid gap-3 sm:grid-cols-2">
            {[rowA, rowB].map((r, i) => (
              <div key={i} className="rounded-xl border border-[#E8E5DF] bg-[#F7F6F2] p-4 text-xs">
                {!r ? (
                  <span className="text-[#77736D]">پروژه‌ای انتخاب نشده</span>
                ) : (
                  <div className="space-y-1.5">
                    <div className="font-extrabold text-[#252525]">{titleMap.get(r.slug) || r.slug}</div>
                    <div>بازدید: <strong>{r.views}</strong> · یکتا: <strong>{r.users}</strong></div>
                    <div>بازکردن گالری: <strong className="text-[#A58B68]">{r.gallery_opens}</strong></div>
                    <div>میانگین تعامل: <strong>{fmtSec(r.avg_sec)}</strong></div>
                    <div>تبدیل کمکی: <strong className="text-emerald-700">{r.assisted_conversions}</strong></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* =====================================================================
   10. BLOG & CONTENT ANALYTICS
   ===================================================================== */
export const ViewBlog: React.FC<{
  report: IntelligenceReport;
  posts: CmsBlogPost[];
}> = ({ report, posts }) => {
  const titleMap = new Map(posts.map((p) => [p.slug, p.title]));
  return (
    <div className="space-y-5">
      <SectionHeader
        title="عملکرد مقالات و مجله (Blog Analytics)"
        subtitle="بررسی میزان مطالعه، عمق اسکرول، زمان حضور و سهم هر مقاله در تبدیل مخاطبان به سفارش."
        generatedAt={report.generatedAt}
      />
      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-[#252525]">
          <Newspaper className="h-4 w-4 text-[#A58B68]" /> مقالات پربازدید
        </h3>
        {report.blog.length === 0 ? (
          <EmptyPanel />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[660px] text-right text-xs">
              <thead>
                <tr className="border-b border-[#E8E5DF] text-[11px] text-[#77736D]">
                  <th className="pb-2">عنوان مقاله</th>
                  <th className="pb-2">بازدید</th>
                  <th className="pb-2">کاربر یکتا</th>
                  <th className="pb-2">میانگین مطالعه</th>
                  <th className="pb-2">عمق اسکرول</th>
                  <th className="pb-2">تبدیل کمکی</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F1EC]">
                {report.blog.map((b) => (
                  <tr key={b.slug} className="hover:bg-[#F7F6F2]">
                    <td className="py-2.5 font-bold text-[#252525]">{titleMap.get(b.slug) || b.slug}</td>
                    <td className="py-2.5 font-mono tabular-nums">{b.views}</td>
                    <td className="py-2.5 font-mono tabular-nums">{b.users}</td>
                    <td className="py-2.5 text-[11px] tabular-nums">{fmtSec(b.avg_sec)}</td>
                    <td className="py-2.5 font-mono tabular-nums">{b.avg_scroll}%</td>
                    <td className="py-2.5 font-mono font-bold text-emerald-700 tabular-nums">{b.assisted_conversions}</td>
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
   11. CONVERSIONS & 6-STEP FUNNEL
   ===================================================================== */
export const ViewConversions: React.FC<{ report: IntelligenceReport }> = ({ report }) => {
  const f = report.funnel;
  const s = report.summary;
  const steps = [
    { label: '۱. ورود به وب‌سایت (Sessions)', val: f.visitSessions },
    { label: '۲. مشاهده لیست نمونه‌کارها (/projects)', val: f.portfolioSessions },
    { label: '۳. بازکردن صفحه اختصاصی پروژه', val: f.projectSessions },
    { label: '۴. بازکردن گالری / زوم تصویر', val: f.gallerySessions },
    { label: '۵. ورود به صفحه درباره و تماس', val: f.contactPageSessions },
    { label: '۶. اقدام به ارتباط (واتساپ / نقشه / تماس / ایمیل)', val: f.conversionSessions },
  ];
  const base = Math.max(1, f.visitSessions);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="تبدیل‌ها و قیف فروش (Conversions & Funnel)"
        subtitle="ردیابی اهداف تجاری واقعی استودیو: کلیک واتساپ، تماس، ایمیل، گوگل مپ و کپی آدرس."
        generatedAt={report.generatedAt}
      />

      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'سفارش واتساپ', val: s.whatsappClicks },
          { label: 'کلیک تماس', val: s.phoneClicks },
          { label: 'کلیک ایمیل', val: s.emailClicks },
          { label: 'کلیک گوگل مپ', val: s.mapClicks },
          { label: 'کپی آدرس', val: s.addressCopies },
        ].map((c) => (
          <div key={c.label} className="rounded-2xl border border-[#E8E5DF] bg-white p-4 text-center">
            <div className="text-[11px] font-semibold text-[#77736D]">{c.label}</div>
            <div className="mt-1.5 text-3xl font-black text-[#252525] tabular-nums">{c.val}</div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-6">
        <h3 className="mb-4 text-sm font-extrabold text-[#252525]">قیف ۶ مرحله‌ای تبدیل مخاطب به سفارش</h3>
        <div className="space-y-4">
          {steps.map((st, idx) => {
            const pct = f.visitSessions > 0 ? Math.round((st.val / base) * 100) : 0;
            const prev = idx > 0 ? steps[idx - 1].val : st.val;
            const dropPct = idx > 0 && prev > 0 ? Math.round(((prev - st.val) / prev) * 100) : 0;
            return (
              <div key={st.label} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#252525]">{st.label}</span>
                  <span className="font-mono text-[11px] text-[#77736D] tabular-nums">
                    <strong className="text-[#252525]">{st.val}</strong> نشست ({pct}%)
                    {idx > 0 && prev > 0 && dropPct > 0 && <span className="mr-2 text-red-600">↓ {dropPct}% ریزش</span>}
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-[#EEECE6]">
                  <div
                    className="h-full rounded-full bg-gradient-to-l from-[#A58B68] to-[#252525] transition-all"
                    style={{ width: `${Math.max(st.val > 0 ? 3 : 0, Math.min(100, pct))}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* =====================================================================
   12. HEATMAPS & SESSION REPLAY (Honest external provider integration)
   ===================================================================== */
export const ViewHeatmaps: React.FC<{ clarityId?: string; posthogKey?: string }> = ({ clarityId, posthogKey }) => (
  <div className="space-y-5">
    <SectionHeader
      title="نقشه حرارتی و بازپخش نشست (Heatmaps & Session Replay)"
      subtitle="اتصال اختیاری به Microsoft Clarity یا PostHog با رعایت کامل حریم خصوصی و ماسک‌سازی ورودی‌ها."
      source="Clarity / PostHog (خارجی)"
    />
    <div className="rounded-2xl border border-[#E8E5DF] bg-white p-6 space-y-4">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
          <Flame className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-sm font-extrabold text-[#252525]">وضعیت اتصال سرویس نقشه حرارتی</h3>
          <p className="mt-1 text-xs leading-6 text-[#77736D]">
            ما هیچ نقشه حرارتی ساختگی در داشبورد تولید نمی‌کنیم. پس از واردکردن شناسه پروژه در تب «اتصال‌ها (Integrations)»، داده‌های واقعی Click Heatmap، Scroll Heatmap، Rage Click و ضبط نشست مستقیماً در پنل رسمی Clarity/PostHog جمع‌آوری می‌شوند.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[#E8E5DF] bg-[#F7F6F2] p-4 space-y-2">
          <div className="text-xs font-extrabold text-[#252525]">Microsoft Clarity</div>
          <div className="text-[11px] text-[#77736D]">
            وضعیت: <strong className={clarityId ? 'text-emerald-700' : 'text-amber-700'}>{clarityId ? `متصل (${clarityId})` : 'پیکربندی نشده'}</strong>
          </div>
          <a href="https://clarity.microsoft.com/projects" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-[#A58B68] hover:underline">
            بازکردن داشبورد Clarity <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
        <div className="rounded-xl border border-[#E8E5DF] bg-[#F7F6F2] p-4 space-y-2">
          <div className="text-xs font-extrabold text-[#252525]">PostHog</div>
          <div className="text-[11px] text-[#77736D]">
            وضعیت: <strong className={posthogKey ? 'text-emerald-700' : 'text-amber-700'}>{posthogKey ? 'کلید ثبت شده' : 'پیکربندی نشده'}</strong>
          </div>
          <a href="https://app.posthog.com/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-[#A58B68] hover:underline">
            بازکردن داشبورد PostHog <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-[11px] text-emerald-800">
        <ShieldCheck className="h-4 w-4 shrink-0" />
        اسکریپت‌های خارجی هرگز روی مسیر `/admin` اجرا نمی‌شوند و در صورت فعال‌بودن حالت Consent، تا پیش از موافقت کاربر بارگذاری نمی‌گردند.
      </div>
    </div>
  </div>
);

/* =====================================================================
   13. SEO & SEARCH CONSOLE
   ===================================================================== */
export const ViewSeo: React.FC<{
  report: IntelligenceReport;
  pages: CmsPage[];
  gscUrl?: string;
}> = ({ report, pages, gscUrl }) => {
  const [gscCsv, setGscCsv] = useState<{ headers: string[]; rows: string[][] } | null>(null);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="سئو و Google Search Console"
        subtitle="ارزیابی واقعی تکمیل بودن متادیتای سئو صفحات CMS، جستجوهای داخلی و امکان ورود دستی خروجی Search Console."
        source="CMS SEO + Search Console CSV"
        generatedAt={report.generatedAt}
        action={
          <a href={gscUrl || 'https://search.google.com/search-console'} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl bg-[#252525] px-3.5 py-2 text-[11px] font-bold text-white hover:bg-[#A58B68]">
            <ExternalLink className="h-3.5 w-3.5" /> Search Console
          </a>
        }
      />

      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-[#252525]">
          <Search className="h-4 w-4 text-[#A58B68]" /> جستجوهای داخلی کاربران در نمونه‌کارها
        </h3>
        <HBarList items={report.queries.map((q) => ({ label: q.query, value: q.count }))} />
      </div>

      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5 space-y-3">
        <h3 className="text-sm font-extrabold text-[#252525]">وضعیت تکمیل سئوی صفحات سایت</h3>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {pages.map((p) => {
            const okCount = [Boolean(p.seoTitle), Boolean(p.seoDescription), Boolean(p.ogImage), !p.noIndex].filter(Boolean).length;
            const pct = Math.round((okCount / 4) * 100);
            return (
              <div key={p.id} className="flex items-center justify-between gap-3 rounded-xl bg-[#F7F6F2] px-3.5 py-2.5 text-xs">
                <div className="min-w-0">
                  <div className="truncate font-bold text-[#252525]">{p.title}</div>
                  <div dir="ltr" className="truncate font-mono text-[10px] text-[#77736D]">/{p.slug}</div>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${pct >= 75 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                  {pct}%
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-[#252525]">ایمپورت خروجی CSV گوگل سرچ کنسول</h3>
            <p className="text-[11px] text-[#77736D]">از آن‌جا که سایت بدون بک‌اند اختصاصی روی GitHub Pages میزبانی می‌شود، اتصال مستقیم OAuth به GSC نیازمند سرور است؛ با بارگذاری CSV، داده‌های واقعی ایمپرشن/کلیک/CTR اینجا نمایش داده می‌شوند.</p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#C9BBA7] bg-[#F7F6F2] px-3.5 py-2 text-xs font-bold text-[#252525]">
            <Upload className="h-3.5 w-3.5" /> انتخاب CSV
            <input type="file" accept=".csv,text/csv" className="hidden" onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              setGscCsv(parseSimpleCsv(await f.text()));
            }} />
          </label>
        </div>
        {gscCsv && (
          <div className="overflow-x-auto rounded-xl border border-[#E8E5DF]">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#F7F6F2]">
                <tr>{gscCsv.headers.slice(0, 6).map((h, i) => <th key={i} className="p-2">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-[#F4F1EC]">
                {gscCsv.rows.slice(0, 25).map((r, ri) => (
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
