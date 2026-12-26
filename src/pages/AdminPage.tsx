import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  ImagePlus,
  Inbox,
  Type,
  CloudUpload,
  Plus,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  Search,
  CheckCircle2,
  AlertCircle,
  Download,
  Upload,
  RotateCcw,
  ExternalLink,
  LogIn,
  LogOut,
  Menu,
  X,
  Phone,
  MessageCircle,
  Sparkles,
  HardDrive,
  FileCode2,
  Edit3,
  ArrowRight,
  Calendar,
  Maximize2,
  Lock,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { supabase } from '../lib/supabase';
import { BrandLogo } from '../components/BrandLogo';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { resolveSafeImage as resolveImg } from '../utils/resolveImage';
import {
  convertFileToWebp,
  saveWebpToLocalGitFolder,
  triggerWebpDownload,
  formatBytes,
  type WebpConvertResult,
} from '../utils/imageToWebp';
import { type ProjectItem } from '../types/studio';

type Section = 'dashboard' | 'projects' | 'webp' | 'leads' | 'content' | 'sync';

interface InquiryRow {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  project_type: string;
  area_sqm: number | null;
  city: string | null;
  service_type: string | null;
  design_style: string | null;
  budget: string | null;
  description: string | null;
  attachment_names: string[] | null;
  created_at: string;
}

const KNOWN_FOLDERS = [
  '01-project-living-luxury',
  '02-project-modern-living',
  '03-project-luxury-kitchen',
  '04-project-master-suite',
  '05-project-executive-office',
  '06-project-luxury-villa',
  '07-project-specialty-cafe',
  '08-project-commercial-gallery',
];

function inferFolder(project: ProjectItem, index: number): string {
  const m = project.coverImage.match(/my-projects\/([^/]+)\//);
  if (m) return m[1];
  return KNOWN_FOLDERS[index] ?? project.slug.replace(/[^a-zA-Z0-9_-]/g, '-');
}

const WebpUploadButton: React.FC<{
  folder: string;
  filename?: string;
  label: string;
  onUploaded: (url: string, meta?: string) => void;
  onToast: (msg: string, type?: 'ok' | 'err') => void;
}> = ({ folder, filename = 'cover.webp', label, onUploaded, onToast }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const handleFile = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      const result = await convertFileToWebp(file, { quality: 0.82, maxWidth: 1600 });
      const saved = await saveWebpToLocalGitFolder(folder, filename, result.dataUrl);
      if (saved.ok && saved.url) {
        onUploaded(
          saved.url,
          `${formatBytes(result.originalBytes)} ← ${formatBytes(result.webpBytes)} (-${result.savedPercent}%)`
        );
        onToast(
          `تبدیل به WebP و در پوشه گیت ذخیره شد: ${saved.url} (${result.savedPercent}% سبک‌تر!)`
        );
      } else {
        // If running on production GitHub Pages, upload to Supabase Storage or use inline WebP
        if (supabase) {
          const storagePath = `${folder}/${Date.now()}-${filename}`;
          const { error } = await supabase.storage
            .from('studio-media')
            .upload(storagePath, result.blob, { contentType: 'image/webp', upsert: true });
          if (!error) {
            const { data } = supabase.storage.from('studio-media').getPublicUrl(storagePath);
            onUploaded(data.publicUrl, `${formatBytes(result.webpBytes)} WebP`);
            onToast('در Supabase Storage با فرمت سبک WebP آپلود شد!');
            return;
          }
        }
        onUploaded(result.dataUrl, `${formatBytes(result.webpBytes)} WebP`);
        triggerWebpDownload(result.blob, filename);
        onToast(
          `تبدیل به WebP انجام شد (-${result.savedPercent}%) و دانلود گردید؛ فایل را داخل public/my-projects/${folder}/ بگذارید.`
        );
      }
    } catch {
      onToast('خطا در تبدیل تصویر به WebP.', 'err');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <>
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-1.5 rounded-lg border border-gold/50 bg-gold/10 px-3 py-1.5 text-[11px] font-bold text-gold transition hover:bg-gold hover:text-charcoal disabled:opacity-50"
      >
        <ImagePlus className="h-3.5 w-3.5" />
        <span>{busy ? 'در حال تبدیل WebP...' : label}</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
    </>
  );
};

export const AdminPage: React.FC = () => {
  const {
    content,
    updateContent,
    resetContent,
    exportJson,
    importJson,
    syncToCloud,
    isCloudConnected,
    lastSavedAt,
  } = useSiteContent();

  const [section, setSection] = useState<Section>('dashboard');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => void;
  } | null>(null);

  // Auth Gate
  const [authUserEmail, setAuthUserEmail] = useState<string | null>(null);
  const [bypassLocal, setBypassLocal] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [passInput, setPassInput] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Projects Manager
  const [projectSearch, setProjectSearch] = useState('');
  const [projectYearFilter, setProjectYearFilter] = useState('');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [lastWebpMeta, setLastWebpMeta] = useState<string | null>(null);

  // Batch WebP Tool
  const [webpQuality, setWebpQuality] = useState(82);
  const [webpMaxWidth, setWebpMaxWidth] = useState(1600);
  const [webpTargetFolder, setWebpTargetFolder] = useState(KNOWN_FOLDERS[0]);
  const [webpQueue, setWebpQueue] = useState<
    (WebpConvertResult & { savedUrl?: string; saving?: boolean })[]
  >([]);
  const batchInputRef = useRef<HTMLInputElement>(null);

  // Leads Manager
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [leadSearch, setLeadSearch] = useState('');

  // Content Sub-tab
  const [contentTab, setContentTab] = useState<'brand' | 'home' | 'about' | 'theme'>('brand');
  const importRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    if (!supabase) {
      setAuthChecked(true);
      return;
    }
    supabase.auth.getUser().then(({ data }) => {
      setAuthUserEmail(data.user?.email ?? null);
      setAuthChecked(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_ev, session) => {
      setAuthUserEmail(session?.user?.email ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const loadInquiries = async () => {
    if (!supabase) return;
    setLoadingLeads(true);
    const { data, error } = await supabase
      .from('project_inquiries')
      .select('*')
      .order('created_at', { ascending: false });
    setLoadingLeads(false);
    if (error) {
      showToast(`خطا در دریافت پیام‌ها: ${error.message}`, 'err');
      return;
    }
    setInquiries((data ?? []) as InquiryRow[]);
  };

  useEffect(() => {
    if (authUserEmail) {
      loadInquiries();
    }
  }, [authUserEmail]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: emailInput.trim(),
      password: passInput,
    });
    setAuthBusy(false);
    if (error) {
      showToast(`ورود ناموفق: ${error.message}`, 'err');
      return;
    }
    setPassInput('');
    showToast('خوش آمدید! اتصال ادمین Supabase برقرار شد.');
  };

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut();
    setAuthUserEmail(null);
    setInquiries([]);
    showToast('از حساب کاربری خارج شدید.');
  };

  const exitToWebsite = () => {
    if (/\/admin\/?$/i.test(window.location.pathname)) {
      window.location.href = window.location.pathname.replace(/\/admin\/?$/i, '/') || '/';
    } else {
      window.location.hash = '#/';
    }
  };

  // === Project CRUD Actions ===
  const addNewProject = () => {
    const nextNum = String(content.projects.length + 1).padStart(2, '0');
    const folder = `${nextNum}-project-new-${Date.now().toString().slice(-4)}`;
    const template = content.projects[0];
    const newProj: ProjectItem = {
      ...template,
      id: `proj-${Date.now()}`,
      slug: `project-${Date.now()}`,
      title: `پروژه جدید ${nextNum}`,
      subtitle: 'توضیح کوتاه درباره سبک و کانسپت پروژه',
      location: '',
      areaSqm: 160,
      year: 1405,
      durationWeeks: 6,
      shortDescription: 'خلاصه معرفی این پروژه را اینجا وارد کنید...',
      coverImage: `./my-projects/01-project-living-luxury/cover.webp`,
      renderImages: [
        {
          id: `r-${Date.now()}`,
          title: 'نمای اصلی',
          kind: 'رندر روز',
          image: `./my-projects/01-project-living-luxury/cover.webp`,
          camera: '35mm Architectural',
        },
      ],
      featured: true,
    };
    updateContent((prev) => ({ ...prev, projects: [newProj, ...prev.projects] }));
    setEditingIndex(0);
    setSection('projects');
    showToast(`پروژه جدید ایجاد شد. پوشه پیشنهادی: public/my-projects/${folder}`);
  };

  const duplicateProject = (idx: number) => {
    const copy = content.projects[idx];
    if (!copy) return;
    const dup: ProjectItem = {
      ...copy,
      id: `proj-${Date.now()}`,
      slug: `${copy.slug}-copy-${Date.now().toString().slice(-3)}`,
      title: `${copy.title} (کپی)`,
    };
    updateContent((prev) => {
      const list = [...prev.projects];
      list.splice(idx + 1, 0, dup);
      return { ...prev, projects: list };
    });
    showToast('پروژه با موفقیت کپی شد.');
  };

  const moveProject = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= content.projects.length) return;
    updateContent((prev) => {
      const list = [...prev.projects];
      const [item] = list.splice(idx, 1);
      list.splice(target, 0, item);
      return { ...prev, projects: list };
    });
  };

  const deleteProject = (idx: number) => {
    if (content.projects.length <= 1) {
      showToast('حداقل یک پروژه باید در سایت باقی بماند.', 'err');
      return;
    }
    const name = content.projects[idx]?.title;
    setConfirmState({
      title: 'حذف پروژه',
      description: `آیا از حذف پروژه «${name}» مطمئن هستید؟ این عمل در حالت محلی قابل بازگشت نیست تا زمانی که از نسخه پشتیبان استفاده کنید.`,
      confirmLabel: 'بله، حذف شود',
      onConfirm: () => {
        updateContent((prev) => ({
          ...prev,
          projects: prev.projects.filter((_, i) => i !== idx),
        }));
        if (editingIndex === idx) setEditingIndex(null);
        setConfirmState(null);
        showToast(`پروژه «${name}» حذف شد.`);
      },
    });
  };

  const updateProjectField = <K extends keyof ProjectItem>(
    idx: number,
    key: K,
    value: ProjectItem[K]
  ) => {
    updateContent((prev) => {
      const list = [...prev.projects];
      list[idx] = { ...list[idx], [key]: value };
      return { ...prev, projects: list };
    });
  };

  // === Batch WebP Converter ===
  const handleBatchFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const results: WebpConvertResult[] = [];
    for (const file of Array.from(files)) {
      try {
        const res = await convertFileToWebp(file, {
          quality: webpQuality / 100,
          maxWidth: webpMaxWidth,
        });
        results.push(res);
      } catch {
        showToast(`خطا در تبدیل ${file.name}`, 'err');
      }
    }
    setWebpQueue((prev) => [...results, ...prev]);
    if (results.length > 0) {
      showToast(`${results.length} تصویر با موفقیت به WebP سبک تبدیل شد.`);
    }
    if (batchInputRef.current) batchInputRef.current.value = '';
  };

  const saveBatchItemToGit = async (idx: number) => {
    const item = webpQueue[idx];
    if (!item) return;
    setWebpQueue((prev) => prev.map((it, i) => (i === idx ? { ...it, saving: true } : it)));
    const res = await saveWebpToLocalGitFolder(webpTargetFolder, item.filename, item.dataUrl);
    if (res.ok && res.url) {
      setWebpQueue((prev) =>
        prev.map((it, i) => (i === idx ? { ...it, saving: false, savedUrl: res.url } : it))
      );
      showToast(`در پوشه گیت ذخیره شد: public/my-projects/${webpTargetFolder}/${item.filename}`);
    } else {
      setWebpQueue((prev) => prev.map((it, i) => (i === idx ? { ...it, saving: false } : it)));
      showToast(res.error || 'خطا در ذخیره فایل', 'err');
    }
  };

  const uploadBatchItemToSupabase = async (idx: number) => {
    const item = webpQueue[idx];
    if (!item || !supabase) return;
    setWebpQueue((prev) => prev.map((it, i) => (i === idx ? { ...it, saving: true } : it)));
    const path = `${webpTargetFolder}/${Date.now()}-${item.filename}`;
    const { error } = await supabase.storage
      .from('studio-media')
      .upload(path, item.blob, { contentType: 'image/webp', upsert: true });
    if (error) {
      setWebpQueue((prev) => prev.map((it, i) => (i === idx ? { ...it, saving: false } : it)));
      showToast(`خطا در آپلود: ${error.message}`, 'err');
      return;
    }
    const { data } = supabase.storage.from('studio-media').getPublicUrl(path);
    setWebpQueue((prev) =>
      prev.map((it, i) => (i === idx ? { ...it, saving: false, savedUrl: data.publicUrl } : it))
    );
    showToast('در Supabase Storage با موفقیت آپلود شد.');
  };

  const deleteLead = (id: string) => {
    if (!supabase) return;
    setConfirmState({
      title: 'حذف پیام مشتری',
      description: 'آیا از حذف دائمی این درخواست از پایگاه داده Supabase مطمئن هستید؟',
      confirmLabel: 'حذف دائمی',
      onConfirm: async () => {
        setConfirmState(null);
        const { error } = await supabase!.from('project_inquiries').delete().eq('id', id);
        if (error) {
          showToast(`خطا در حذف: ${error.message}`, 'err');
          return;
        }
        setInquiries((prev) => prev.filter((x) => x.id !== id));
        showToast('پیام حذف شد.');
      },
    });
  };

  // Filtered Projects
  const filteredProjects = useMemo(() => {
    return content.projects
      .map((p, realIdx) => ({ p, realIdx }))
      .filter(({ p }) => {
        if (
          projectYearFilter.trim() &&
          !String(p.year).toLowerCase().includes(projectYearFilter.trim().toLowerCase())
        ) {
          return false;
        }
        if (
          projectSearch.trim() &&
          !`${p.title} ${p.category} ${p.style} ${p.year} ${p.areaSqm}`
            .toLowerCase()
            .includes(projectSearch.trim().toLowerCase())
        ) {
          return false;
        }
        return true;
      });
  }, [content.projects, projectSearch, projectYearFilter]);

  const filteredLeads = useMemo(() => {
    if (!leadSearch.trim()) return inquiries;
    const q = leadSearch.trim().toLowerCase();
    return inquiries.filter((inq) =>
      `${inq.full_name} ${inq.phone} ${inq.project_type} ${inq.description ?? ''}`
        .toLowerCase()
        .includes(q)
    );
  }, [inquiries, leadSearch]);

  const totalRenders = useMemo(
    () => content.projects.reduce((acc, p) => acc + (p.renderImages?.length ?? 0) + 1, 0),
    [content.projects]
  );

  // Loading auth state
  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0E1013] text-ivory">
        <div className="text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-transparent" />
          <p className="text-xs text-concrete">در حال بررسی نشست ادمین...</p>
        </div>
      </div>
    );
  }

  // === SLEEK LUXURY LOGIN SCREEN ===
  if (isCloudConnected && !authUserEmail && !bypassLocal) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0D0F12] px-4 py-12 text-ivory">
        <div className="arch-grid-dark pointer-events-none fixed inset-0 opacity-50" />
        <div className="relative z-10 w-full max-w-md rounded-2xl border border-charcoal-border bg-[#15181D]/95 p-8 shadow-2xl backdrop-blur-xl">
          <div className="mb-7 flex flex-col items-center text-center">
            <BrandLogo size="lg" />
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-[11px] font-semibold text-gold">
              <Lock className="h-3 w-3" />
              ورود به داشبورد مدیریت
            </div>
            <p className="mt-2 text-xs text-concrete">
              برای مدیریت پروژه‌ها، تبدیل WebP و دیدن پیام‌های مشتریان وارد شوید.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ivory/90">ایمیل ادمین</label>
              <input
                type="email"
                dir="ltr"
                required
                autoComplete="username"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="admin@mahdisjalilian.com"
                className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-4 py-3 text-left text-sm text-ivory outline-none transition focus:border-gold"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ivory/90">رمز عبور</label>
              <input
                type="password"
                dir="ltr"
                required
                autoComplete="current-password"
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-4 py-3 text-left text-sm text-ivory outline-none transition focus:border-gold"
              />
            </div>
            <button type="submit" disabled={authBusy} className="btn-gold w-full py-3.5 text-sm">
              <LogIn className="h-4 w-4" />
              <span>{authBusy ? 'در حال ورود...' : 'ورود امن به پنل مدیریت'}</span>
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between border-t border-charcoal-border/70 pt-4 text-[11px]">
            <button
              type="button"
              onClick={exitToWebsite}
              className="inline-flex items-center gap-1 text-concrete transition hover:text-gold"
            >
              <ArrowRight className="h-3.5 w-3.5" /> بازگشت به سایت
            </button>
            <button
              type="button"
              onClick={() => setBypassLocal(true)}
              className="text-concrete/80 underline-offset-4 transition hover:text-ivory hover:underline"
            >
              ادامه در حالت محلی
            </button>
          </div>

          {toast && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{toast.msg}</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  const NAV_ITEMS: {
    id: Section;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'dashboard', label: 'داشبورد', icon: LayoutDashboard },
    { id: 'projects', label: 'مدیریت پروژه‌ها', icon: FolderKanban, badge: content.projects.length },
    { id: 'webp', label: 'بهینه‌ساز WebP', icon: ImagePlus },
    { id: 'leads', label: 'پیام‌های مشتریان', icon: Inbox, badge: inquiries.length || undefined },
    { id: 'content', label: 'محتوای سایت و برند', icon: Type },
    { id: 'sync', label: 'انتشار و گیت', icon: CloudUpload },
  ];

  const editingProject = editingIndex !== null ? content.projects[editingIndex] : null;

  return (
    <div className="flex min-h-screen bg-[#0D0F13] text-ivory">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 left-5 z-[100] flex max-w-md items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold shadow-2xl backdrop-blur-md ${
            toast.type === 'err'
              ? 'border-red-500/60 bg-[#231416]/95 text-red-200'
              : 'border-gold/60 bg-[#17191E]/95 text-gold'
          }`}
        >
          {toast.type === 'err' ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* === DESKTOP SIDEBAR === */}
      <aside className="sticky top-0 hidden h-screen w-[270px] shrink-0 flex-col border-l border-charcoal-border bg-[#13161B] lg:flex">
        <div className="border-b border-charcoal-border px-5 py-5">
          <BrandLogo size="sm" />
          <div className="mt-3 flex items-center justify-between text-[10px]">
            <span className="font-mono text-gold">STUDIO CMS v3</span>
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {authUserEmail ? 'Supabase Online' : 'حالت محلی'}
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setSection(item.id);
                  if (item.id !== 'projects') setEditingIndex(null);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition ${
                  active
                    ? 'bg-gold text-charcoal shadow-goldGlow'
                    : 'text-ivory/80 hover:bg-white/5 hover:text-ivory'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                      active ? 'bg-charcoal/20 text-charcoal' : 'bg-white/10 text-gold'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-charcoal-border p-4">
          {authUserEmail && (
            <div className="flex items-center justify-between rounded-lg bg-[#0D0F13] px-3 py-2 text-[10px]">
              <span dir="ltr" className="truncate text-gold">
                {authUserEmail}
              </span>
              <button
                onClick={handleLogout}
                className="mr-2 text-concrete hover:text-red-400"
                title="خروج"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          <button
            onClick={exitToWebsite}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-charcoal-border bg-[#1A1D24] py-2.5 text-xs font-semibold text-ivory transition hover:border-gold hover:text-gold"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            مشاهده سایت اصلی
          </button>
        </div>
      </aside>

      {/* === MOBILE DRAWER === */}
      {mobileMenu && (
        <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileMenu(false)} />
          <aside className="relative z-10 flex h-full w-[280px] flex-col border-r border-charcoal-border bg-[#13161B] p-4 shadow-2xl">
            <div className="mb-5 flex items-center justify-between border-b border-charcoal-border pb-4">
              <BrandLogo size="sm" />
              <button
                onClick={() => setMobileMenu(false)}
                className="rounded-full border border-charcoal-border p-1.5 text-ivory"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSection(item.id);
                      setMobileMenu(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      section === item.id ? 'bg-gold text-charcoal' : 'text-ivory/85'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </div>
            <button onClick={exitToWebsite} className="btn-outline-gold w-full text-xs">
              بازگشت به سایت
            </button>
          </aside>
        </div>
      )}

      {/* === MAIN CONTENT WORKSPACE === */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Action Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-charcoal-border bg-[#13161B]/95 px-4 py-3 backdrop-blur-md sm:px-7">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-charcoal-border text-ivory lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-sm font-extrabold text-ivory sm:text-base">
                {NAV_ITEMS.find((n) => n.id === section)?.label}
              </h1>
              <p className="hidden text-[11px] text-concrete sm:block">
                {lastSavedAt ? `ذخیره خودکار محلی: ${lastSavedAt}` : 'آماده مدیریت استودیو'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={async () => {
                const res = await syncToCloud();
                showToast(res.message, res.ok ? 'ok' : 'err');
              }}
              className="btn-gold px-4 py-2 text-xs"
            >
              <CloudUpload className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">انتشار در Supabase</span>
              <span className="sm:hidden">انتشار</span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-7">
          <div className="mx-auto max-w-6xl space-y-6">
            {/* =====================================================
                1. DASHBOARD OVERVIEW
            ===================================================== */}
            {section === 'dashboard' && (
              <>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    { label: 'کل پروژه‌ها', value: content.projects.length, sub: 'سال ۱۴۰۰ تا ۱۴۰۵', icon: FolderKanban },
                    { label: 'تصاویر و رندرها', value: totalRenders, sub: 'فرمت سبک WebP', icon: ImagePlus },
                    { label: 'پیام‌های مشتریان', value: inquiries.length, sub: 'ثبت‌شده در Supabase', icon: Inbox },
                    { label: 'کاهش حجم WebP', value: '۸۶٪', sub: '۱۳.۶MB ← ۱.۸MB', icon: HardDrive },
                  ].map((stat) => {
                    const Icon = stat.icon;
                    return (
                      <div
                        key={stat.label}
                        className="rounded-2xl border border-charcoal-border bg-[#15181E] p-5 transition hover:border-gold/45"
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <span className="text-xs font-medium text-concrete">{stat.label}</span>
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold/12 text-gold">
                            <Icon className="h-4 w-4" />
                          </div>
                        </div>
                        <div className="text-2xl font-black text-ivory tabular-nums">{stat.value}</div>
                        <div className="mt-1 text-[11px] text-gold/85">{stat.sub}</div>
                      </div>
                    );
                  })}
                </div>

                {/* Quick Actions */}
                <div className="grid gap-4 md:grid-cols-3">
                  <button
                    onClick={addNewProject}
                    className="flex items-center gap-4 rounded-2xl border border-gold/40 bg-gradient-to-l from-gold/15 to-[#15181E] p-5 text-right transition hover:border-gold"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gold text-charcoal">
                      <Plus className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-ivory">افزودن پروژه جدید</div>
                      <div className="text-xs text-concrete">با آپلود خودکار کاور WebP</div>
                    </div>
                  </button>

                  <button
                    onClick={() => setSection('webp')}
                    className="flex items-center gap-4 rounded-2xl border border-charcoal-border bg-[#15181E] p-5 text-right transition hover:border-gold/50"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/5 text-gold">
                      <Sparkles className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-ivory">تبدیل دسته‌ای به WebP</div>
                      <div className="text-xs text-concrete">ذخیره مستقیم داخل پوشه گیت</div>
                    </div>
                  </button>

                  <button
                    onClick={() => setSection('leads')}
                    className="flex items-center gap-4 rounded-2xl border border-charcoal-border bg-[#15181E] p-5 text-right transition hover:border-gold/50"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/5 text-gold">
                      <Inbox className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-ivory">بررسی پیام‌های مشتریان</div>
                      <div className="text-xs text-concrete">{inquiries.length} درخواست ثبت‌شده</div>
                    </div>
                  </button>
                </div>

                {/* Recent Projects Preview */}
                <div className="rounded-2xl border border-charcoal-border bg-[#15181E] p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-extrabold text-ivory">آخرین پروژه‌های گالری</h2>
                    <button
                      onClick={() => setSection('projects')}
                      className="text-xs font-semibold text-gold hover:underline"
                    >
                      مدیریت همه پروژه‌ها ←
                    </button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {content.projects.slice(0, 4).map((p, idx) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setEditingIndex(idx);
                          setSection('projects');
                        }}
                        className="group overflow-hidden rounded-xl border border-charcoal-border bg-[#101216] text-right transition hover:border-gold/60"
                      >
                        <div className="aspect-[16/10] overflow-hidden">
                          <img
                            src={resolveImg(p.coverImage)}
                            alt={p.title}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        </div>
                        <div className="p-3">
                          <div className="truncate text-xs font-bold text-ivory">{p.title}</div>
                          <div className="mt-0.5 text-[10px] text-concrete">
                            سال {p.year} · {String(p.areaSqm).includes('متر') ? p.areaSqm : `${p.areaSqm} م²`}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* =====================================================
                2. FULL PROJECT MANAGER (GRID + RICH EDITOR)
            ===================================================== */}
            {section === 'projects' && !editingProject && (
              <div className="space-y-5">
                {/* Search / Filter / Add Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-charcoal-border bg-[#15181E] p-4">
                  <div className="flex flex-1 flex-wrap items-center gap-2.5">
                    <div className="relative min-w-[200px] flex-1 max-w-sm">
                      <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-concrete" />
                      <input
                        type="text"
                        value={projectSearch}
                        onChange={(e) => setProjectSearch(e.target.value)}
                        placeholder="جستجوی نام، دسته‌بندی یا سبک..."
                        className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] py-2 pr-9 pl-3 text-xs text-ivory outline-none focus:border-gold"
                      />
                    </div>
                    <input
                      type="text"
                      value={projectYearFilter}
                      onChange={(e) => setProjectYearFilter(e.target.value)}
                      placeholder="فیلتر سال (مثلاً 1404)..."
                      aria-label="فیلتر سال پروژه"
                      className="w-40 rounded-xl border border-charcoal-border bg-[#0E1013] px-3 py-2 text-xs text-ivory outline-none focus:border-gold"
                    />
                  </div>
                  <button onClick={addNewProject} className="btn-gold px-5 py-2.5 text-xs">
                    <Plus className="h-4 w-4" />
                    <span>افزودن پروژه جدید</span>
                  </button>
                </div>

                {/* Rich Visual Project Cards */}
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {filteredProjects.map(({ p, realIdx }) => (
                    <article
                      key={p.id}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-charcoal-border bg-[#15181E] transition hover:border-gold/55"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden bg-[#0E1013]">
                        <img
                          src={resolveImg(p.coverImage)}
                          alt={p.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <span className="absolute top-3 right-3 rounded-full bg-[#13161B]/90 px-2.5 py-1 text-[10px] font-bold text-gold backdrop-blur-sm">
                          {p.category}
                        </span>
                        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#13161B]/90 px-2.5 py-1 font-mono text-[10px] text-ivory">
                          <Calendar className="h-3 w-3 text-gold" /> {p.year}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col p-4">
                        <h3 className="text-sm font-extrabold text-ivory">{p.title}</h3>
                        <div className="mt-1 flex items-center gap-3 text-[11px] text-concrete">
                          <span>{p.style}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Maximize2 className="h-3 w-3" />{' '}
                            {String(p.areaSqm).includes('متر') ? p.areaSqm : `${p.areaSqm} م²`}
                          </span>
                          <span>·</span>
                          <span>{(p.renderImages?.length ?? 0) + 1} عکس</span>
                        </div>

                        <div className="mt-auto flex items-center justify-between gap-2 border-t border-charcoal-border pt-3.5 mt-4">
                          <button
                            onClick={() => {
                              setLastWebpMeta(null);
                              setEditingIndex(realIdx);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-gold/15 px-3 py-1.5 text-xs font-bold text-gold transition hover:bg-gold hover:text-charcoal"
                          >
                            <Edit3 className="h-3.5 w-3.5" /> ویرایش کامل
                          </button>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => moveProject(realIdx, -1)}
                              disabled={realIdx === 0}
                              className="rounded-lg border border-charcoal-border p-1.5 text-concrete hover:border-gold hover:text-gold disabled:opacity-30"
                              title="انتقال به قبل"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => moveProject(realIdx, 1)}
                              disabled={realIdx === content.projects.length - 1}
                              className="rounded-lg border border-charcoal-border p-1.5 text-concrete hover:border-gold hover:text-gold disabled:opacity-30"
                              title="انتقال به بعد"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => duplicateProject(realIdx)}
                              className="rounded-lg border border-charcoal-border p-1.5 text-concrete hover:border-gold hover:text-gold"
                              title="کپی پروژه"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => deleteProject(realIdx)}
                              className="rounded-lg border border-charcoal-border p-1.5 text-concrete hover:border-red-400 hover:text-red-400"
                              title="حذف پروژه"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* === PROJECT DETAIL EDITOR === */}
            {section === 'projects' && editingProject && editingIndex !== null && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    onClick={() => setEditingIndex(null)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-charcoal-border bg-[#15181E] px-4 py-2 text-xs font-semibold text-ivory hover:border-gold hover:text-gold"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                    بازگشت به لیست پروژه‌ها
                  </button>
                  <div className="font-mono text-[11px] text-gold">
                    public/my-projects/{inferFolder(editingProject, editingIndex)}/
                  </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-12">
                  {/* Cover & Gallery Column */}
                  <div className="space-y-5 lg:col-span-5">
                    <div className="rounded-2xl border border-charcoal-border bg-[#15181E] p-5">
                      <div className="mb-3 flex items-center justify-between">
                        <h3 className="text-sm font-extrabold text-ivory">تصویر کاور (WebP خودکار)</h3>
                        <WebpUploadButton
                          folder={inferFolder(editingProject, editingIndex)}
                          filename="cover.webp"
                          label="تغییر کاور"
                          onToast={showToast}
                          onUploaded={(url, meta) => {
                            updateProjectField(editingIndex, 'coverImage', url);
                            if (meta) setLastWebpMeta(meta);
                          }}
                        />
                      </div>
                      <div className="overflow-hidden rounded-xl border border-charcoal-border bg-[#0E1013]">
                        <img
                          src={resolveImg(editingProject.coverImage)}
                          alt={editingProject.title}
                          className="aspect-[16/10] w-full object-cover"
                        />
                      </div>
                      {lastWebpMeta && (
                        <div className="mt-2.5 rounded-lg bg-emerald-500/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-300">
                          ✓ بهینه‌سازی شد: {lastWebpMeta}
                        </div>
                      )}
                      <input
                        type="text"
                        dir="ltr"
                        value={editingProject.coverImage.startsWith('data:') ? 'تصویر WebP آماده آپلود' : editingProject.coverImage}
                        onChange={(e) => {
                          if (!e.target.value.startsWith('تصویر WebP')) {
                            updateProjectField(editingIndex, 'coverImage', e.target.value);
                          }
                        }}
                        className="mt-3 w-full rounded-lg border border-charcoal-border bg-[#0E1013] px-3 py-2 font-mono text-[10px] text-concrete outline-none focus:border-gold"
                      />
                    </div>

                    {/* Gallery Renders Manager */}
                    <div className="rounded-2xl border border-charcoal-border bg-[#15181E] p-5">
                      <div className="mb-3 flex items-center justify-between">
                        <h3 className="text-sm font-extrabold text-ivory">
                          گالری عکس‌های پروژه ({editingProject.renderImages.length})
                        </h3>
                        <WebpUploadButton
                          folder={inferFolder(editingProject, editingIndex)}
                          filename={`render-${editingProject.renderImages.length + 1}.webp`}
                          label="افزودن رندر"
                          onToast={showToast}
                          onUploaded={(url) => {
                            const nextItem = {
                              id: `r-${Date.now()}`,
                              title: `رندر شماره ${editingProject.renderImages.length + 1}`,
                              kind: 'زاویه دوم' as const,
                              image: url,
                              camera: '35mm WebP',
                            };
                            updateProjectField(editingIndex, 'renderImages', [
                              ...editingProject.renderImages,
                              nextItem,
                            ]);
                          }}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        {editingProject.renderImages.map((img, rIdx) => (
                          <div
                            key={img.id}
                            className="group relative overflow-hidden rounded-xl border border-charcoal-border bg-[#0E1013]"
                          >
                            <img
                              src={resolveImg(img.image)}
                              alt={img.title}
                              className="aspect-[4/3] w-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateProjectField(
                                  editingIndex,
                                  'renderImages',
                                  editingProject.renderImages.filter((_, i) => i !== rIdx)
                                )
                              }
                              className="absolute top-1.5 left-1.5 rounded-full bg-black/75 p-1 text-white opacity-0 transition hover:bg-red-500 group-hover:opacity-100"
                              title="حذف تصویر"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                            <div className="truncate px-2 py-1.5 text-[10px] text-concrete">
                              {img.title}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Metadata & Text Column */}
                  <div className="space-y-4 rounded-2xl border border-charcoal-border bg-[#15181E] p-5 lg:col-span-7">
                    <h3 className="text-sm font-extrabold text-gold">مشخصات و توضیحات پروژه</h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] text-concrete">عنوان پروژه</label>
                        <input
                          type="text"
                          value={editingProject.title}
                          onChange={(e) => updateProjectField(editingIndex, 'title', e.target.value)}
                          className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-sm font-semibold text-ivory outline-none focus:border-gold"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] text-concrete">زیرعنوان</label>
                        <input
                          type="text"
                          value={editingProject.subtitle}
                          onChange={(e) => updateProjectField(editingIndex, 'subtitle', e.target.value)}
                          className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs text-ivory outline-none focus:border-gold"
                        />
                      </div>

                      <div>
                        <label htmlFor="edit-cat" className="mb-1 block text-[11px] text-concrete">دسته‌بندی</label>
                        <input
                          id="edit-cat"
                          type="text"
                          list="admin-cat-list"
                          value={String(editingProject.category)}
                          onChange={(e) =>
                            updateProjectField(editingIndex, 'category', e.target.value)
                          }
                          className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs text-ivory outline-none focus:border-gold"
                        />
                        <datalist id="admin-cat-list">
                          {[
                            'طراحی داخلی مسکونی',
                            'طراحی آپارتمان مدرن',
                            'طراحی ویلای لوکس',
                            'طراحی آشپزخانه',
                            'طراحی اتاق خواب',
                            'طراحی فضاهای تجاری',
                            'طراحی رستوران و کافه',
                            'طراحی اداری',
                          ].map((c) => (
                            <option key={c} value={c} />
                          ))}
                        </datalist>
                      </div>

                      <div>
                        <label htmlFor="edit-style" className="mb-1 block text-[11px] text-concrete">سبک طراحی</label>
                        <input
                          id="edit-style"
                          type="text"
                          list="admin-style-list"
                          value={String(editingProject.style)}
                          onChange={(e) =>
                            updateProjectField(editingIndex, 'style', e.target.value)
                          }
                          className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs text-ivory outline-none focus:border-gold"
                        />
                        <datalist id="admin-style-list">
                          {[
                            'مدرن لوکس',
                            'مینیمال گرم',
                            'نئومدرن',
                            'جاپاندی',
                            'اسکاندیناوی',
                            'دارک مدرن',
                            'مدیترانه‌ای',
                            'صنعتی مدرن',
                          ].map((s) => (
                            <option key={s} value={s} />
                          ))}
                        </datalist>
                      </div>

                      <div>
                        <label htmlFor="edit-area" className="mb-1 block text-[11px] text-concrete">متراژ</label>
                        <input
                          id="edit-area"
                          type="text"
                          value={String(editingProject.areaSqm)}
                          onChange={(e) =>
                            updateProjectField(editingIndex, 'areaSqm', e.target.value)
                          }
                          placeholder="مثلاً 240 یا ۲۴۰ مترمربع"
                          className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs text-ivory outline-none focus:border-gold"
                        />
                      </div>

                      <div>
                        <label htmlFor="edit-year" className="mb-1 block text-[11px] text-concrete">سال طراحی</label>
                        <input
                          id="edit-year"
                          type="text"
                          value={String(editingProject.year)}
                          onChange={(e) =>
                            updateProjectField(editingIndex, 'year', e.target.value)
                          }
                          placeholder="مثلاً 1404 یا ۱۴۰۵"
                          className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs text-ivory outline-none focus:border-gold"
                        />
                      </div>

                      <div>
                        <label htmlFor="edit-domain" className="mb-1 block text-[11px] text-concrete">کاربری</label>
                        <input
                          id="edit-domain"
                          type="text"
                          list="admin-domain-list"
                          value={String(editingProject.domain)}
                          onChange={(e) =>
                            updateProjectField(editingIndex, 'domain', e.target.value)
                          }
                          className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs text-ivory outline-none focus:border-gold"
                        />
                        <datalist id="admin-domain-list">
                          {['مسکونی', 'ویلایی', 'تجاری', 'اداری'].map((d) => (
                            <option key={d} value={d} />
                          ))}
                        </datalist>
                      </div>

                      <div>
                        <label htmlFor="edit-room" className="mb-1 block text-[11px] text-concrete">نوع فضا</label>
                        <input
                          id="edit-room"
                          type="text"
                          list="admin-room-list"
                          value={String(editingProject.roomType)}
                          onChange={(e) =>
                            updateProjectField(editingIndex, 'roomType', e.target.value)
                          }
                          className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs text-ivory outline-none focus:border-gold"
                        />
                        <datalist id="admin-room-list">
                          {[
                            'نشیمن و پذیرایی',
                            'آشپزخانه و ناهارخوری',
                            'اتاق خواب مستر',
                            'کل فضای داخلی',
                            'فضای اداری و جلسه',
                            'رستوران و کافه',
                            'فروشگاه و گالری',
                          ].map((r) => (
                            <option key={r} value={r} />
                          ))}
                        </datalist>
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="edit-duration" className="mb-1 block text-[11px] text-concrete">مدت زمان طراحی / اجرا</label>
                        <input
                          id="edit-duration"
                          type="text"
                          value={String(editingProject.durationWeeks)}
                          onChange={(e) =>
                            updateProjectField(editingIndex, 'durationWeeks', e.target.value)
                          }
                          placeholder="مثلاً ۶ هفته یا ۲ ماه"
                          className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs text-ivory outline-none focus:border-gold"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="edit-short-desc" className="mb-1 block text-[11px] text-concrete">معرفی کوتاه (کارت گالری)</label>
                        <textarea
                          id="edit-short-desc"
                          rows={2}
                          value={editingProject.shortDescription}
                          onChange={(e) =>
                            updateProjectField(editingIndex, 'shortDescription', e.target.value)
                          }
                          className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs leading-6 text-ivory outline-none focus:border-gold"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="edit-concept" className="mb-1 block text-[11px] text-concrete">کانسپت طراحی</label>
                        <textarea
                          id="edit-concept"
                          rows={3}
                          value={editingProject.concept}
                          onChange={(e) => updateProjectField(editingIndex, 'concept', e.target.value)}
                          className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs leading-6 text-ivory outline-none focus:border-gold"
                        />
                      </div>

                      <div>
                        <label htmlFor="edit-spatial" className="mb-1 block text-[11px] text-concrete">سازماندهی فضایی</label>
                        <textarea
                          id="edit-spatial"
                          rows={3}
                          value={editingProject.spatialOrganization}
                          onChange={(e) =>
                            updateProjectField(editingIndex, 'spatialOrganization', e.target.value)
                          }
                          className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs leading-6 text-ivory outline-none focus:border-gold"
                        />
                      </div>

                      <div>
                        <label htmlFor="edit-material" className="mb-1 block text-[11px] text-concrete">انتخاب متریال</label>
                        <textarea
                          id="edit-material"
                          rows={3}
                          value={editingProject.materialSelection}
                          onChange={(e) =>
                            updateProjectField(editingIndex, 'materialSelection', e.target.value)
                          }
                          className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs leading-6 text-ivory outline-none focus:border-gold"
                        />
                      </div>

                      <div>
                        <label htmlFor="edit-lighting" className="mb-1 block text-[11px] text-concrete">استراتژی نورپردازی</label>
                        <textarea
                          id="edit-lighting"
                          rows={3}
                          value={editingProject.lightingStrategy}
                          onChange={(e) =>
                            updateProjectField(editingIndex, 'lightingStrategy', e.target.value)
                          }
                          className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs leading-6 text-ivory outline-none focus:border-gold"
                        />
                      </div>

                      <div>
                        <label htmlFor="edit-furniture" className="mb-1 block text-[11px] text-concrete">انتخاب مبلمان</label>
                        <textarea
                          id="edit-furniture"
                          rows={3}
                          value={editingProject.furnitureSelection}
                          onChange={(e) =>
                            updateProjectField(editingIndex, 'furnitureSelection', e.target.value)
                          }
                          className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs leading-6 text-ivory outline-none focus:border-gold"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="edit-color-psych" className="mb-1 block text-[11px] text-concrete">روانشناسی رنگ</label>
                        <textarea
                          id="edit-color-psych"
                          rows={2}
                          value={editingProject.colorPsychology}
                          onChange={(e) =>
                            updateProjectField(editingIndex, 'colorPsychology', e.target.value)
                          }
                          className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs leading-6 text-ivory outline-none focus:border-gold"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* =====================================================
                3. BATCH WebP CONVERTER & GIT FOLDER SAVER
            ===================================================== */}
            {section === 'webp' && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-charcoal-border bg-[#15181E] p-6">
                  <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <h2 className="text-base font-extrabold text-ivory">
                        تبدیل خودکار تصاویر به <span className="text-gold">WebP فوق‌سبک</span>
                      </h2>
                      <p className="mt-1 text-xs text-concrete">
                        عکس‌های سنگین JPG یا PNG را بکشید و رها کنید؛ به‌طور میانگین ۷۵٪ تا ۸۸٪
                        سبک‌تر می‌شوند و مستقیم در پوشه گیت <code dir="ltr" className="text-gold">public/my-projects/</code> ذخیره می‌شوند.
                      </p>
                    </div>
                  </div>

                  {/* Settings Row */}
                  <div className="mb-5 grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1.5 block text-[11px] font-semibold text-gold">
                        پوشه مقصد در مخزن گیت
                      </label>
                      <select
                        dir="ltr"
                        value={webpTargetFolder}
                        onChange={(e) => setWebpTargetFolder(e.target.value)}
                        className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3 py-2.5 font-mono text-xs text-ivory outline-none focus:border-gold"
                      >
                        {KNOWN_FOLDERS.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 flex justify-between text-[11px] font-semibold text-gold">
                        <span>کیفیت فشرده‌سازی</span>
                        <span className="font-mono">{webpQuality}%</span>
                      </label>
                      <input
                        type="range"
                        min="55"
                        max="95"
                        value={webpQuality}
                        onChange={(e) => setWebpQuality(Number(e.target.value))}
                        className="mt-2 h-2 w-full cursor-pointer accent-[#C5A16B]"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[11px] font-semibold text-gold">
                        حداکثر عرض تصویر (px)
                      </label>
                      <select
                        value={webpMaxWidth}
                        onChange={(e) => setWebpMaxWidth(Number(e.target.value))}
                        className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3 py-2.5 font-mono text-xs text-ivory outline-none focus:border-gold"
                      >
                        <option value={1200}>1200px (خیلی سبک)</option>
                        <option value={1600}>1600px (پیشنهادی)</option>
                        <option value={1920}>1920px (فول HD)</option>
                        <option value={2400}>2400px (فوق‌عالی)</option>
                      </select>
                    </div>
                  </div>

                  {/* Dropzone */}
                  <div
                    onClick={() => batchInputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleBatchFiles(e.dataTransfer.files);
                    }}
                    className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gold/45 bg-[#0E1013] px-6 py-10 text-center transition hover:border-gold hover:bg-gold/5"
                  >
                    <ImagePlus className="mb-3 h-9 w-9 text-gold" />
                    <p className="text-sm font-bold text-ivory">
                      برای تبدیل دسته‌ای کلیک کنید یا تصاویر را اینجا رها کنید
                    </p>
                    <p className="mt-1 text-xs text-concrete">
                      پشتیبانی از انتخاب همزمان چند فایل JPG / PNG / WebP
                    </p>
                    <input
                      ref={batchInputRef}
                      type="file"
                      multiple
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleBatchFiles(e.target.files)}
                    />
                  </div>
                </div>

                {/* Converted Results Queue */}
                {webpQueue.length > 0 && (
                  <div className="grid gap-4 md:grid-cols-2">
                    {webpQueue.map((item, idx) => (
                      <div
                        key={`${item.filename}-${idx}`}
                        className="flex flex-col gap-3 rounded-2xl border border-charcoal-border bg-[#15181E] p-4 sm:flex-row sm:items-center"
                      >
                        <img
                          src={item.dataUrl}
                          alt={item.filename}
                          className="h-24 w-32 shrink-0 rounded-xl border border-white/10 object-cover"
                        />
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div dir="ltr" className="truncate text-left font-mono text-xs font-bold text-ivory">
                            {item.filename}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-[11px]">
                            <span className="text-concrete line-through">
                              {formatBytes(item.originalBytes)}
                            </span>
                            <span className="font-bold text-emerald-400">
                              {formatBytes(item.webpBytes)} (-{item.savedPercent}%)
                            </span>
                            <span className="font-mono text-[10px] text-concrete">
                              {item.width}×{item.height}
                            </span>
                          </div>
                          {item.savedUrl && (
                            <div dir="ltr" className="truncate text-left font-mono text-[10px] text-gold">
                              ✓ {item.savedUrl}
                            </div>
                          )}
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            <button
                              disabled={item.saving}
                              onClick={() => saveBatchItemToGit(idx)}
                              className="rounded-lg bg-gold px-2.5 py-1 text-[10px] font-bold text-charcoal hover:bg-gold-light"
                            >
                              ذخیره در پوشه گیت
                            </button>
                            {supabase && (
                              <button
                                disabled={item.saving}
                                onClick={() => uploadBatchItemToSupabase(idx)}
                                className="rounded-lg border border-gold/45 px-2.5 py-1 text-[10px] font-semibold text-gold hover:bg-gold/15"
                              >
                                آپلود Supabase
                              </button>
                            )}
                            <button
                              onClick={() => triggerWebpDownload(item.blob, item.filename)}
                              className="rounded-lg border border-charcoal-border px-2.5 py-1 text-[10px] text-ivory hover:border-gold"
                            >
                              دانلود
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* =====================================================
                4. SUPABASE CLIENT LEADS / INQUIRIES
            ===================================================== */}
            {section === 'leads' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-charcoal-border bg-[#15181E] p-4">
                  <div className="relative min-w-[220px] flex-1 max-w-md">
                    <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-concrete" />
                    <input
                      type="text"
                      value={leadSearch}
                      onChange={(e) => setLeadSearch(e.target.value)}
                      placeholder="جستجوی نام، تلفن یا نوع پروژه..."
                      className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] py-2 pr-9 pl-3 text-xs text-ivory outline-none focus:border-gold"
                    />
                  </div>
                  <button
                    onClick={loadInquiries}
                    className="btn-outline-gold px-4 py-2 text-xs"
                  >
                    بروزرسانی لیست
                  </button>
                </div>

                {!authUserEmail ? (
                  <div className="rounded-2xl border border-charcoal-border bg-[#15181E] p-10 text-center">
                    <Lock className="mx-auto mb-3 h-8 w-8 text-gold" />
                    <p className="text-sm font-bold text-ivory">برای مشاهده پیام‌های مشتریان وارد حساب ادمین شوید.</p>
                    <button
                      onClick={() => setBypassLocal(false)}
                      className="btn-gold mt-4 text-xs"
                    >
                      ورود با Supabase Auth
                    </button>
                  </div>
                ) : loadingLeads ? (
                  <div className="rounded-2xl border border-charcoal-border bg-[#15181E] p-10 text-center text-xs text-concrete">
                    در حال دریافت درخواست‌ها...
                  </div>
                ) : filteredLeads.length === 0 ? (
                  <div className="rounded-2xl border border-charcoal-border bg-[#15181E] p-12 text-center">
                    <Inbox className="mx-auto mb-3 h-9 w-9 text-concrete/60" />
                    <p className="text-sm font-bold text-ivory">هنوز درخواستی ثبت نشده است.</p>
                    <p className="mt-1 text-xs text-concrete">
                      فرم ثبت سفارش از صفحه عمومی برداشته شده و سفارش‌های جدید مستقیماً به واتساپ هدایت می‌شوند؛ پیام‌های قبلی در صورت وجود اینجا نمایش داده می‌شوند.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {filteredLeads.map((inq) => (
                      <div
                        key={inq.id}
                        className="flex flex-col justify-between rounded-2xl border border-charcoal-border bg-[#15181E] p-5"
                      >
                        <div>
                          <div className="mb-3 flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-sm font-extrabold text-ivory">{inq.full_name}</h3>
                              <div dir="ltr" className="mt-0.5 text-left font-mono text-xs text-gold">
                                {inq.phone}
                              </div>
                            </div>
                            <button
                              onClick={() => deleteLead(inq.id)}
                              className="rounded-lg border border-charcoal-border p-1.5 text-concrete hover:border-red-400 hover:text-red-400"
                              title="حذف پیام"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="mb-3 flex flex-wrap gap-1.5 text-[10px]">
                            <span className="rounded-full bg-gold/15 px-2.5 py-1 text-gold">
                              {inq.project_type}
                            </span>
                            {inq.area_sqm && (
                              <span className="rounded-full bg-white/5 px-2.5 py-1 text-ivory/80">
                                {inq.area_sqm} م²
                              </span>
                            )}
                            {inq.design_style && (
                              <span className="rounded-full bg-white/5 px-2.5 py-1 text-ivory/80">
                                {inq.design_style}
                              </span>
                            )}
                          </div>
                          {inq.description && (
                            <p className="rounded-lg bg-[#0E1013] p-3 text-xs leading-6 text-ivory/85">
                              {inq.description}
                            </p>
                          )}
                        </div>
                        <div className="mt-4 flex items-center gap-2 border-t border-charcoal-border pt-3">
                          <a
                            href={`tel:${inq.phone}`}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-charcoal-border py-2 text-[11px] font-semibold text-ivory hover:border-gold hover:text-gold"
                          >
                            <Phone className="h-3.5 w-3.5" /> تماس
                          </a>
                          <a
                            href={`https://wa.me/${inq.phone.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gold/15 py-2 text-[11px] font-bold text-gold hover:bg-gold hover:text-charcoal"
                          >
                            <MessageCircle className="h-3.5 w-3.5" /> واتساپ
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* =====================================================
                5. SITE CONTENT & BRAND EDITOR
            ===================================================== */}
            {section === 'content' && (
              <div className="space-y-5">
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'brand' as const, label: 'اطلاعات برند و تماس' },
                    { id: 'home' as const, label: 'صفحه اصلی و هیرو' },
                    { id: 'about' as const, label: 'صفحه درباره و تماس' },
                    { id: 'theme' as const, label: 'رنگ‌بندی قالب' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setContentTab(t.id)}
                      className={`rounded-full border px-4 py-2 text-xs font-bold transition ${
                        contentTab === t.id
                          ? 'border-gold bg-gold text-charcoal'
                          : 'border-charcoal-border bg-[#15181E] text-ivory/80 hover:border-gold/50'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl border border-charcoal-border bg-[#15181E] p-6">
                  {contentTab === 'brand' && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {[
                        { label: 'بخش اول نام برند', key: 'nameFirst' as const },
                        { label: 'بخش دوم نام برند (طلایی)', key: 'nameSecond' as const },
                        { label: 'زیرعنوان لوگو', key: 'subtitle' as const },
                        { label: 'نام کامل طراح', key: 'designerFullName' as const },
                        { label: 'شماره تماس', key: 'phone' as const },
                        { label: 'ایمیل', key: 'email' as const },
                        { label: 'شماره واتساپ (بدون +)', key: 'whatsapp' as const },
                        { label: 'ساعات پاسخ‌گویی', key: 'workingHours' as const },
                      ].map((f) => (
                        <div key={f.key}>
                          <label className="mb-1 block text-[11px] text-concrete">{f.label}</label>
                          <input
                            type="text"
                            value={content.brand[f.key]}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                brand: { ...prev.brand, [f.key]: e.target.value },
                              }))
                            }
                            className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs text-ivory outline-none focus:border-gold"
                          />
                        </div>
                      ))}
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] text-concrete">متن معرفی فوتر</label>
                        <textarea
                          rows={3}
                          value={content.brand.footerBio}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              brand: { ...prev.brand, footerBio: e.target.value },
                            }))
                          }
                          className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs leading-6 text-ivory outline-none focus:border-gold"
                        />
                      </div>
                    </div>
                  )}

                  {contentTab === 'home' && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {[
                        { label: 'برچسب بالای هیرو', key: 'heroEyebrow' as const },
                        { label: 'تیتر هیرو خط اول', key: 'heroTitleLine1' as const },
                        { label: 'تیتر هیرو خط دوم (طلایی)', key: 'heroTitleLine2' as const },
                        { label: 'دکمه اصلی هیرو', key: 'heroPrimaryCta' as const },
                        { label: 'دکمه دوم هیرو', key: 'heroSecondaryCta' as const },
                        { label: 'تیتر بخش پروژه‌های منتخب', key: 'featuredTitle' as const },
                        { label: 'تیتر دعوت پایانی', key: 'finalCtaTitle' as const },
                        { label: 'دکمه دعوت پایانی', key: 'finalCtaButton' as const },
                      ].map((f) => (
                        <div key={f.key}>
                          <label className="mb-1 block text-[11px] text-concrete">{f.label}</label>
                          <input
                            type="text"
                            value={String(content.home[f.key])}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                home: { ...prev.home, [f.key]: e.target.value },
                              }))
                            }
                            className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs text-ivory outline-none focus:border-gold"
                          />
                        </div>
                      ))}
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] text-concrete">توضیح زیر تیتر هیرو</label>
                        <textarea
                          rows={2}
                          value={content.home.heroDescription}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              home: { ...prev.home, heroDescription: e.target.value },
                            }))
                          }
                          className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs leading-6 text-ivory outline-none focus:border-gold"
                        />
                      </div>
                    </div>
                  )}

                  {contentTab === 'about' && (
                    <div className="space-y-4">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[11px] text-concrete">تیتر اصلی</label>
                          <input
                            type="text"
                            value={content.about.titleLine1}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                about: { ...prev.about, titleLine1: e.target.value },
                              }))
                            }
                            className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs text-ivory outline-none focus:border-gold"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] text-concrete">بخش طلایی تیتر</label>
                          <input
                            type="text"
                            value={content.about.titleHighlight}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                about: { ...prev.about, titleHighlight: e.target.value },
                              }))
                            }
                            className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs text-ivory outline-none focus:border-gold"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-concrete">پاراگراف معرفی</label>
                        <textarea
                          rows={4}
                          value={content.about.introParagraph}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              about: { ...prev.about, introParagraph: e.target.value },
                            }))
                          }
                          className="w-full rounded-xl border border-charcoal-border bg-[#0E1013] px-3.5 py-2.5 text-xs leading-6 text-ivory outline-none focus:border-gold"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-charcoal-border bg-[#0E1013] p-4">
                        <img
                          src={resolveImg(content.about.studioImage)}
                          alt="تصویر استودیو"
                          className="h-20 w-32 rounded-lg object-cover"
                        />
                        <WebpUploadButton
                          folder="studio"
                          filename="studio-about.webp"
                          label="تغییر تصویر استودیو (WebP)"
                          onToast={showToast}
                          onUploaded={(url) =>
                            updateContent((prev) => ({
                              ...prev,
                              about: { ...prev.about, studioImage: url },
                            }))
                          }
                        />
                      </div>
                    </div>
                  )}

                  {contentTab === 'theme' && (
                    <div className="grid gap-4 sm:grid-cols-3">
                      {[
                        { label: 'رنگ تیره اصلی (Charcoal)', key: 'charcoal' as const },
                        { label: 'رنگ روشن اصلی (Ivory)', key: 'ivory' as const },
                        { label: 'رنگ طلایی برند (Gold)', key: 'gold' as const },
                      ].map((c) => (
                        <div
                          key={c.key}
                          className="flex items-center justify-between rounded-xl border border-charcoal-border bg-[#0E1013] p-4"
                        >
                          <div>
                            <div className="text-xs font-bold text-ivory">{c.label}</div>
                            <div dir="ltr" className="mt-0.5 font-mono text-xs text-gold">
                              {content.theme[c.key]}
                            </div>
                          </div>
                          <input
                            type="color"
                            value={content.theme[c.key]}
                            onChange={(e) =>
                              updateContent((prev) => ({
                                ...prev,
                                theme: { ...prev.theme, [c.key]: e.target.value },
                              }))
                            }
                            className="h-10 w-12 cursor-pointer rounded-lg border border-white/20 bg-transparent"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* =====================================================
                6. CLOUD SYNC, BACKUP & GIT WORKFLOW
            ===================================================== */}
            {section === 'sync' && (
              <div className="grid gap-5 lg:grid-cols-2">
                <div className="space-y-4 rounded-2xl border border-charcoal-border bg-[#15181E] p-6">
                  <h2 className="text-base font-extrabold text-ivory">انتشار ابری و پشتیبان‌گیری</h2>
                  <p className="text-xs leading-6 text-concrete">
                    تغییرات شما به‌صورت لحظه‌ای در مرورگر ذخیره می‌شوند و با کلیک روی دکمه زیر
                    به‌صورت زنده برای همه بازدیدکنندگان در <strong>Supabase</strong> منتشر می‌گردند.
                  </p>
                  <button
                    onClick={async () => {
                      const res = await syncToCloud();
                      showToast(res.message, res.ok ? 'ok' : 'err');
                    }}
                    className="btn-gold w-full py-3 text-xs"
                  >
                    <CloudUpload className="h-4 w-4" />
                    <span>ذخیره و انتشار در Supabase</span>
                  </button>
                  <div className="grid grid-cols-2 gap-3">
                    <button onClick={exportJson} className="btn-outline-gold py-2.5 text-xs">
                      <Download className="h-3.5 w-3.5" />
                      دانلود JSON
                    </button>
                    <button
                      onClick={() => importRef.current?.click()}
                      className="btn-outline-light py-2.5 text-xs"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      بارگذاری JSON
                    </button>
                    <input
                      ref={importRef}
                      type="file"
                      accept="application/json"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const ok = importJson(await f.text());
                        showToast(ok ? 'فایل JSON بازیابی شد.' : 'فایل نامعتبر است.', ok ? 'ok' : 'err');
                      }}
                    />
                  </div>
                  <button
                    onClick={() =>
                      setConfirmState({
                        title: 'بازنشانی کامل تنظیمات',
                        description: 'تمام تغییرات محلی ذخیره شده به حالت پیش‌فرض اولیه بازگردانده می‌شوند.',
                        confirmLabel: 'بازنشانی',
                        onConfirm: () => {
                          resetContent();
                          setConfirmState(null);
                          showToast('تنظیمات به حالت پیش‌فرض بازنشانی شد.');
                        },
                      })
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-red-500/40 bg-red-500/10 py-2.5 text-xs font-semibold text-red-300 hover:bg-red-500/20"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> بازنشانی به پیش‌فرض
                  </button>
                </div>

                <div className="space-y-4 rounded-2xl border border-charcoal-border bg-[#15181E] p-6">
                  <div className="flex items-center gap-2 text-base font-extrabold text-gold">
                    <FileCode2 className="h-5 w-5" />
                    ذخیره عکس‌های WebP در مخزن Git
                  </div>
                  <p className="text-xs leading-6 text-concrete">
                    وقتی سایت را روی کامپیوتر خودتان (<code dir="ltr" className="text-gold">npm run dev</code>) باز کنید، تمام عکس‌هایی که در پنل ادمین یا بخش «بهینه‌ساز WebP» آپلود می‌کنید خودکار تبدیل به <strong>WebP</strong> شده و مستقیم در پوشه <code dir="ltr" className="text-gold">public/my-projects/</code> ذخیره می‌شوند.
                  </p>
                  <pre
                    dir="ltr"
                    className="overflow-x-auto rounded-xl border border-charcoal-border bg-[#0E1013] p-4 text-left font-mono text-[11px] leading-6 text-emerald-300"
                  >{`git add public/my-projects
git commit -m "Update project WebP renders"
git push origin main`}</pre>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ''}
        description={confirmState?.description ?? ''}
        confirmLabel={confirmState?.confirmLabel}
        danger
        onConfirm={() => confirmState?.onConfirm()}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
};
