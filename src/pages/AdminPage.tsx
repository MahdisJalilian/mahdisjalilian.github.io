import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutTemplate,
  Palette,
  Image as ImageIcon,
  FolderKanban,
  Type,
  Download,
  Upload,
  RotateCcw,
  Monitor,
  Tablet,
  Smartphone,
  Plus,
  Trash2,
  CheckCircle2,
  ArrowRight,
  Save,
  Eye,
  Sparkles,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { ProjectCategory, DesignStyle, ProjectDomain, RoomType } from '../types/studio';
import { assetUrl } from '../utils/assetUrl';

type AdminTab = 'brand' | 'home' | 'images' | 'projects' | 'palettes' | 'theme' | 'backup';
type PreviewDevice = 'desktop' | 'tablet' | 'mobile';

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const ImageUploadField: React.FC<{
  label: string;
  value: string;
  onChange: (next: string) => void;
}> = ({ label, value, onChange }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const resolved = value.startsWith('data:') || value.startsWith('http') ? value : assetUrl(value);

  const handleFile = async (file?: File) => {
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    onChange(dataUrl);
  };

  return (
    <div className="space-y-2 rounded-lg border border-charcoal-border bg-charcoal-deep/80 p-3">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-ivory/90">{label}</span>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-gold/10 px-2.5 py-1 text-[10px] font-semibold text-gold transition hover:bg-gold hover:text-charcoal"
        >
          <Upload className="h-3 w-3" /> آپلود عکس
        </button>
      </div>
      <div className="flex items-center gap-2.5">
        <img
          src={resolved}
          alt={label}
          className="h-12 w-16 shrink-0 rounded border border-white/15 object-cover bg-charcoal"
        />
        <input
          type="text"
          dir="ltr"
          value={value.startsWith('data:') ? 'تصویر آپلود شده (Base64)' : value}
          onChange={(e) => {
            if (!e.target.value.startsWith('تصویر آپلود شده')) onChange(e.target.value);
          }}
          placeholder="./images/... یا آدرس اینترنتی"
          className="min-w-0 flex-1 rounded border border-charcoal-border bg-charcoal px-2.5 py-1.5 font-mono text-[10px] text-ivory/85 outline-none focus:border-gold"
        />
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
    </div>
  );
};

export const AdminPage: React.FC = () => {
  const { content, updateContent, resetContent, exportJson, importJson, lastSavedAt } =
    useSiteContent();
  const [activeTab, setActiveTab] = useState<AdminTab>('brand');
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [selectedProjectIdx, setSelectedProjectIdx] = useState<number>(0);
  const [notice, setNotice] = useState<string | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2400);
  };

  const handleImportFile = async (file?: File) => {
    if (!file) return;
    const text = await file.text();
    const ok = importJson(text);
    showToast(ok ? 'فایل تنظیمات با موفقیت بازیابی شد.' : 'ساختار فایل JSON معتبر نیست.');
  };

  const addNewProject = () => {
    const newId = `proj-${Date.now()}`;
    const baseProj = content.projects[0];
    updateContent((prev) => ({
      ...prev,
      projects: [
        {
          ...baseProj,
          id: newId,
          slug: `project-${Date.now()}`,
          title: 'پروژه جدید استودیو مهدیس جلیلیان',
          subtitle: 'توضیح کوتاه پروژه جدید (قابل ویرایش)',
          location: 'تهران',
          areaSqm: 150,
          year: 1404,
          shortDescription: 'توضیح معرفی پروژه را اینجا وارد کنید...',
          coverImage: './images/hero-living.jpg',
          featured: true,
        },
        ...prev.projects,
      ],
    }));
    setSelectedProjectIdx(0);
    showToast('پروژه جدید اضافه شد!');
  };

  const deleteProject = (idx: number) => {
    if (content.projects.length <= 1) {
      showToast('حداقل یک پروژه باید در گالری باقی بماند.');
      return;
    }
    updateContent((prev) => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== idx),
    }));
    setSelectedProjectIdx(0);
    showToast('پروژه حذف شد.');
  };

  const selectedProject = content.projects[selectedProjectIdx] ?? content.projects[0];

  const TABS: { id: AdminTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'brand', label: 'برند', icon: Sparkles },
    { id: 'home', label: 'متن‌ها', icon: Type },
    { id: 'images', label: 'تصاویر', icon: ImageIcon },
    { id: 'projects', label: 'پروژه‌ها', icon: FolderKanban },
    { id: 'palettes', label: 'پالت‌ها', icon: Palette },
    { id: 'theme', label: 'ظاهر', icon: LayoutTemplate },
    { id: 'backup', label: 'خروجی', icon: Save },
  ];

  const previewWidthClass =
    device === 'mobile'
      ? 'w-[375px]'
      : device === 'tablet'
      ? 'w-[768px]'
      : 'w-full';

  return (
    <div className="flex min-h-screen flex-col bg-[#0F1013] text-ivory">
      {/* Elementor-style Top Bar */}
      <header className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-3 border-b border-charcoal-border bg-[#14161A] px-4 py-2.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (/\/admin\/?$/i.test(window.location.pathname)) {
                window.location.href = window.location.pathname.replace(/\/admin\/?$/i, '/') || '/';
              } else {
                window.location.hash = '#/';
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-charcoal-border bg-charcoal px-3 py-1.5 text-xs text-ivory/85 transition hover:border-gold hover:text-gold"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>بازگشت به سایت</span>
          </button>
          <div className="hidden sm:block">
            <div className="text-xs font-extrabold text-gold">
              ویرایشگر زنده استودیو {content.brand.designerFullName}
            </div>
            <div className="text-[10px] text-concrete">
              {lastSavedAt ? `ذخیره خودکار انجام شد (${lastSavedAt})` : 'آماده ویرایش زنده'}
            </div>
          </div>
        </div>

        {/* Device Responsive Preview Switcher */}
        <div className="flex items-center gap-1 rounded-full border border-charcoal-border bg-charcoal p-1">
          {[
            { id: 'desktop' as const, icon: Monitor, label: 'دسکتاپ' },
            { id: 'tablet' as const, icon: Tablet, label: 'تبلت' },
            { id: 'mobile' as const, icon: Smartphone, label: 'موبایل' },
          ].map((d) => {
            const Icon = d.icon;
            return (
              <button
                key={d.id}
                onClick={() => setDevice(d.id)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium transition ${
                  device === d.id ? 'bg-gold text-charcoal font-bold' : 'text-concrete hover:text-ivory'
                }`}
                title={d.label}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{d.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportJson}
            className="inline-flex items-center gap-1.5 rounded-full border border-gold/45 bg-gold/10 px-3 py-1.5 text-[11px] font-semibold text-gold transition hover:bg-gold hover:text-charcoal"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">دانلود JSON</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (/\/admin\/?$/i.test(window.location.pathname)) {
                window.location.href = window.location.pathname.replace(/\/admin\/?$/i, '/') || '/';
              } else {
                window.location.hash = '#/';
              }
            }}
            className="btn-gold py-1.5 px-4 text-[11px]"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>مشاهده خروجی زنده</span>
          </button>
        </div>
      </header>

      {/* Toast Notification */}
      {notice && (
        <div className="fixed bottom-5 left-5 z-50 inline-flex items-center gap-2 rounded-full border border-gold/60 bg-charcoal px-5 py-2.5 text-xs font-semibold text-gold shadow-goldGlow">
          <CheckCircle2 className="h-4 w-4" />
          {notice}
        </div>
      )}

      {/* Split Workspace: Elementor Sidebar + Live Canvas */}
      <div className="flex flex-1 flex-col lg:flex-row">
        {/* === RIGHT INSPECTOR SIDEBAR (Elementor-like) === */}
        <aside className="flex w-full shrink-0 flex-col border-b border-charcoal-border bg-[#17191D] lg:h-[calc(100vh-57px)] lg:w-[400px] lg:border-b-0 lg:border-l">
          {/* Compact Icon Tab Strip */}
          <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-charcoal-border bg-[#131519] p-2">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`flex shrink-0 flex-col items-center gap-1 rounded-lg px-3 py-2 text-[10px] font-semibold transition ${
                    active
                      ? 'bg-gold text-charcoal'
                      : 'text-concrete hover:bg-white/5 hover:text-ivory'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Inspector Controls */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {/* TAB: BRAND */}
            {activeTab === 'brand' && (
              <div className="space-y-3.5">
                <h2 className="text-xs font-extrabold text-gold">اطلاعات برند و طراح</h2>
                {[
                  { label: 'بخش اول نام برند (فارسی)', key: 'nameFirst' as const },
                  { label: 'بخش دوم نام برند (طلایی)', key: 'nameSecond' as const },
                  { label: 'زیرعنوان لوگو', key: 'subtitle' as const },
                  { label: 'نام کامل طراح / استودیو', key: 'designerFullName' as const },
                  { label: 'شماره تماس', key: 'phone' as const },
                  { label: 'ایمیل رسمی', key: 'email' as const },
                  { label: 'شماره واتساپ (بدون +)', key: 'whatsapp' as const },
                  { label: 'ساعات پاسخ‌گویی', key: 'workingHours' as const },
                  { label: 'آدرس استودیو', key: 'address' as const },
                ].map((field) => (
                  <div key={field.key}>
                    <label className="mb-1 block text-[11px] text-concrete">{field.label}</label>
                    <input
                      type="text"
                      value={content.brand[field.key]}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          brand: { ...prev.brand, [field.key]: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-charcoal-border bg-charcoal-deep px-3 py-2 text-xs text-ivory outline-none focus:border-gold"
                    />
                  </div>
                ))}
                <div>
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
                    className="w-full rounded-lg border border-charcoal-border bg-charcoal-deep px-3 py-2 text-xs text-ivory outline-none focus:border-gold"
                  />
                </div>
              </div>
            )}

            {/* TAB: HOME TEXTS */}
            {activeTab === 'home' && (
              <div className="space-y-3.5">
                <h2 className="text-xs font-extrabold text-gold">ویرایش تمام متن‌های صفحه اصلی</h2>
                {[
                  { label: 'برچسب بالای هیرو', key: 'heroEyebrow' as const },
                  { label: 'تیتر اصلی خط اول', key: 'heroTitleLine1' as const },
                  { label: 'تیتر اصلی خط دوم (طلایی)', key: 'heroTitleLine2' as const },
                  { label: 'دکمه اصلی هیرو', key: 'heroPrimaryCta' as const },
                  { label: 'دکمه دوم هیرو', key: 'heroSecondaryCta' as const },
                  { label: 'عنوان نوار ابزارها', key: 'toolsLabel' as const },
                  { label: 'تیتر بخش پروژه‌های منتخب', key: 'featuredTitle' as const },
                  { label: 'تیتر کارت تماس پایینی', key: 'triptychContactTitle' as const },
                  { label: 'تیتر کارت سه‌بعدی پایینی', key: 'triptych3dTitle' as const },
                  { label: 'تیتر کارت پالت رنگی پایینی', key: 'triptychPaletteTitle' as const },
                  { label: 'تیتر بنر دعوت پایانی', key: 'finalCtaTitle' as const },
                  { label: 'دکمه بنر دعوت پایانی', key: 'finalCtaButton' as const },
                ].map((field) => (
                  <div key={field.key}>
                    <label className="mb-1 block text-[11px] text-concrete">{field.label}</label>
                    <input
                      type="text"
                      value={String(content.home[field.key])}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          home: { ...prev.home, [field.key]: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-charcoal-border bg-charcoal-deep px-3 py-2 text-xs text-ivory outline-none focus:border-gold"
                    />
                  </div>
                ))}
                <div>
                  <label className="mb-1 block text-[11px] text-concrete">توضیح زیر تیتر هیرو</label>
                  <textarea
                    rows={3}
                    value={content.home.heroDescription}
                    onChange={(e) =>
                      updateContent((prev) => ({
                        ...prev,
                        home: { ...prev.home, heroDescription: e.target.value },
                      }))
                    }
                    className="w-full rounded-lg border border-charcoal-border bg-charcoal-deep px-3 py-2 text-xs text-ivory outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-concrete">متن معرفی صفحه درباره ما</label>
                  <textarea
                    rows={3}
                    value={content.about.introParagraph}
                    onChange={(e) =>
                      updateContent((prev) => ({
                        ...prev,
                        about: { ...prev.about, introParagraph: e.target.value },
                      }))
                    }
                    className="w-full rounded-lg border border-charcoal-border bg-charcoal-deep px-3 py-2 text-xs text-ivory outline-none focus:border-gold"
                  />
                </div>
              </div>
            )}

            {/* TAB: IMAGES */}
            {activeTab === 'images' && (
              <div className="space-y-3.5">
                <h2 className="text-xs font-extrabold text-gold">تعویض تصاویر اصلی (آپلود یا URL)</h2>
                <ImageUploadField
                  label="بنر تبدیل وایرفریم به ویلا"
                  value={content.home.bannerImage}
                  onChange={(next) =>
                    updateContent((prev) => ({ ...prev, home: { ...prev.home, bannerImage: next } }))
                  }
                />
                <ImageUploadField
                  label="تصویر کارت مدل سه‌بعدی"
                  value={content.home.triptych3dImage}
                  onChange={(next) =>
                    updateContent((prev) => ({
                      ...prev,
                      home: { ...prev.home, triptych3dImage: next },
                    }))
                  }
                />
                <ImageUploadField
                  label="تصویر استودیو در صفحه درباره ما"
                  value={content.about.studioImage}
                  onChange={(next) =>
                    updateContent((prev) => ({
                      ...prev,
                      about: { ...prev.about, studioImage: next },
                    }))
                  }
                />
                <div className="pt-2 text-[11px] font-bold text-gold">اسلایدهای هیرو صفحه اصلی:</div>
                {content.home.heroSlides.map((slide, idx) => (
                  <div key={slide.id} className="space-y-2 rounded-lg border border-charcoal-border p-3">
                    <input
                      type="text"
                      value={slide.tag}
                      onChange={(e) =>
                        updateContent((prev) => {
                          const slides = [...prev.home.heroSlides];
                          slides[idx] = { ...slides[idx], tag: e.target.value };
                          return { ...prev, home: { ...prev.home, heroSlides: slides } };
                        })
                      }
                      className="w-full rounded border border-charcoal-border bg-charcoal-deep px-2.5 py-1.5 text-[11px] text-ivory outline-none focus:border-gold"
                    />
                    <ImageUploadField
                      label={`تصویر اسلاید ${slide.id}`}
                      value={slide.image}
                      onChange={(next) =>
                        updateContent((prev) => {
                          const slides = [...prev.home.heroSlides];
                          slides[idx] = { ...slides[idx], image: next };
                          return { ...prev, home: { ...prev.home, heroSlides: slides } };
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            )}

            {/* TAB: PROJECTS CRUD */}
            {activeTab === 'projects' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-extrabold text-gold">
                    مدیریت پروژه‌ها ({content.projects.length})
                  </h2>
                  <button
                    onClick={addNewProject}
                    className="inline-flex items-center gap-1 rounded-full bg-gold px-3 py-1 text-[10px] font-bold text-charcoal hover:bg-gold-light"
                  >
                    <Plus className="h-3 w-3" /> پروژه جدید
                  </button>
                </div>

                {/* Project selector */}
                <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-lg border border-charcoal-border bg-charcoal-deep p-2">
                  {content.projects.map((p, i) => (
                    <div
                      key={p.id}
                      onClick={() => setSelectedProjectIdx(i)}
                      className={`flex cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-xs transition ${
                        i === selectedProjectIdx
                          ? 'bg-gold/20 text-gold font-bold'
                          : 'text-ivory/80 hover:bg-white/5'
                      }`}
                    >
                      <span className="truncate">{p.title}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteProject(i);
                        }}
                        className="text-concrete hover:text-red-400"
                        title="حذف پروژه"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Selected Project Editor */}
                {selectedProject && (
                  <div className="space-y-3 border-t border-charcoal-border pt-3">
                    <ImageUploadField
                      label="تصویر کاور پروژه"
                      value={selectedProject.coverImage}
                      onChange={(next) =>
                        updateContent((prev) => {
                          const list = [...prev.projects];
                          list[selectedProjectIdx] = { ...list[selectedProjectIdx], coverImage: next };
                          return { ...prev, projects: list };
                        })
                      }
                    />
                    <input
                      type="text"
                      value={selectedProject.title}
                      onChange={(e) =>
                        updateContent((prev) => {
                          const list = [...prev.projects];
                          list[selectedProjectIdx] = { ...list[selectedProjectIdx], title: e.target.value };
                          return { ...prev, projects: list };
                        })
                      }
                      placeholder="عنوان پروژه"
                      className="w-full rounded-lg border border-charcoal-border bg-charcoal-deep px-3 py-2 text-xs text-ivory outline-none focus:border-gold"
                    />
                    <input
                      type="text"
                      value={selectedProject.location}
                      onChange={(e) =>
                        updateContent((prev) => {
                          const list = [...prev.projects];
                          list[selectedProjectIdx] = { ...list[selectedProjectIdx], location: e.target.value };
                          return { ...prev, projects: list };
                        })
                      }
                      placeholder="موقعیت"
                      className="w-full rounded-lg border border-charcoal-border bg-charcoal-deep px-3 py-2 text-xs text-ivory outline-none focus:border-gold"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        value={selectedProject.areaSqm}
                        onChange={(e) =>
                          updateContent((prev) => {
                            const list = [...prev.projects];
                            list[selectedProjectIdx] = {
                              ...list[selectedProjectIdx],
                              areaSqm: Number(e.target.value) || 0,
                            };
                            return { ...prev, projects: list };
                          })
                        }
                        placeholder="متراژ"
                        className="rounded-lg border border-charcoal-border bg-charcoal-deep px-3 py-2 text-xs text-ivory outline-none focus:border-gold"
                      />
                      <input
                        type="number"
                        value={selectedProject.year}
                        onChange={(e) =>
                          updateContent((prev) => {
                            const list = [...prev.projects];
                            list[selectedProjectIdx] = {
                              ...list[selectedProjectIdx],
                              year: Number(e.target.value) || 1404,
                            };
                            return { ...prev, projects: list };
                          })
                        }
                        placeholder="سال"
                        className="rounded-lg border border-charcoal-border bg-charcoal-deep px-3 py-2 text-xs text-ivory outline-none focus:border-gold"
                      />
                    </div>
                    <select
                      value={selectedProject.category}
                      onChange={(e) =>
                        updateContent((prev) => {
                          const list = [...prev.projects];
                          list[selectedProjectIdx] = {
                            ...list[selectedProjectIdx],
                            category: e.target.value as ProjectCategory,
                          };
                          return { ...prev, projects: list };
                        })
                      }
                      className="w-full rounded-lg border border-charcoal-border bg-charcoal-deep px-3 py-2 text-xs text-ivory outline-none focus:border-gold"
                    >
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
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                    <select
                      value={selectedProject.style}
                      onChange={(e) =>
                        updateContent((prev) => {
                          const list = [...prev.projects];
                          list[selectedProjectIdx] = {
                            ...list[selectedProjectIdx],
                            style: e.target.value as DesignStyle,
                          };
                          return { ...prev, projects: list };
                        })
                      }
                      className="w-full rounded-lg border border-charcoal-border bg-charcoal-deep px-3 py-2 text-xs text-ivory outline-none focus:border-gold"
                    >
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
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                    <textarea
                      rows={3}
                      value={selectedProject.shortDescription}
                      onChange={(e) =>
                        updateContent((prev) => {
                          const list = [...prev.projects];
                          list[selectedProjectIdx] = {
                            ...list[selectedProjectIdx],
                            shortDescription: e.target.value,
                          };
                          return { ...prev, projects: list };
                        })
                      }
                      placeholder="توضیح کوتاه پروژه"
                      className="w-full rounded-lg border border-charcoal-border bg-charcoal-deep px-3 py-2 text-xs text-ivory outline-none focus:border-gold"
                    />
                  </div>
                )}
              </div>
            )}

            {/* TAB: PALETTES REAL RENDER UPLOAD */}
            {activeTab === 'palettes' && (
              <div className="space-y-3.5">
                <h2 className="text-xs font-extrabold text-gold">
                  جایگزینی رندر واقعی برای هر پالت و سبک
                </h2>
                <p className="text-[11px] leading-5 text-concrete">
                  می‌توانید برای هر یک از ۸ پالت، رندر اختصاصی خودتان را آپلود کنید تا کاربر هنگام
                  انتخاب سبک، دقیقاً رندر واقعی پروژه شما را ببیند.
                </p>
                {content.palettes.map((pal, idx) => (
                  <ImageUploadField
                    key={pal.id}
                    label={`${pal.name} (${pal.nameEn})`}
                    value={pal.image}
                    onChange={(next) =>
                      updateContent((prev) => {
                        const list = [...prev.palettes];
                        list[idx] = { ...list[idx], image: next };
                        return { ...prev, palettes: list };
                      })
                    }
                  />
                ))}
              </div>
            )}

            {/* TAB: THEME */}
            {activeTab === 'theme' && (
              <div className="space-y-4">
                <h2 className="text-xs font-extrabold text-gold">رنگ‌بندی اصلی برند و سایت</h2>
                {[
                  { label: 'رنگ تیره اصلی (Charcoal)', key: 'charcoal' as const },
                  { label: 'رنگ روشن اصلی (Ivory)', key: 'ivory' as const },
                  { label: 'رنگ طلایی برند (Gold Accent)', key: 'gold' as const },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between rounded-lg border border-charcoal-border bg-charcoal-deep p-3"
                  >
                    <div>
                      <div className="text-xs font-bold text-ivory">{item.label}</div>
                      <div dir="ltr" className="font-mono text-[11px] text-gold">
                        {content.theme[item.key]}
                      </div>
                    </div>
                    <input
                      type="color"
                      value={content.theme[item.key]}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, [item.key]: e.target.value },
                        }))
                      }
                      className="h-9 w-12 cursor-pointer rounded border border-white/25 bg-transparent"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* TAB: BACKUP */}
            {activeTab === 'backup' && (
              <div className="space-y-3">
                <h2 className="text-xs font-extrabold text-gold">پشتیبان‌گیری و بازیابی</h2>
                <p className="text-[11px] leading-6 text-concrete">
                  تمام تغییرات به‌صورت خودکار در مرورگر شما ذخیره می‌شوند. برای انتقال یا نگهداری
                  روی گیت‌هاب، فایل JSON را دانلود کنید.
                </p>
                <button onClick={exportJson} className="btn-gold w-full text-xs">
                  <Download className="h-4 w-4" />
                  <span>دانلود نسخه پشتیبان (JSON)</span>
                </button>
                <button
                  onClick={() => importRef.current?.click()}
                  className="btn-outline-gold w-full text-xs"
                >
                  <Upload className="h-4 w-4" />
                  <span>بارگذاری فایل JSON</span>
                </button>
                <input
                  ref={importRef}
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => handleImportFile(e.target.files?.[0])}
                />
                <button
                  onClick={() => {
                    resetContent();
                    showToast('تمامی اطلاعات به حالت پیش‌فرض بازگشت.');
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-red-500/40 bg-red-500/10 py-2.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/20"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>بازنشانی کامل به پیش‌فرض</span>
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* === LIVE ELEMENTOR PREVIEW CANVAS === */}
        <main className="flex flex-1 flex-col items-center overflow-auto bg-[#0B0C0E] p-4 sm:p-6">
          <div className="mb-3 flex w-full max-w-5xl items-center justify-between text-[11px] text-concrete">
            <span>پیش‌نمایش زنده تغییرات (هر ویرایش بلافاصله روی سایت اعمال می‌شود)</span>
            <span className="font-mono text-gold">{device.toUpperCase()}</span>
          </div>

          <div
            className={`max-w-full overflow-hidden rounded-xl border border-charcoal-border bg-charcoal shadow-2xl transition-all duration-300 ${previewWidthClass}`}
          >
            {/* Live Preview Header */}
            <div
              className="flex items-center justify-between border-b border-white/10 px-5 py-3.5"
              style={{ backgroundColor: content.theme.charcoal }}
            >
              <div className="text-sm font-extrabold" style={{ color: content.theme.ivory }}>
                {content.brand.nameFirst}{' '}
                <span style={{ color: content.theme.gold }}>{content.brand.nameSecond}</span>
              </div>
              <div className="hidden gap-4 text-[11px] text-white/75 sm:flex">
                <span>خانه</span>
                <span>نمونه‌کارها</span>
                <span>خدمات</span>
                <span>درباره ما</span>
              </div>
              <span
                className="rounded-full border px-3 py-1 text-[10px]"
                style={{ borderColor: content.theme.gold, color: content.theme.ivory }}
              >
                مشاوره رایگان
              </span>
            </div>

            {/* Live Preview Hero */}
            <div className="relative min-h-[290px] overflow-hidden">
              <img
                src={
                  content.home.heroSlides[0].image.startsWith('data:') ||
                  content.home.heroSlides[0].image.startsWith('http')
                    ? content.home.heroSlides[0].image
                    : assetUrl(content.home.heroSlides[0].image)
                }
                alt="پیش‌نمایش هیرو"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(to left, ${content.theme.charcoal}ee, ${content.theme.charcoal}99, transparent)`,
                }}
              />
              <div className="relative z-10 p-6 sm:p-10">
                <span
                  className="inline-block rounded-full border px-3 py-1 text-[10px] font-semibold"
                  style={{ borderColor: content.theme.gold, color: content.theme.gold }}
                >
                  {content.home.heroEyebrow}
                </span>
                <h2 className="mt-3 text-2xl font-black leading-snug sm:text-3xl" style={{ color: content.theme.ivory }}>
                  {content.home.heroTitleLine1}
                  <br />
                  <span style={{ color: content.theme.gold }}>{content.home.heroTitleLine2}</span>
                </h2>
                <p className="mt-2.5 max-w-md text-xs leading-6 text-white/80">
                  {content.home.heroDescription}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <span
                    className="rounded-full px-5 py-2 text-xs font-bold"
                    style={{ backgroundColor: content.theme.gold, color: content.theme.charcoal }}
                  >
                    {content.home.heroPrimaryCta}
                  </span>
                  <span
                    className="rounded-full border px-4 py-2 text-xs font-medium"
                    style={{ borderColor: content.theme.gold, color: content.theme.ivory }}
                  >
                    {content.home.heroSecondaryCta}
                  </span>
                </div>
              </div>
            </div>

            {/* Live Preview Projects Strip */}
            <div className="p-5 sm:p-6" style={{ backgroundColor: content.theme.ivory, color: content.theme.charcoal }}>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-black">{content.home.featuredTitle}</h3>
                <span className="text-[11px] opacity-70">{content.projects.length} پروژه</span>
              </div>
              <div className={`grid gap-3 ${device === 'mobile' ? 'grid-cols-1' : 'grid-cols-2 sm:grid-cols-4'}`}>
                {content.projects.slice(0, 4).map((p) => (
                  <div key={p.id} className="overflow-hidden rounded-lg bg-white shadow-sm">
                    <img
                      src={
                        p.coverImage.startsWith('data:') || p.coverImage.startsWith('http')
                          ? p.coverImage
                          : assetUrl(p.coverImage)
                      }
                      alt={p.title}
                      className="aspect-[4/3] w-full object-cover"
                    />
                    <div className="p-2.5">
                      <div className="truncate text-[11px] font-bold">{p.title}</div>
                      <div className="text-[10px] opacity-65">
                        {p.location} · {p.areaSqm} م²
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Preview Footer */}
            <div
              className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 text-[10px] text-white/70"
              style={{ backgroundColor: content.theme.charcoal }}
            >
              <span>{content.brand.copyrightNote}</span>
              <span dir="ltr" style={{ color: content.theme.gold }}>
                {content.brand.phone}
              </span>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
