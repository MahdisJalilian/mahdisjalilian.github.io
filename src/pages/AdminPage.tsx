import React, { useState, useMemo } from 'react';
import {
  LayoutDashboard,
  BarChart3,
  FileText,
  FolderKanban,
  Newspaper,
  Image as ImageIcon,
  Palette,
  Settings,
  Globe,
  History,
  Users,
  Search,
  LogIn,
  LogOut,
  Menu,
  X,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Lock,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useCms } from '../context/CmsContext';
import { BrandLogo } from '../components/BrandLogo';
import { AdminDashboard } from '../components/admin/AdminDashboard';
import { AnalyticsPlatform } from '../components/admin/analytics/AnalyticsPlatform';
import { AdminPagesEditor } from '../components/admin/AdminPagesEditor';
import { AdminProjectsEditor } from '../components/admin/AdminProjectsEditor';
import { AdminBlogEditor } from '../components/admin/AdminBlogEditor';
import { AdminMediaLibrary } from '../components/admin/AdminMediaLibrary';
import { AdminPalettesManager } from '../components/admin/AdminPalettesManager';
import { AdminSettingsSeo } from '../components/admin/AdminSettingsSeo';
import { AdminRevisionsUsers } from '../components/admin/AdminRevisionsUsers';
import { usePageSeo } from '../utils/usePageSeo';
import {
  recordAdminLogin,
  clearAdminLogin,
  getAdminSessionRemainingLabel,
} from '../utils/adminSession';

type TabId =
  | 'dashboard'
  | 'analytics'
  | 'pages'
  | 'projects'
  | 'blog'
  | 'media'
  | 'palettes'
  | 'settings'
  | 'seo'
  | 'revisions'
  | 'users';

const TAB_GROUPS: {
  group: string;
  items: { id: TabId; label: string; icon: React.FC<{ className?: string }> }[];
}[] = [
  {
    group: 'مرکز مدیریت',
    items: [
      { id: 'dashboard', label: 'داشبورد', icon: LayoutDashboard },
      { id: 'analytics', label: 'آنالیز و مانیتورینگ', icon: BarChart3 },
    ],
  },
  {
    group: 'محتوا و انتشار',
    items: [
      { id: 'pages', label: 'صفحات سایت', icon: FileText },
      { id: 'projects', label: 'نمونه‌کارها و پروژه‌ها', icon: FolderKanban },
      { id: 'blog', label: 'وبلاگ و مقالات', icon: Newspaper },
      { id: 'media', label: 'کتابخانه رسانه', icon: ImageIcon },
      { id: 'palettes', label: 'پالت‌های رنگی', icon: Palette },
    ],
  },
  {
    group: 'تنظیمات و امنیت',
    items: [
      { id: 'settings', label: 'تنظیمات، هدر و فوتر', icon: Settings },
      { id: 'seo', label: 'مدیریت سئو', icon: Globe },
      { id: 'revisions', label: 'تاریخچه تغییرات', icon: History },
      { id: 'users', label: 'کاربران و نقش‌ها', icon: Users },
    ],
  },
];

export const AdminPage: React.FC = () => {
  usePageSeo({
    title: 'پنل مدیریت محتوا (CMS) | استودیو مهدیس جلیلیان',
    description: 'مدیریت صفحات، پروژه‌ها، وبلاگ و رسانه استودیو مهدیس جلیلیان.',
    noIndex: true,
  });

  const {
    pages,
    projects,
    posts,
    categories,
    media,
    isCloudConnected,
    isCloudSeeded,
    userEmail,
    userRole,
    authChecked,
    refreshAll,
    seedDatabase,
  } = useCms();

  const [tab, setTab] = useState<TabId>('dashboard');
  const [editId, setEditId] = useState<string | undefined>(undefined);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null);
  const [seeding, setSeeding] = useState(false);

  // Login State
  const [bypassLocal, setBypassLocal] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [passInput, setPassInput] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const showToast = (msg: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const navigate = (nextTab: string, nextEditId?: string) => {
    setTab(nextTab as TabId);
    setEditId(nextEditId);
    setMobileMenu(false);
    setGlobalQuery('');
    setSearchFocused(false);
  };

  const handleSeed = async () => {
    setSeeding(true);
    const res = await seedDatabase();
    setSeeding(false);
    if (res.ok) showToast('تمام صفحات، پروژه‌ها، مقالات و رسانه در Supabase ثبت شدند.');
    else showToast(res.error || 'خطا در همگام‌سازی اولیه.', 'err');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthBusy(true);
    const rawId = emailInput.trim().toLowerCase();
    // Convenience alias: allow signing in with "admin" without changing server-side Supabase Auth
    const resolvedEmail = rawId.includes('@')
      ? rawId
      : rawId === 'admin'
      ? 'admin@mahdisjalilian.com'
      : rawId;
    const { error } = await supabase.auth.signInWithPassword({
      email: resolvedEmail,
      password: passInput,
    });
    setAuthBusy(false);
    if (error) {
      showToast(`ورود ناموفق: ${error.message}`, 'err');
      return;
    }
    setPassInput('');
    recordAdminLogin();
    showToast('خوش آمدید! اتصال امن به CMS برقرار شد (معتبر تا ۳۰ ساعت).');
  };

  const handleLogout = async () => {
    clearAdminLogin();
    if (supabase) await supabase.auth.signOut();
    showToast('از پنل مدیریت خارج شدید.');
  };

  const exitToWebsite = () => {
    if (/\/admin\/?$/i.test(window.location.pathname)) {
      window.location.href = window.location.pathname.replace(/\/admin\/?$/i, '/') || '/';
    } else {
      window.location.hash = '#/';
    }
  };

  // Global search across all CMS collections
  const globalResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    const out: { kind: string; title: string; tab: TabId; id?: string }[] = [];
    for (const p of pages) {
      if (`${p.title} ${p.slug}`.toLowerCase().includes(q)) {
        out.push({ kind: 'صفحه', title: p.title, tab: 'pages', id: p.id });
      }
    }
    for (const pr of projects) {
      if (`${pr.title} ${pr.category} ${pr.yearText}`.toLowerCase().includes(q)) {
        out.push({ kind: 'پروژه', title: pr.title, tab: 'projects', id: pr.id });
      }
    }
    for (const po of posts) {
      if (`${po.title} ${po.tags.join(' ')}`.toLowerCase().includes(q)) {
        out.push({ kind: 'مقاله', title: po.title, tab: 'blog', id: po.id });
      }
    }
    for (const c of categories) {
      if (c.name.toLowerCase().includes(q)) {
        out.push({ kind: 'دسته‌بندی', title: c.name, tab: 'blog' });
      }
    }
    for (const m of media) {
      if (`${m.filename} ${m.altText}`.toLowerCase().includes(q)) {
        out.push({ kind: 'رسانه', title: m.filename, tab: 'media' });
      }
    }
    return out.slice(0, 10);
  }, [globalQuery, pages, projects, posts, categories, media]);

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F6F2] text-[#252525]">
        <div className="text-center">
          <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#A58B68] border-t-transparent" />
          <p className="text-xs text-[#77736D]">در حال بررسی نشست مدیریت...</p>
        </div>
      </div>
    );
  }

  // Editorial Architectural Login Gate
  if (isCloudConnected && !userEmail && !bypassLocal) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F6F2] px-4 py-12 text-[#252525]">
        <div className="w-full max-w-md rounded-2xl border border-[#DDD7CE] bg-white p-8 shadow-xl">
          <div className="mb-7 flex flex-col items-center text-center">
            <BrandLogo size="lg" light={false} />
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#C9BBA7] bg-[#F7F6F2] px-3 py-1 text-[11px] font-bold text-[#A58B68]">
              <Lock className="h-3 w-3" /> پنل مدیریت محتوای استودیو (CMS)
            </div>
            <p className="mt-2 text-xs text-[#77736D]">
              برای مدیریت صفحات، پروژه‌ها، وبلاگ و رسانه وارد حساب مدیر شوید.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="cms-login-email" className="mb-1.5 block text-xs font-bold text-[#252525]">
                نام کاربری یا ایمیل مدیر
              </label>
              <input
                id="cms-login-email"
                type="text"
                dir="ltr"
                required
                autoComplete="username"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="admin یا admin@mahdisjalilian.com"
                className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-4 py-3 text-left text-sm text-[#252525] outline-none focus:border-[#A58B68]"
              />
            </div>
            <div>
              <label htmlFor="cms-login-pass" className="mb-1.5 block text-xs font-bold text-[#252525]">
                رمز عبور
              </label>
              <input
                id="cms-login-pass"
                type="password"
                dir="ltr"
                required
                autoComplete="current-password"
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-4 py-3 text-left text-sm text-[#252525] outline-none focus:border-[#A58B68]"
              />
            </div>
            <button
              type="submit"
              disabled={authBusy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#252525] py-3.5 text-sm font-bold text-[#F7F6F2] transition hover:bg-[#A58B68] disabled:opacity-50"
            >
              <LogIn className="h-4 w-4" />
              <span>{authBusy ? 'در حال ورود...' : 'ورود امن به CMS'}</span>
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between border-t border-[#EEECE6] pt-4 text-[11px]">
            <button
              type="button"
              onClick={exitToWebsite}
              className="inline-flex items-center gap-1 text-[#77736D] hover:text-[#252525]"
            >
              <ArrowRight className="h-3.5 w-3.5" /> بازگشت به سایت
            </button>
            <button
              type="button"
              onClick={() => setBypassLocal(true)}
              className="text-[#77736D] underline-offset-4 hover:text-[#A58B68] hover:underline"
            >
              ادامه در حالت محلی
            </button>
          </div>

          {toast && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{toast.msg}</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  const activeItemLabel =
    TAB_GROUPS.flatMap((g) => g.items).find((i) => i.id === tab)?.label || 'داشبورد';

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-[#252525] text-[#F7F6F2]">
      <div className="border-b border-white/10 px-5 py-5">
        <BrandLogo size="sm" light />
        <div className="mt-3 flex items-center justify-between text-[10px]">
          <span className="font-mono text-[#C5A16B]">STUDIO CMS</span>
          <span className="inline-flex items-center gap-1 text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {userEmail ? (isCloudSeeded ? 'متصل به Supabase' : 'آماده همگام‌سازی') : 'حالت محلی'}
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {TAB_GROUPS.map((grp) => (
          <div key={grp.group}>
            <div className="mb-1.5 px-3 text-[10px] font-bold tracking-wider text-white/40">
              {grp.group}
            </div>
            <div className="space-y-1">
              {grp.items.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#A58B68] text-white'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="space-y-2 border-t border-white/10 p-4">
        {userEmail && (
          <div className="flex items-center justify-between rounded-xl bg-black/25 px-3 py-2 text-[10px]">
            <div className="min-w-0">
              <div dir="ltr" className="truncate font-mono text-[#C5A16B]">{userEmail}</div>
              <div className="text-white/50">{userRole}</div>
              {getAdminSessionRemainingLabel() && (
                <div className="mt-0.5 text-[9px] text-white/45">
                  اعتبار نشست: {getAdminSessionRemainingLabel()}
                </div>
              )}
            </div>
            <button type="button" onClick={handleLogout} title="خروج" className="mr-2 text-white/60 hover:text-red-400">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
        <button
          type="button"
          onClick={exitToWebsite}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-semibold text-white transition hover:border-[#C5A16B] hover:text-[#C5A16B]"
        >
          <ExternalLink className="h-3.5 w-3.5" /> مشاهده سایت اصلی
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F7F6F2] text-[#252525]">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 lg:block">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenu && (
        <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileMenu(false)} />
          <div className="relative z-10 h-full w-[270px] shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileMenu(false)}
              className="absolute left-3 top-4 z-20 rounded-full bg-white/10 p-1.5 text-white"
              aria-label="بستن منو"
            >
              <X className="h-4 w-4" />
            </button>
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Workspace Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar with Breadcrumbs & Global Search */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#DDD7CE] bg-white/95 px-4 py-3 backdrop-blur-md sm:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenu(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DDD7CE] text-[#252525] lg:hidden"
              aria-label="باز کردن منو"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <div className="text-[10px] font-medium text-[#77736D]">پنل مدیریت / {activeItemLabel}</div>
              <h1 className="text-sm font-black text-[#252525] sm:text-base">{activeItemLabel}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Global Search */}
            <div className="relative hidden md:block">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77736D]" />
              <input
                type="text"
                value={globalQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder="جستجوی سراسری در کل CMS..."
                className="w-64 rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] py-2 pr-9 pl-3 text-xs text-[#252525] outline-none focus:border-[#A58B68]"
              />
              {searchFocused && globalResults.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-2 rounded-xl border border-[#DDD7CE] bg-white p-1.5 shadow-xl">
                  {globalResults.map((r, i) => (
                    <button
                      key={`${r.kind}-${r.title}-${i}`}
                      type="button"
                      onMouseDown={() => navigate(r.tab, r.id)}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-right text-xs hover:bg-[#F7F6F2]"
                    >
                      <span className="truncate font-semibold text-[#252525]">{r.title}</span>
                      <span className="shrink-0 rounded bg-[#EEECE6] px-1.5 py-0.5 text-[10px] text-[#77736D]">
                        {r.kind}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {isCloudConnected && (
              <button
                type="button"
                onClick={async () => {
                  await refreshAll();
                  showToast('اطلاعات از Supabase به‌روزرسانی شد.');
                }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] text-[#252525] hover:border-[#A58B68]"
                title="بازخوانی از دیتابیس"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-7">
          <div className="mx-auto max-w-6xl">
            {tab === 'dashboard' && (
              <AdminDashboard onNavigate={navigate} onSeed={handleSeed} seeding={seeding} />
            )}
            {tab === 'analytics' && <AnalyticsPlatform onToast={showToast} />}
            {tab === 'pages' && <AdminPagesEditor onToast={showToast} initialPageId={editId} />}
            {tab === 'projects' && <AdminProjectsEditor onToast={showToast} initialEditId={editId} />}
            {tab === 'blog' && <AdminBlogEditor onToast={showToast} initialEditId={editId} />}
            {tab === 'media' && <AdminMediaLibrary onToast={showToast} />}
            {tab === 'palettes' && <AdminPalettesManager onToast={showToast} />}
            {tab === 'settings' && <AdminSettingsSeo mode="settings" onToast={showToast} />}
            {tab === 'seo' && <AdminSettingsSeo mode="seo" onToast={showToast} />}
            {tab === 'revisions' && <AdminRevisionsUsers mode="revisions" onToast={showToast} />}
            {tab === 'users' && <AdminRevisionsUsers mode="users" onToast={showToast} />}
          </div>
        </main>
      </div>

      {/* Toast Feedback */}
      {toast && (
        <div
          className={`fixed bottom-5 left-5 z-[120] flex max-w-md items-center gap-2 rounded-xl border px-4 py-3 text-xs font-bold shadow-xl ${
            toast.type === 'err'
              ? 'border-red-300 bg-red-50 text-red-700'
              : 'border-[#C9BBA7] bg-[#252525] text-[#F7F6F2]'
          }`}
        >
          {toast.type === 'err' ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C5A16B]" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}
    </div>
  );
};
