import React, { useState, useEffect } from 'react';
import {
  FileText,
  Plus,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Save,
  Monitor,
  Smartphone,
  Image as ImageIcon,
  CheckCircle2,
  Globe,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { SECTION_TYPE_LABELS, type CmsPage, type CmsSection, type CmsSectionType } from '../../types/cms';
import { resolveSafeImage } from '../../utils/resolveImage';
import { AdminMediaLibrary } from './AdminMediaLibrary';
import { ConfirmDialog } from '../ConfirmDialog';

interface AdminPagesEditorProps {
  onToast: (msg: string, type?: 'ok' | 'err') => void;
  initialPageId?: string;
}

export const AdminPagesEditor: React.FC<AdminPagesEditorProps> = ({ onToast, initialPageId }) => {
  const { pages, savePage } = useCms();
  const [selectedPageId, setSelectedPageId] = useState<string>(initialPageId || pages[0]?.id || '');
  const [draft, setDraft] = useState<CmsPage | null>(null);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showAddType, setShowAddType] = useState(false);
  const [previewMode, setPreviewMode] = useState<'none' | 'desktop' | 'mobile'>('none');
  const [mediaPickerTarget, setMediaPickerTarget] = useState<'og' | 'section' | 'mobile' | null>(null);
  const [confirmRemoveSec, setConfirmRemoveSec] = useState<CmsSection | null>(null);

  useEffect(() => {
    const found = pages.find((p) => p.id === selectedPageId) || pages[0];
    if (found) {
      setDraft(JSON.parse(JSON.stringify(found)));
      setActiveSectionId(found.sections[0]?.id ?? null);
      setDirty(false);
    }
  }, [selectedPageId, pages]);

  useEffect(() => {
    if (initialPageId && initialPageId !== selectedPageId) {
      setSelectedPageId(initialPageId);
    }
  }, [initialPageId]);

  if (!draft) return null;

  const activeSection = draft.sections.find((s) => s.id === activeSectionId) || null;

  const patchDraft = (fn: (p: CmsPage) => CmsPage) => {
    setDraft((prev) => (prev ? fn(prev) : prev));
    setDirty(true);
  };

  const patchSection = (id: string, patch: Partial<CmsSection>) => {
    patchDraft((p) => ({
      ...p,
      sections: p.sections.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.sections.length) return;
    patchDraft((p) => {
      const list = [...p.sections];
      const [item] = list.splice(idx, 1);
      list.splice(target, 0, item);
      return { ...p, sections: list };
    });
  };

  const duplicateSection = (sec: CmsSection) => {
    const copy: CmsSection = {
      ...JSON.parse(JSON.stringify(sec)),
      id: `sec-${Date.now()}`,
      label: `${sec.label} (کپی)`,
    };
    patchDraft((p) => ({ ...p, sections: [...p.sections, copy] }));
    setActiveSectionId(copy.id);
    onToast('سکشن کپی شد. پس از ویرایش ذخیره کنید.');
  };

  const addSection = (type: CmsSectionType) => {
    const sec: CmsSection = {
      id: `sec-${Date.now()}`,
      type,
      label: SECTION_TYPE_LABELS[type],
      enabled: true,
      background: 'dark',
      heading: 'عنوان بخش جدید',
      subheading: 'توضیح کوتاه این بخش را اینجا بنویسید.',
    };
    patchDraft((p) => ({ ...p, sections: [...p.sections, sec] }));
    setActiveSectionId(sec.id);
    setShowAddType(false);
  };

  const handleSave = async (statusOverride?: 'draft' | 'published') => {
    setSaving(true);
    const nextPage: CmsPage = {
      ...draft,
      status: statusOverride ?? draft.status,
    };
    const res = await savePage(nextPage);
    setSaving(false);
    if (res.ok) {
      setDraft(nextPage);
      setDirty(false);
      onToast(nextPage.status === 'published' ? `صفحه «${nextPage.title}» منتشر شد.` : 'پیش‌نویس صفحه ذخیره شد.');
    } else {
      onToast(res.error || 'خطا در ذخیره صفحه.', 'err');
    }
  };

  return (
    <div className="space-y-5">
      {/* Page Selector Pills & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DDD7CE] bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          {pages.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedPageId(p.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                p.id === selectedPageId
                  ? 'bg-[#252525] text-[#F7F6F2]'
                  : 'bg-[#F7F6F2] text-[#77736D] hover:text-[#252525]'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>{p.title}</span>
              {p.status === 'draft' && (
                <span className="h-2 w-2 rounded-full bg-amber-500" title="پیش‌نویس" />
              )}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {dirty && (
            <span className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-700">
              تغییرات ذخیره‌نشده
            </span>
          )}
          <div className="inline-flex rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] p-0.5">
            <button
              type="button"
              onClick={() => setPreviewMode(previewMode === 'desktop' ? 'none' : 'desktop')}
              className={`rounded-lg px-2.5 py-1.5 text-xs ${previewMode === 'desktop' ? 'bg-white text-[#252525] shadow-sm' : 'text-[#77736D]'}`}
              title="پیش‌نمایش دسکتاپ"
            >
              <Monitor className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode(previewMode === 'mobile' ? 'none' : 'mobile')}
              className={`rounded-lg px-2.5 py-1.5 text-xs ${previewMode === 'mobile' ? 'bg-white text-[#252525] shadow-sm' : 'text-[#77736D]'}`}
              title="پیش‌نمایش موبایل"
            >
              <Smartphone className="h-4 w-4" />
            </button>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('draft')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9BBA7] bg-white px-3.5 py-2 text-xs font-bold text-[#252525] hover:border-[#A58B68]"
          >
            <Save className="h-3.5 w-3.5" /> پیش‌نویس
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('published')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#A58B68] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#252525]"
          >
            <CheckCircle2 className="h-3.5 w-3.5" /> {saving ? 'در حال ذخیره...' : 'انتشار صفحه'}
          </button>
        </div>
      </div>

      {/* Live Preview Panel */}
      {previewMode !== 'none' && (
        <div className="rounded-2xl border border-[#C9BBA7] bg-[#EEECE6] p-4">
          <div className="mb-3 flex items-center justify-between text-xs font-bold text-[#252525]">
            <span>پیش‌نمایش ساختار صفحه «{draft.title}» ({previewMode === 'mobile' ? 'موبایل 390px' : 'دسکتاپ'})</span>
            <button type="button" onClick={() => setPreviewMode('none')} className="text-[#A58B68] hover:underline">
              بستن پیش‌نمایش
            </button>
          </div>
          <div
            className={`mx-auto overflow-hidden rounded-xl border border-[#DDD7CE] bg-[#17191C] text-[#F3F0E9] shadow-lg ${
              previewMode === 'mobile' ? 'max-w-[390px]' : 'w-full'
            }`}
          >
            {draft.sections.filter((s) => s.enabled).map((s) => (
              <div
                key={s.id}
                className={`border-b border-white/10 p-6 ${
                  s.background === 'ivory' || s.background === 'ivory-warm'
                    ? 'bg-[#F3F0E9] text-[#17191C]'
                    : s.background === 'deep'
                    ? 'bg-[#141619] text-[#F3F0E9]'
                    : 'bg-[#17191C] text-[#F3F0E9]'
                }`}
              >
                <div className="grid items-center gap-4 md:grid-cols-12">
                  <div className={s.image ? 'md:col-span-7' : 'md:col-span-12'}>
                    {s.eyebrow && <div className="font-mono text-[10px] text-[#C5A16B]">{s.eyebrow}</div>}
                    <h4 className="mt-1 text-lg font-black">
                      {s.heading} {s.headingHighlight && <span className="text-[#C5A16B]">{s.headingHighlight}</span>}
                    </h4>
                    {s.subheading && <p className="mt-1 text-xs opacity-75">{s.subheading}</p>}
                    {s.ctaLabel && (
                      <span className="mt-3 inline-block rounded-full bg-[#C5A16B] px-4 py-1.5 text-[10px] font-bold text-[#17191C]">
                        {s.ctaLabel}
                      </span>
                    )}
                  </div>
                  {s.image && (
                    <div className="md:col-span-5">
                      <img src={resolveSafeImage(s.image)} alt={s.imageAlt || ''} className="aspect-[16/10] w-full rounded-lg object-cover" />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Two-Column Section Builder */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Sections List */}
        <aside className="space-y-3 rounded-2xl border border-[#DDD7CE] bg-white p-4 lg:col-span-4 h-fit">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#252525]">سکشن‌های صفحه ({draft.sections.length})</h3>
            <button
              type="button"
              onClick={() => setShowAddType((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg bg-[#252525] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#A58B68]"
            >
              <Plus className="h-3.5 w-3.5" /> افزودن
            </button>
          </div>

          {showAddType && (
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] p-2.5">
              {(Object.keys(SECTION_TYPE_LABELS) as CmsSectionType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => addSection(t)}
                  className="rounded-lg bg-white px-2.5 py-2 text-[11px] font-semibold text-[#252525] border border-[#EEECE6] hover:border-[#A58B68]"
                >
                  + {SECTION_TYPE_LABELS[t]}
                </button>
              ))}
            </div>
          )}

          <div className="space-y-2">
            {draft.sections.map((sec, idx) => {
              const active = sec.id === activeSectionId;
              return (
                <div
                  key={sec.id}
                  onClick={() => setActiveSectionId(sec.id)}
                  className={`cursor-pointer rounded-xl border p-3 transition ${
                    active ? 'border-[#A58B68] bg-[#FFFBF4]' : 'border-[#EEECE6] bg-[#F7F6F2] hover:border-[#C9BBA7]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-[#252525]">
                        {sec.label}
                      </div>
                      <div className="text-[10px] text-[#77736D]">{SECTION_TYPE_LABELS[sec.type]}</div>
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          patchSection(sec.id, { enabled: !sec.enabled });
                        }}
                        className="rounded p-1 text-[#77736D] hover:text-[#252525]"
                        title={sec.enabled ? 'مخفی کردن' : 'نمایش دادن'}
                      >
                        {sec.enabled ? <Eye className="h-3.5 w-3.5 text-emerald-700" /> : <EyeOff className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSection(idx, -1);
                        }}
                        className="rounded p-1 text-[#77736D] hover:text-[#252525] disabled:opacity-25"
                        title="بالا"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === draft.sections.length - 1}
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSection(idx, 1);
                        }}
                        className="rounded p-1 text-[#77736D] hover:text-[#252525] disabled:opacity-25"
                        title="پایین"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          duplicateSection(sec);
                        }}
                        className="rounded p-1 text-[#77736D] hover:text-[#252525]"
                        title="کپی"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmRemoveSec(sec);
                        }}
                        className="rounded p-1 text-[#77736D] hover:text-red-600"
                        title="حذف"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Page SEO quick editor */}
          <div className="mt-4 space-y-3 border-t border-[#EEECE6] pt-4">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#252525]">
              <Globe className="h-3.5 w-3.5 text-[#A58B68]" /> سئوی صفحه «{draft.title}»
            </div>
            <input
              type="text"
              value={draft.seoTitle}
              onChange={(e) => patchDraft((p) => ({ ...p, seoTitle: e.target.value }))}
              placeholder="عنوان سئو (Title)"
              className="w-full rounded-lg border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 text-xs text-[#252525]"
            />
            <textarea
              rows={2}
              value={draft.seoDescription}
              onChange={(e) => patchDraft((p) => ({ ...p, seoDescription: e.target.value }))}
              placeholder="توضیحات متا (Meta Description)"
              className="w-full rounded-lg border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 text-xs text-[#252525]"
            />
            <div className="flex items-center gap-2">
              <input
                type="text"
                dir="ltr"
                value={draft.ogImage}
                onChange={(e) => patchDraft((p) => ({ ...p, ogImage: e.target.value }))}
                placeholder="تصویر اشتراک‌گذاری (OG Image)"
                className="flex-1 rounded-lg border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-1.5 font-mono text-[10px] text-[#252525]"
              />
              <button
                type="button"
                onClick={() => setMediaPickerTarget('og')}
                className="rounded-lg border border-[#C9BBA7] px-2.5 py-1.5 text-[11px] font-bold text-[#252525]"
              >
                انتخاب
              </button>
            </div>
          </div>
        </aside>

        {/* Active Section Structured Editor */}
        <section className="rounded-2xl border border-[#DDD7CE] bg-white p-6 lg:col-span-8">
          {!activeSection ? (
            <div className="py-16 text-center text-xs text-[#77736D]">
              یک سکشن از لیست سمت راست انتخاب کنید تا متن، تصاویر و دکمه‌های آن را ویرایش کنید.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEECE6] pb-3">
                <div>
                  <span className="font-mono text-[10px] font-bold text-[#A58B68]">
                    {SECTION_TYPE_LABELS[activeSection.type]}
                  </span>
                  <h3 className="text-base font-extrabold text-[#252525]">{activeSection.label}</h3>
                </div>
                <select
                  value={activeSection.background}
                  onChange={(e) =>
                    patchSection(activeSection.id, {
                      background: e.target.value as CmsSection['background'],
                    })
                  }
                  className="rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-1.5 text-xs font-semibold text-[#252525]"
                >
                  <option value="dark">پس‌زمینه ذغالی (#17191C)</option>
                  <option value="deep">پس‌زمینه تیره عمیق (#141619)</option>
                  <option value="ivory">پس‌زمینه عاجی (#F3F0E9)</option>
                  <option value="ivory-warm">پس‌زمینه کرم گرم</option>
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">نام داخلی سکشن</label>
                  <input
                    type="text"
                    value={activeSection.label}
                    onChange={(e) => patchSection(activeSection.id, { label: e.target.value })}
                    className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#252525]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">برچسب بالای تیتر (Eyebrow)</label>
                  <input
                    type="text"
                    value={activeSection.eyebrow || ''}
                    onChange={(e) => patchSection(activeSection.id, { eyebrow: e.target.value })}
                    className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#252525]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">تیتر اصلی</label>
                  <input
                    type="text"
                    value={activeSection.heading}
                    onChange={(e) => patchSection(activeSection.id, { heading: e.target.value })}
                    className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-sm font-bold text-[#252525]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">بخش طلایی تیتر (Highlight)</label>
                  <input
                    type="text"
                    value={activeSection.headingHighlight || ''}
                    onChange={(e) => patchSection(activeSection.id, { headingHighlight: e.target.value })}
                    className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#252525]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">زیرتیتر / توضیح کوتاه</label>
                  <textarea
                    rows={2}
                    value={activeSection.subheading || ''}
                    onChange={(e) => patchSection(activeSection.id, { subheading: e.target.value })}
                    className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs leading-6 text-[#252525]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">متن بدنه سکشن</label>
                  <textarea
                    rows={3}
                    value={activeSection.body || ''}
                    onChange={(e) => patchSection(activeSection.id, { body: e.target.value })}
                    className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs leading-6 text-[#252525]"
                  />
                </div>

                {/* Image Controls */}
                <div className="rounded-xl border border-[#EEECE6] bg-[#F7F6F2] p-3.5 sm:col-span-2">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#252525]">
                      <ImageIcon className="h-3.5 w-3.5 text-[#A58B68]" /> تصویر سکشن (دسکتاپ و موبایل)
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setMediaPickerTarget('section')}
                        className="rounded-lg bg-[#252525] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#A58B68]"
                      >
                        انتخاب از رسانه
                      </button>
                      <button
                        type="button"
                        onClick={() => setMediaPickerTarget('mobile')}
                        className="rounded-lg border border-[#C9BBA7] bg-white px-3 py-1 text-[11px] font-bold text-[#252525]"
                      >
                        نسخه موبایل
                      </button>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={activeSection.image || ''}
                      onChange={(e) => patchSection(activeSection.id, { image: e.target.value })}
                      placeholder="مسیر تصویر دسکتاپ..."
                      className="rounded-lg border border-[#DDD7CE] bg-white px-3 py-1.5 font-mono text-[11px] text-[#252525]"
                    />
                    <input
                      type="text"
                      value={activeSection.imageAlt || ''}
                      onChange={(e) => patchSection(activeSection.id, { imageAlt: e.target.value })}
                      placeholder="متن جایگزین (Alt Text)"
                      className="rounded-lg border border-[#DDD7CE] bg-white px-3 py-1.5 text-xs text-[#252525]"
                    />
                  </div>
                  {activeSection.image && (
                    <img
                      src={resolveSafeImage(activeSection.image)}
                      alt={activeSection.imageAlt || ''}
                      className="mt-3 max-h-44 w-full rounded-lg object-cover border border-[#DDD7CE]"
                    />
                  )}
                </div>

                {/* CTAs */}
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">متن دکمه اصلی</label>
                  <input
                    type="text"
                    value={activeSection.ctaLabel || ''}
                    onChange={(e) => patchSection(activeSection.id, { ctaLabel: e.target.value })}
                    className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#252525]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">لینک دکمه اصلی</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={activeSection.ctaLink || ''}
                    onChange={(e) => patchSection(activeSection.id, { ctaLink: e.target.value })}
                    placeholder="/projects"
                    className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 font-mono text-xs text-[#252525]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">متن دکمه دوم</label>
                  <input
                    type="text"
                    value={activeSection.secondaryCtaLabel || ''}
                    onChange={(e) => patchSection(activeSection.id, { secondaryCtaLabel: e.target.value })}
                    className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#252525]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">لینک دکمه دوم</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={activeSection.secondaryCtaLink || ''}
                    onChange={(e) => patchSection(activeSection.id, { secondaryCtaLink: e.target.value })}
                    placeholder="/about-contact"
                    className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 font-mono text-xs text-[#252525]"
                  />
                </div>
              </div>

              {/* Section Sub-Items (Hero Slides, Services, Stats, etc.) */}
              {activeSection.items && activeSection.items.length > 0 && (
                <div className="space-y-3 border-t border-[#EEECE6] pt-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-extrabold text-[#252525]">آیتم‌های این سکشن ({activeSection.items.length})</h4>
                    <button
                      type="button"
                      onClick={() =>
                        patchSection(activeSection.id, {
                          items: [
                            ...(activeSection.items || []),
                            { id: `item-${Date.now()}`, title: 'آیتم جدید', description: '' },
                          ],
                        })
                      }
                      className="text-xs font-bold text-[#A58B68] hover:underline"
                    >
                      + افزودن آیتم
                    </button>
                  </div>
                  <div className="space-y-2.5 max-h-[380px] overflow-y-auto pl-1">
                    {activeSection.items.map((item, i) => (
                      <div key={item.id} className="rounded-xl border border-[#EEECE6] bg-[#F7F6F2] p-3">
                        <div className="grid gap-2 sm:grid-cols-12">
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) => {
                              const next = [...(activeSection.items || [])];
                              next[i] = { ...next[i], title: e.target.value };
                              patchSection(activeSection.id, { items: next });
                            }}
                            placeholder="عنوان"
                            className="sm:col-span-5 rounded-lg border border-[#DDD7CE] bg-white px-2.5 py-1.5 text-xs text-[#252525]"
                          />
                          <input
                            type="text"
                            value={item.description || item.subtitle || ''}
                            onChange={(e) => {
                              const next = [...(activeSection.items || [])];
                              next[i] = { ...next[i], description: e.target.value };
                              patchSection(activeSection.id, { items: next });
                            }}
                            placeholder="توضیح کوتاه"
                            className="sm:col-span-6 rounded-lg border border-[#DDD7CE] bg-white px-2.5 py-1.5 text-xs text-[#252525]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              patchSection(activeSection.id, {
                                items: (activeSection.items || []).filter((_, idx) => idx !== i),
                              });
                            }}
                            className="sm:col-span-1 flex items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                          {item.image !== undefined && (
                            <input
                              type="text"
                              dir="ltr"
                              value={item.image}
                              onChange={(e) => {
                                const next = [...(activeSection.items || [])];
                                next[i] = { ...next[i], image: e.target.value };
                                patchSection(activeSection.id, { items: next });
                              }}
                              placeholder="مسیر تصویر آیتم..."
                              className="sm:col-span-12 rounded-lg border border-[#DDD7CE] bg-white px-2.5 py-1.5 font-mono text-[10px] text-[#77736D]"
                            />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Media Picker Modal */}
      {mediaPickerTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="max-h-[88vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-[#F7F6F2] p-5 shadow-2xl">
            <AdminMediaLibrary
              onToast={onToast}
              pickerMode
              onClosePicker={() => setMediaPickerTarget(null)}
              onSelect={(url, alt) => {
                if (mediaPickerTarget === 'og') {
                  patchDraft((p) => ({ ...p, ogImage: url }));
                } else if (mediaPickerTarget === 'mobile' && activeSection) {
                  patchSection(activeSection.id, { imageMobile: url });
                } else if (activeSection) {
                  patchSection(activeSection.id, { image: url, imageAlt: activeSection.imageAlt || alt || '' });
                }
                onToast('تصویر انتخاب شد.');
              }}
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmRemoveSec)}
        title="حذف سکشن"
        description={`آیا از حذف سکشن «${confirmRemoveSec?.label}» از صفحه «${draft.title}» مطمئن هستید؟`}
        confirmLabel="حذف"
        danger
        onConfirm={() => {
          if (confirmRemoveSec) {
            patchDraft((p) => ({
              ...p,
              sections: p.sections.filter((s) => s.id !== confirmRemoveSec.id),
            }));
            if (activeSectionId === confirmRemoveSec.id) setActiveSectionId(null);
          }
          setConfirmRemoveSec(null);
        }}
        onCancel={() => setConfirmRemoveSec(null)}
      />
    </div>
  );
};
