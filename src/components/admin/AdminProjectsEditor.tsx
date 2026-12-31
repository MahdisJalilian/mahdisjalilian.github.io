import React, { useState, useMemo, useEffect } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Copy,
  Trash2,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Star,
  Archive,
  Save,
  Image as ImageIcon,
  CheckCircle2,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import type { CmsProject, GalleryLayout, ProjectStatus } from '../../types/cms';
import { resolveSafeImage } from '../../utils/resolveImage';
import { sanitizeSlug } from '../../utils/sanitizeHtml';
import { AdminMediaLibrary } from './AdminMediaLibrary';
import { ProjectPaletteMaterialEditor } from './ProjectPaletteMaterialEditor';
import { ConfirmDialog } from '../ConfirmDialog';

interface AdminProjectsEditorProps {
  onToast: (msg: string, type?: 'ok' | 'err') => void;
  initialEditId?: string;
}

export const AdminProjectsEditor: React.FC<AdminProjectsEditorProps> = ({
  onToast,
  initialEditId,
}) => {
  const { projects, saveProject, removeProject } = useCms();
  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [editing, setEditing] = useState<CmsProject | null>(null);
  const [saving, setSaving] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<'cover' | 'gallery' | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<CmsProject | null>(null);

  const createEmpty = (): CmsProject => ({
    id: `proj-${Date.now()}`,
    slug: `project-${Date.now()}`,
    title: 'پروژه جدید',
    subtitle: 'توضیح کوتاه کانسپت پروژه',
    category: 'طراحی داخلی مسکونی',
    domain: 'مسکونی',
    style: 'مدرن لوکس',
    roomType: 'نشیمن و پذیرایی',
    location: '',
    yearText: '1405',
    areaText: '180',
    durationText: '۶ هفته',
    clientName: '',
    shortDescription: 'خلاصه معرفی پروژه...',
    concept: '',
    spatialOrganization: '',
    materialSelection: '',
    lightingStrategy: '',
    furnitureSelection: '',
    colorPsychology: '',
    coverImage: './my-projects/real-02/view-1.webp',
    coverAlt: 'تصویر کاور پروژه',
    thumbnailImage: './my-projects/real-02/view-1.webp',
    galleryLayout: 'grid',
    gallery: [
      {
        id: `r-${Date.now()}`,
        title: 'نمای اصلی',
        kind: 'رندر روز',
        image: './my-projects/real-02/view-1.webp',
        camera: '35mm',
      },
    ],
    beforeAfter: [],
    software: ['AutoCAD', '3ds Max', 'V-Ray'],
    stages: ['طراحی کانسپت', 'مدلسازی سه‌بعدی', 'رندرینگ نهایی'],
    palette: [],
    materialBoard: [],
    featured: false,
    status: 'draft',
    sortOrder: projects.length,
    seoTitle: '',
    seoDescription: '',
  });

  useEffect(() => {
    if (!initialEditId) return;
    if (initialEditId === 'new') {
      setEditing(createEmpty());
    } else {
      const found = projects.find((p) => p.id === initialEditId);
      if (found) setEditing(JSON.parse(JSON.stringify(found)));
    }
  }, [initialEditId]);

  const filtered = useMemo(() => {
    return [...projects]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .filter((p) => {
        if (statusFilter !== 'all' && p.status !== statusFilter) return false;
        if (yearFilter.trim() && !p.yearText.toLowerCase().includes(yearFilter.trim().toLowerCase())) return false;
        if (
          search.trim() &&
          !`${p.title} ${p.category} ${p.style} ${p.yearText} ${p.areaText}`
            .toLowerCase()
            .includes(search.trim().toLowerCase())
        ) {
          return false;
        }
        return true;
      });
  }, [projects, search, yearFilter, statusFilter]);

  const handleSave = async (statusOverride?: ProjectStatus) => {
    if (!editing) return;
    if (!editing.title.trim()) {
      onToast('عنوان پروژه الزامی است.', 'err');
      return;
    }
    setSaving(true);
    const next: CmsProject = {
      ...editing,
      slug: sanitizeSlug(editing.slug || editing.title),
      status: statusOverride ?? editing.status,
      seoTitle: editing.seoTitle || `${editing.title} | استودیو مهدیس جلیلیان`,
      seoDescription: editing.seoDescription || editing.shortDescription,
    };
    const res = await saveProject(next);
    setSaving(false);
    if (res.ok) {
      setEditing(next);
      onToast(next.status === 'published' ? 'پروژه با موفقیت منتشر شد.' : 'پروژه ذخیره شد.');
    } else {
      onToast(res.error || 'خطا در ذخیره پروژه.', 'err');
    }
  };

  const duplicate = async (p: CmsProject) => {
    const copy: CmsProject = {
      ...JSON.parse(JSON.stringify(p)),
      id: `proj-${Date.now()}`,
      slug: `${p.slug}-copy-${Date.now().toString().slice(-3)}`,
      title: `${p.title} (کپی)`,
      status: 'draft',
    };
    const res = await saveProject(copy);
    if (res.ok) onToast('کپی پروژه به‌عنوان پیش‌نویس ایجاد شد.');
    else onToast(res.error || 'خطا در کپی.', 'err');
  };

  const moveGalleryItem = (idx: number, dir: -1 | 1) => {
    if (!editing) return;
    const t = idx + dir;
    if (t < 0 || t >= editing.gallery.length) return;
    const list = [...editing.gallery];
    const [it] = list.splice(idx, 1);
    list.splice(t, 0, it);
    setEditing({ ...editing, gallery: list });
  };

  // === EDITOR VIEW ===
  if (editing) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DDD7CE] bg-white p-4">
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD7CE] px-3.5 py-2 text-xs font-semibold text-[#252525] hover:border-[#A58B68]"
          >
            <ArrowRight className="h-3.5 w-3.5" /> بازگشت به لیست پروژه‌ها
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={editing.status}
              onChange={(e) => setEditing({ ...editing, status: e.target.value as ProjectStatus })}
              className="rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 text-xs font-bold text-[#252525]"
            >
              <option value="draft">پیش‌نویس</option>
              <option value="published">منتشرشده</option>
              <option value="archived">آرشیوشده</option>
            </select>
            <button
              type="button"
              onClick={() => setEditing({ ...editing, featured: !editing.featured })}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold ${
                editing.featured ? 'border-[#A58B68] bg-[#FFF8EA] text-[#A58B68]' : 'border-[#DDD7CE] text-[#77736D]'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${editing.featured ? 'fill-[#A58B68]' : ''}`} />
              ویژه
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('draft')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9BBA7] px-3.5 py-2 text-xs font-bold text-[#252525]"
            >
              <Save className="h-3.5 w-3.5" /> ذخیره
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('published')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#A58B68] px-4 py-2 text-xs font-bold text-white hover:bg-[#252525]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> انتشار
            </button>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          {/* Media Column */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#252525]">تصویر کاور پروژه</h3>
                <button
                  type="button"
                  onClick={() => setPickerTarget('cover')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#252525] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#A58B68]"
                >
                  <ImageIcon className="h-3.5 w-3.5" /> انتخاب از رسانه
                </button>
              </div>
              <img
                src={resolveSafeImage(editing.coverImage)}
                alt={editing.coverAlt || editing.title}
                className="aspect-[16/10] w-full rounded-xl border border-[#DDD7CE] object-cover"
              />
              <input
                type="text"
                dir="ltr"
                value={editing.coverImage}
                onChange={(e) => setEditing({ ...editing, coverImage: e.target.value })}
                placeholder="./my-projects/.../cover.webp"
                className="w-full rounded-lg border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 font-mono text-[11px] text-[#252525]"
              />
              <input
                type="text"
                value={editing.coverAlt}
                onChange={(e) => setEditing({ ...editing, coverAlt: e.target.value })}
                placeholder="متن جایگزین (Alt Text)"
                className="w-full rounded-lg border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 text-xs text-[#252525]"
              />
            </div>

            <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#252525]">گالری تصاویر ({editing.gallery.length})</h3>
                <button
                  type="button"
                  onClick={() => setPickerTarget('gallery')}
                  className="rounded-lg bg-[#A58B68] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#252525]"
                >
                  + افزودن تصویر
                </button>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">چیدمان نمایش گالری</label>
                <select
                  value={editing.galleryLayout}
                  onChange={(e) => setEditing({ ...editing, galleryLayout: e.target.value as GalleryLayout })}
                  className="w-full rounded-lg border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 text-xs text-[#252525]"
                >
                  <option value="grid">شبکه‌ای (Grid)</option>
                  <option value="masonry">میسنری (Masonry)</option>
                  <option value="editorial">ادیتوریال تمام‌عرض</option>
                  <option value="two-column">دو ستونه</option>
                </select>
              </div>
              <div className="space-y-2 max-h-[360px] overflow-y-auto">
                {editing.gallery.map((g, i) => (
                  <div key={g.id} className="flex items-center gap-2.5 rounded-xl border border-[#EEECE6] bg-[#F7F6F2] p-2">
                    <img src={resolveSafeImage(g.image)} alt={g.title} className="h-12 w-16 shrink-0 rounded-lg object-cover" />
                    <input
                      type="text"
                      value={g.title}
                      onChange={(e) => {
                        const list = [...editing.gallery];
                        list[i] = { ...list[i], title: e.target.value };
                        setEditing({ ...editing, gallery: list });
                      }}
                      className="min-w-0 flex-1 rounded-lg border border-[#DDD7CE] bg-white px-2.5 py-1.5 text-xs text-[#252525]"
                    />
                    <button type="button" onClick={() => moveGalleryItem(i, -1)} disabled={i === 0} className="p-1 text-[#77736D] disabled:opacity-25">
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => moveGalleryItem(i, 1)} disabled={i === editing.gallery.length - 1} className="p-1 text-[#77736D] disabled:opacity-25">
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing({ ...editing, gallery: editing.gallery.filter((_, idx) => idx !== i) })}
                      className="p-1 text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* All Free-Text Project Fields */}
          <div className="rounded-2xl border border-[#DDD7CE] bg-white p-6 lg:col-span-7 space-y-4">
            <h3 className="text-sm font-extrabold text-[#252525]">مشخصات و جزئیات کامل پروژه (تمام فیلدها متنی و آزاد)</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">عنوان پروژه</label>
                <input
                  type="text"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2.5 text-sm font-bold text-[#252525]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">نامک (URL Slug)</label>
                <input
                  type="text"
                  dir="ltr"
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 font-mono text-xs text-[#252525]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">زیرعنوان</label>
                <input
                  type="text"
                  value={editing.subtitle}
                  onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                  className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#252525]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">سال طراحی</label>
                <input
                  type="text"
                  value={editing.yearText}
                  onChange={(e) => setEditing({ ...editing, yearText: e.target.value })}
                  placeholder="مثلاً 1404 یا ۱۴۰۵"
                  className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#252525]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">متراژ</label>
                <input
                  type="text"
                  value={editing.areaText}
                  onChange={(e) => setEditing({ ...editing, areaText: e.target.value })}
                  placeholder="مثلاً 240 یا ۲۴۰ مترمربع"
                  className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#252525]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">دسته‌بندی</label>
                <input
                  type="text"
                  list="cms-cat-list"
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#252525]"
                />
                <datalist id="cms-cat-list">
                  {['طراحی داخلی مسکونی', 'طراحی آپارتمان مدرن', 'طراحی ویلای لوکس', 'طراحی آشپزخانه', 'طراحی اتاق خواب', 'طراحی فضاهای تجاری', 'طراحی رستوران و کافه', 'طراحی اداری'].map((x) => <option key={x} value={x} />)}
                </datalist>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">سبک طراحی</label>
                <input
                  type="text"
                  list="cms-style-list"
                  value={editing.style}
                  onChange={(e) => setEditing({ ...editing, style: e.target.value })}
                  className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#252525]"
                />
                <datalist id="cms-style-list">
                  {['مدرن لوکس', 'مینیمال گرم', 'نئومدرن', 'جاپاندی', 'اسکاندیناوی', 'دارک مدرن', 'مدیترانه‌ای', 'صنعتی مدرن'].map((x) => <option key={x} value={x} />)}
                </datalist>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">کاربری</label>
                <input
                  type="text"
                  value={editing.domain}
                  onChange={(e) => setEditing({ ...editing, domain: e.target.value })}
                  className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#252525]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">نوع فضا</label>
                <input
                  type="text"
                  value={editing.roomType}
                  onChange={(e) => setEditing({ ...editing, roomType: e.target.value })}
                  className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#252525]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">مدت زمان طراحی / اجرا</label>
                <input
                  type="text"
                  value={editing.durationText}
                  onChange={(e) => setEditing({ ...editing, durationText: e.target.value })}
                  className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#252525]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">کارفرما (اختیاری)</label>
                <input
                  type="text"
                  value={editing.clientName}
                  onChange={(e) => setEditing({ ...editing, clientName: e.target.value })}
                  className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#252525]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">معرفی کوتاه</label>
                <textarea rows={2} value={editing.shortDescription} onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })} className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs leading-6 text-[#252525]" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">کانسپت اصلی</label>
                <textarea rows={2} value={editing.concept} onChange={(e) => setEditing({ ...editing, concept: e.target.value })} className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs leading-6 text-[#252525]" />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">سازماندهی فضایی</label>
                <textarea rows={2} value={editing.spatialOrganization} onChange={(e) => setEditing({ ...editing, spatialOrganization: e.target.value })} className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs leading-6 text-[#252525]" />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">انتخاب متریال</label>
                <textarea rows={2} value={editing.materialSelection} onChange={(e) => setEditing({ ...editing, materialSelection: e.target.value })} className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs leading-6 text-[#252525]" />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">استراتژی نورپردازی</label>
                <textarea rows={2} value={editing.lightingStrategy} onChange={(e) => setEditing({ ...editing, lightingStrategy: e.target.value })} className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs leading-6 text-[#252525]" />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">انتخاب مبلمان</label>
                <textarea rows={2} value={editing.furnitureSelection} onChange={(e) => setEditing({ ...editing, furnitureSelection: e.target.value })} className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs leading-6 text-[#252525]" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">روانشناسی رنگ</label>
                <textarea rows={2} value={editing.colorPsychology} onChange={(e) => setEditing({ ...editing, colorPsychology: e.target.value })} className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs leading-6 text-[#252525]" />
              </div>
            </div>
          </div>
        </div>

        {/* Color Palette & Material/Texture Editor (Unified inside Add/Edit Project) */}
        <ProjectPaletteMaterialEditor
          palette={editing.palette || []}
          materialBoard={editing.materialBoard || []}
          onChangePalette={(next) => setEditing({ ...editing, palette: next })}
          onChangeMaterials={(next) => setEditing({ ...editing, materialBoard: next })}
          onToast={onToast}
        />

        {pickerTarget && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="max-h-[88vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-[#F7F6F2] p-5 shadow-2xl">
              <AdminMediaLibrary
                onToast={onToast}
                pickerMode
                onClosePicker={() => setPickerTarget(null)}
                onSelect={(url, alt) => {
                  if (pickerTarget === 'cover') {
                    setEditing({ ...editing, coverImage: url, coverAlt: editing.coverAlt || alt || editing.title });
                  } else {
                    setEditing({
                      ...editing,
                      gallery: [
                        ...editing.gallery,
                        { id: `r-${Date.now()}`, title: alt || `تصویر ${editing.gallery.length + 1}`, kind: 'زاویه دوم', image: url, camera: '35mm' },
                      ],
                    });
                  }
                  onToast('تصویر اضافه شد.');
                }}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  // === PROJECTS LIST VIEW ===
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DDD7CE] bg-white p-4">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77736D]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجوی پروژه..."
              className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] py-2 pr-9 pl-3 text-xs text-[#252525]"
            />
          </div>
          <input
            type="text"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            placeholder="فیلتر سال (مثلاً 1404)"
            className="w-36 rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 text-xs text-[#252525]"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | ProjectStatus)}
            className="rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 text-xs text-[#252525]"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="published">منتشرشده</option>
            <option value="draft">پیش‌نویس</option>
            <option value="archived">آرشیوشده</option>
          </select>
        </div>
        <button
          type="button"
          onClick={() => setEditing(createEmpty())}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#252525] px-4 py-2 text-xs font-bold text-[#F7F6F2] hover:bg-[#A58B68]"
        >
          <Plus className="h-4 w-4" /> افزودن پروژه جدید
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((p) => (
          <article key={p.id} className="flex flex-col overflow-hidden rounded-2xl border border-[#DDD7CE] bg-white">
            <div className="relative aspect-[16/10] bg-[#EEECE6]">
              <img src={resolveSafeImage(p.coverImage)} alt={p.title} className="h-full w-full object-cover" />
              <div className="absolute top-2.5 right-2.5 flex gap-1.5">
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${p.status === 'published' ? 'bg-emerald-600 text-white' : p.status === 'draft' ? 'bg-amber-500 text-white' : 'bg-[#252525] text-white'}`}>
                  {p.status === 'published' ? 'منتشر' : p.status === 'draft' ? 'پیش‌نویس' : 'آرشیو'}
                </span>
                {p.featured && (
                  <span className="rounded-full bg-[#A58B68] p-1 text-white" title="پروژه ویژه">
                    <Star className="h-3 w-3 fill-white" />
                  </span>
                )}
              </div>
            </div>
            <div className="flex flex-1 flex-col p-4">
              <h3 className="text-sm font-extrabold text-[#252525]">{p.title}</h3>
              <div className="mt-1 text-[11px] text-[#77736D]">
                {p.category} · سال {p.yearText} · {/^\d+([.,]\d+)?$/.test(String(p.areaText).trim()) ? `${p.areaText} م²` : p.areaText}
              </div>
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#EEECE6] pt-3">
                <button
                  type="button"
                  onClick={() => setEditing(JSON.parse(JSON.stringify(p)))}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#252525] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#A58B68]"
                >
                  <Edit3 className="h-3.5 w-3.5" /> ویرایش
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => duplicate(p)}
                    className="rounded-lg border border-[#DDD7CE] p-1.5 text-[#77736D] hover:text-[#252525]"
                    title="کپی"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await saveProject({ ...p, status: p.status === 'archived' ? 'draft' : 'archived' });
                      onToast(p.status === 'archived' ? 'از آرشیو خارج شد.' : 'پروژه آرشیو شد.');
                    }}
                    className="rounded-lg border border-[#DDD7CE] p-1.5 text-[#77736D] hover:text-[#252525]"
                    title="آرشیو"
                  >
                    <Archive className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(p)}
                    className="rounded-lg border border-[#DDD7CE] p-1.5 text-[#77736D] hover:border-red-400 hover:text-red-600"
                    title="حذف"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="حذف پروژه"
        description={`آیا از حذف دائمی پروژه «${confirmDelete?.title}» مطمئن هستید؟`}
        confirmLabel="حذف دائمی"
        danger
        onConfirm={async () => {
          if (!confirmDelete) return;
          const res = await removeProject(confirmDelete.id, confirmDelete.title);
          if (res.ok) onToast('پروژه حذف شد.');
          else onToast(res.error || 'خطا در حذف.', 'err');
          setConfirmDelete(null);
        }}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};
