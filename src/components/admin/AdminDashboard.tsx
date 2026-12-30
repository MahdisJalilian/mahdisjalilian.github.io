import React, { useEffect, useState } from 'react';
import {
  FileText,
  FolderKanban,
  Newspaper,
  Image as ImageIcon,
  Plus,
  Clock,
  CheckCircle2,
  Database,
  ArrowLeft,
  Activity,
  Sparkles,
  BarChart3,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { resolveSafeImage } from '../../utils/resolveImage';
import { fetchAnalyticsReport } from '../../services/analyticsApi';
import type { AnalyticsReport } from '../../types/analytics';

interface AdminDashboardProps {
  onNavigate: (tab: string, editId?: string) => void;
  onSeed: () => void;
  seeding: boolean;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate, onSeed, seeding }) => {
  const { pages, projects, posts, media, activity, isCloudConnected, isCloudSeeded, userEmail } = useCms();
  const [miniReport, setMiniReport] = useState<AnalyticsReport | null>(null);

  useEffect(() => {
    if (!isCloudConnected || !userEmail) return;
    let active = true;
    fetchAnalyticsReport(7).then(({ data }) => {
      if (active && data) setMiniReport(data);
    });
    return () => {
      active = false;
    };
  }, [isCloudConnected, userEmail]);

  const publishedProj = projects.filter((p) => p.status === 'published').length;
  const draftProj = projects.filter((p) => p.status !== 'published').length;
  const publishedPosts = posts.filter((p) => p.status === 'published').length;
  const draftPosts = posts.filter((p) => p.status === 'draft').length;
  const scheduledPosts = posts.filter((p) => p.status === 'scheduled').length;

  const recentProjects = [...projects]
    .sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime())
    .slice(0, 4);

  const recentPosts = [...posts]
    .sort((a, b) => new Date(b.updatedAt || b.publishedAt).getTime() - new Date(a.updatedAt || a.publishedAt).getTime())
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Cloud Seed Banner if tables are connected but empty */}
      {isCloudConnected && !isCloudSeeded && (
        <div className="flex flex-col gap-4 rounded-2xl border border-[#C9BBA7] bg-[#FFFBF2] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#A58B68]/15 text-[#A58B68]">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#252525]">تکمیل همگام‌سازی بدون بازنویسی تغییرات شما</h2>
              <p className="mt-1 text-xs leading-6 text-[#77736D]">
                بعضی جداول Supabase هنوز کامل نیستند. با کلیک روی دکمه زیر، فقط رکوردهای مفقود (صفحات، {projects.length} پروژه، مقالات و رسانه) اضافه می‌شوند و هیچ ویرایش قبلی شما بازنویسی نخواهد شد.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={onSeed}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#252525] px-5 py-2.5 text-xs font-bold text-[#F7F6F2] transition hover:bg-[#A58B68] disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            <span>{seeding ? 'در حال همگام‌سازی...' : 'ارسال داده‌های فعلی به Supabase'}</span>
          </button>
        </div>
      )}

      {/* Real KPI Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('projects')}
          className="rounded-2xl border border-[#DDD7CE] bg-white p-5 text-right transition hover:border-[#A58B68]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#77736D]">پروژه‌های پورتفولیو</span>
            <FolderKanban className="h-4 w-4 text-[#A58B68]" />
          </div>
          <div className="mt-3 text-3xl font-black text-[#252525] tabular-nums">{projects.length}</div>
          <div className="mt-1.5 flex items-center gap-2 text-[11px] text-[#77736D]">
            <span className="inline-flex items-center gap-1 text-emerald-700">
              <CheckCircle2 className="h-3 w-3" /> {publishedProj} منتشرشده
            </span>
            <span>·</span>
            <span>{draftProj} پیش‌نویس/آرشیو</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('blog')}
          className="rounded-2xl border border-[#DDD7CE] bg-white p-5 text-right transition hover:border-[#A58B68]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#77736D]">مقالات مجله / وبلاگ</span>
            <Newspaper className="h-4 w-4 text-[#A58B68]" />
          </div>
          <div className="mt-3 text-3xl font-black text-[#252525] tabular-nums">{posts.length}</div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-[#77736D]">
            <span className="text-emerald-700">{publishedPosts} منتشر</span>
            <span>·</span>
            <span>{draftPosts} پیش‌نویس</span>
            {scheduledPosts > 0 && (
              <>
                <span>·</span>
                <span className="inline-flex items-center gap-0.5 text-amber-700">
                  <Clock className="h-3 w-3" /> {scheduledPosts} زمان‌بندی
                </span>
              </>
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('pages')}
          className="rounded-2xl border border-[#DDD7CE] bg-white p-5 text-right transition hover:border-[#A58B68]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#77736D]">صفحات سایت</span>
            <FileText className="h-4 w-4 text-[#A58B68]" />
          </div>
          <div className="mt-3 text-3xl font-black text-[#252525] tabular-nums">{pages.length}</div>
          <div className="mt-1.5 text-[11px] text-[#77736D]">
            {pages.reduce((sum, p) => sum + p.sections.length, 0)} سکشن قابل ویرایش
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('media')}
          className="rounded-2xl border border-[#DDD7CE] bg-white p-5 text-right transition hover:border-[#A58B68]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#77736D]">کتابخانه رسانه</span>
            <ImageIcon className="h-4 w-4 text-[#A58B68]" />
          </div>
          <div className="mt-3 text-3xl font-black text-[#252525] tabular-nums">{media.length}</div>
          <div className="mt-1.5 text-[11px] text-[#77736D]">مدیریت متمرکز تصاویر WebP</div>
        </button>
      </div>

      {/* Live 7-Day Analytics Mini Summary */}
      {miniReport && (
        <button
          type="button"
          onClick={() => onNavigate('analytics')}
          className="flex w-full flex-col gap-4 rounded-2xl border border-[#C9BBA7] bg-[#252525] p-5 text-right text-[#F7F6F2] transition hover:border-[#A58B68] sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#A58B68]/20 text-[#C5A16B]">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs font-extrabold">
                <span>گزارش زنده ۷ روز اخیر</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  {miniReport.liveVisitors15m} فعال
                </span>
              </div>
              <div className="mt-1 text-[11px] text-white/65">
                کلیک کنید تا نمودار روند، منابع، قیف تبدیل و سلامت Core Web Vitals را ببینید.
              </div>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4 text-center sm:gap-6">
            <div>
              <div className="text-lg font-black text-[#C5A16B] tabular-nums">{miniReport.summary.pageviews}</div>
              <div className="text-[10px] text-white/60">بازدید</div>
            </div>
            <div>
              <div className="text-lg font-black tabular-nums">{miniReport.summary.visitors}</div>
              <div className="text-[10px] text-white/60">یکتا</div>
            </div>
            <div>
              <div className="text-lg font-black text-emerald-400 tabular-nums">{miniReport.summary.conversions}</div>
              <div className="text-[10px] text-white/60">تبدیل</div>
            </div>
            <div>
              <div className={`text-lg font-black tabular-nums ${miniReport.summary.errorCount > 0 ? 'text-red-400' : 'text-white'}`}>
                {miniReport.summary.errorCount}
              </div>
              <div className="text-[10px] text-white/60">خطا</div>
            </div>
          </div>
        </button>
      )}

      {/* Quick Publishing Actions */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => onNavigate('projects', 'new')}
          className="inline-flex items-center gap-2 rounded-xl bg-[#252525] px-4 py-2.5 text-xs font-bold text-[#F7F6F2] transition hover:bg-[#A58B68]"
        >
          <Plus className="h-4 w-4" /> پروژه جدید
        </button>
        <button
          type="button"
          onClick={() => onNavigate('blog', 'new')}
          className="inline-flex items-center gap-2 rounded-xl border border-[#C9BBA7] bg-white px-4 py-2.5 text-xs font-bold text-[#252525] transition hover:border-[#A58B68] hover:text-[#A58B68]"
        >
          <Plus className="h-4 w-4" /> مقاله جدید
        </button>
        <button
          type="button"
          onClick={() => onNavigate('pages')}
          className="inline-flex items-center gap-2 rounded-xl border border-[#DDD7CE] bg-white px-4 py-2.5 text-xs font-semibold text-[#252525] transition hover:border-[#A58B68]"
        >
          ویرایش صفحات سایت
        </button>
        <button
          type="button"
          onClick={() => onNavigate('media')}
          className="inline-flex items-center gap-2 rounded-xl border border-[#DDD7CE] bg-white px-4 py-2.5 text-xs font-semibold text-[#252525] transition hover:border-[#A58B68]"
        >
          آپلود تصویر در رسانه
        </button>
      </div>

      {/* Main Content Split */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Projects */}
        <section className="rounded-2xl border border-[#DDD7CE] bg-white p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#252525]">آخرین پروژه‌های ویرایش‌شده</h2>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#A58B68] hover:underline"
            >
              همه پروژه‌ها <ArrowLeft className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#EEECE6]">
            {recentProjects.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onNavigate('projects', p.id)}
                className="flex w-full items-center gap-3.5 py-3 text-right transition hover:bg-[#F7F6F2] rounded-xl px-2 -mx-2"
              >
                <img
                  src={resolveSafeImage(p.coverImage)}
                  alt={p.title}
                  className="h-12 w-16 shrink-0 rounded-lg border border-[#DDD7CE] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-bold text-[#252525]">{p.title}</div>
                  <div className="mt-0.5 text-[11px] text-[#77736D]">
                    {p.category} · سال {p.yearText}
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    p.status === 'published'
                      ? 'bg-emerald-50 text-emerald-700'
                      : p.status === 'draft'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-[#EEECE6] text-[#77736D]'
                  }`}
                >
                  {p.status === 'published' ? 'منتشر' : p.status === 'draft' ? 'پیش‌نویس' : 'آرشیو'}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Recent Activity Log */}
        <section className="rounded-2xl border border-[#DDD7CE] bg-white p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#252525]">
              <Activity className="h-4 w-4 text-[#A58B68]" /> فعالیت‌های اخیر
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('revisions')}
              className="text-xs font-semibold text-[#A58B68] hover:underline"
            >
              تاریخچه
            </button>
          </div>
          {activity.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DDD7CE] bg-[#F7F6F2] p-6 text-center text-xs text-[#77736D]">
              پس از اولین ذخیره در Supabase، گزارش دقیق تغییرات با نام کاربر و زمان اینجا نمایش داده می‌شود.
            </div>
          ) : (
            <div className="space-y-3">
              {activity.slice(0, 6).map((a) => (
                <div key={a.id} className="flex items-start gap-2.5 border-b border-[#EEECE6] pb-2.5 last:border-0">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#A58B68]" />
                  <div className="min-w-0 flex-1 text-xs">
                    <div className="font-semibold text-[#252525]">
                      {a.action}: <span className="font-normal text-[#77736D]">{a.entityTitle}</span>
                    </div>
                    <div className="mt-0.5 text-[10px] text-[#77736D]">
                      {a.actorEmail} · {new Date(a.createdAt).toLocaleString('fa-IR')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Recent Blog Activity */}
      <section className="rounded-2xl border border-[#DDD7CE] bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-[#252525]">آخرین مقالات مجله</h2>
          <button
            type="button"
            onClick={() => onNavigate('blog')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#A58B68] hover:underline"
          >
            مدیریت وبلاگ <ArrowLeft className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {recentPosts.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => onNavigate('blog', post.id)}
              className="overflow-hidden rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] text-right transition hover:border-[#A58B68]"
            >
              <div className="aspect-[16/10] bg-[#EEECE6]">
                {post.featuredImage && (
                  <img
                    src={resolveSafeImage(post.featuredImage)}
                    alt={post.title}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div className="p-3">
                <div className="line-clamp-2 text-xs font-bold leading-5 text-[#252525]">{post.title}</div>
                <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#77736D]">
                  <span>{post.readingTimeMinutes} دقیقه مطالعه</span>
                  <span
                    className={
                      post.status === 'published'
                        ? 'font-bold text-emerald-700'
                        : post.status === 'scheduled'
                        ? 'font-bold text-amber-700'
                        : 'text-[#77736D]'
                    }
                  >
                    {post.status === 'published'
                      ? 'منتشر'
                      : post.status === 'scheduled'
                      ? 'زمان‌بندی'
                      : post.status === 'archived'
                      ? 'آرشیو'
                      : 'پیش‌نویس'}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
