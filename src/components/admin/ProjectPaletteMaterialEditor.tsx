import React, { useState, useRef } from 'react';
import {
  Palette,
  Layers,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Upload,
  Image as ImageIcon,
  X,
  Copy,
  Check,
  Sparkles,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { supabase } from '../../lib/supabase';
import { resolveSafeImage } from '../../utils/resolveImage';
import { convertFileToWebp, saveWebpToLocalGitFolder } from '../../utils/imageToWebp';
import type { ColorSwatch, MaterialItem } from '../../types/studio';
import type { CmsMediaItem } from '../../types/cms';
import { AdminMediaLibrary } from './AdminMediaLibrary';

const PROJECT_PALETTE_PRESETS: { name: string; swatches: ColorSwatch[] }[] = [
  {
    name: 'مینیمال گرم / جپندی',
    swatches: [
      { name: 'کرم عاجی مات', role: 'کابینت و دیوار اصلی', hex: '#EBE6DE' },
      { name: 'سنگ تراورتن گرم', role: 'صفحه و کف', hex: '#D4C9BC' },
      { name: 'بلوط عسلی', role: 'چوب و قفسه‌ها', hex: '#99856E' },
      { name: 'برنز گرم', role: 'جزئیات فلزی', hex: '#715338' },
    ],
  },
  {
    name: 'صنعتی دودی و چوب',
    swatches: [
      { name: 'ذغالی مات', role: 'سقف و سازه', hex: '#1E1D1C' },
      { name: 'میکروسمنت طوسی', role: 'دیوار و کف', hex: '#A6A29B' },
      { name: 'خاکستری دودی', role: 'کابینت‌ها', hex: '#59534E' },
      { name: 'چوب ترمو طبیعی', role: 'کانتر و نما', hex: '#8D7D6C' },
    ],
  },
  {
    name: 'نئوکلاسیک عاجی و گردویی',
    swatches: [
      { name: 'سفید عاجی پتینه', role: 'کابینت‌های شیکر', hex: '#E7E3DB' },
      { name: 'کلکته طلایی', role: 'بین‌کابینتی', hex: '#CFC6BA' },
      { name: 'گردوی تیره', role: 'قاب و کافی‌بار', hex: '#6C4E3B' },
      { name: 'برنز آنتیک', role: 'دستگیره و یراق', hex: '#765A42' },
    ],
  },
];

const MATERIAL_CATEGORIES = [
  'کابینت و چوب',
  'دیوار',
  'کف',
  'سنگ',
  'پارچه و مبلمان',
  'نورپردازی و فلز',
];

function isValidHex(val?: string): boolean {
  return Boolean(val && /^#[0-9A-Fa-f]{6}$/.test(val.trim()));
}

interface ProjectPaletteMaterialEditorProps {
  palette: ColorSwatch[];
  materialBoard: MaterialItem[];
  onChangePalette: (next: ColorSwatch[]) => void;
  onChangeMaterials: (next: MaterialItem[]) => void;
  onToast: (msg: string, type?: 'ok' | 'err') => void;
  /** Optional preview bar copy action */
  showPresets?: boolean;
}

export const ProjectPaletteMaterialEditor: React.FC<ProjectPaletteMaterialEditorProps> = ({
  palette,
  materialBoard,
  onChangePalette,
  onChangeMaterials,
  onToast,
  showPresets = true,
}) => {
  const { saveMedia, userEmail } = useCms();
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [pickerMatIdx, setPickerMatIdx] = useState<number | null>(null);
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const pendingUploadIdxRef = useRef<number | null>(null);

  const copyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      setTimeout(() => setCopiedHex(null), 1500);
      onToast(`کد رنگ ${hex} کپی شد.`);
    } catch {
      onToast('امکان کپی خودکار وجود نداشت.', 'err');
    }
  };

  const movePalette = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= palette.length) return;
    const next = [...palette];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    onChangePalette(next);
  };

  const moveMaterial = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= materialBoard.length) return;
    const next = [...materialBoard];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    onChangeMaterials(next);
  };

  const updateMaterial = (idx: number, patch: Partial<MaterialItem>) => {
    const next = [...materialBoard];
    next[idx] = { ...next[idx], ...patch };
    onChangeMaterials(next);
  };

  const triggerUploadForRow = (idx: number) => {
    pendingUploadIdxRef.current = idx;
    uploadInputRef.current?.click();
  };

  const handleTextureUpload = async (files: FileList | null) => {
    const idx = pendingUploadIdxRef.current;
    if (!files || files.length === 0 || idx === null || !materialBoard[idx]) return;
    const file = files[0];
    setUploadingIdx(idx);
    try {
      const result = await convertFileToWebp(file, { quality: 0.85, maxWidth: 900 });
      let finalUrl = result.dataUrl;
      let storagePath = `materials/${Date.now()}-${result.filename}`;

      const localSaved = await saveWebpToLocalGitFolder('materials', result.filename, result.dataUrl);
      if (localSaved.ok && localSaved.url) {
        finalUrl = localSaved.url;
        storagePath = localSaved.url.replace(/^\.\//, '');
      } else if (supabase && userEmail) {
        const { error } = await supabase.storage
          .from('studio-media')
          .upload(storagePath, result.blob, { contentType: 'image/webp', upsert: true });
        if (!error) {
          const { data } = supabase.storage.from('studio-media').getPublicUrl(storagePath);
          finalUrl = data.publicUrl;
        }
      }

      const rawLabel = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      const mediaItem: CmsMediaItem = {
        id: `mat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        filename: result.filename,
        storagePath,
        publicUrl: finalUrl,
        mimeType: 'image/webp',
        sizeBytes: result.webpBytes,
        width: result.width,
        height: result.height,
        altText: materialBoard[idx].name || rawLabel,
        caption: `تکسچر متریال — ${materialBoard[idx].name || rawLabel}`,
        folder: 'materials',
        uploadedBy: userEmail || 'local',
        createdAt: new Date().toISOString(),
      };
      await saveMedia(mediaItem);

      updateMaterial(idx, {
        image: finalUrl,
        name:
          !materialBoard[idx].name || materialBoard[idx].name === 'متریال جدید'
            ? rawLabel
            : materialBoard[idx].name,
      });
      onToast('تصویر تکسچر با فرمت سبک WebP آپلود و متصل شد.');
    } catch {
      onToast('خطا در تبدیل یا آپلود تصویر تکسچر.', 'err');
    } finally {
      setUploadingIdx(null);
      pendingUploadIdxRef.current = null;
      if (uploadInputRef.current) uploadInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-5">
      <input
        ref={uploadInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleTextureUpload(e.target.files)}
      />

      {/* === 1. COLOR PALETTE SECTION === */}
      <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#252525]">
              <Palette className="h-4 w-4 text-[#A58B68]" />
              پالت رنگی پروژه ({palette.length})
            </h3>
            <p className="mt-0.5 text-[11px] text-[#77736D]">
              رنگ‌های اصلی پروژه را اضافه، جابه‌جا یا حذف کنید.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChangePalette([
                ...palette,
                { name: 'رنگ جدید', role: 'کاربرد رنگ', hex: '#C5A16B' },
              ])
            }
            className="inline-flex items-center gap-1 rounded-xl bg-[#252525] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#A58B68]"
          >
            <Plus className="h-3.5 w-3.5" /> افزودن رنگ
          </button>
        </div>

        {/* Live Color Harmony Bar */}
        {palette.length > 0 && (
          <div className="flex h-9 w-full overflow-hidden rounded-xl border border-[#DDD7CE]">
            {palette.map((sw, idx) => (
              <button
                key={`${sw.hex}-${idx}`}
                type="button"
                onClick={() => copyHex(sw.hex)}
                title={`کپی ${sw.hex} — ${sw.name}`}
                className="flex-1 transition-all hover:flex-[1.5]"
                style={{ backgroundColor: isValidHex(sw.hex) ? sw.hex : '#CCCCCC' }}
              />
            ))}
          </div>
        )}

        {/* Quick Palette Presets */}
        {showPresets && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#77736D]">
              <Sparkles className="h-3 w-3 text-[#A58B68]" /> پالت آماده:
            </span>
            {PROJECT_PALETTE_PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => {
                  onChangePalette(JSON.parse(JSON.stringify(preset.swatches)));
                  onToast(`پالت «${preset.name}» بارگذاری شد؛ برای ثبت نهایی ذخیره کنید.`);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-2.5 py-1.5 text-[11px] font-semibold text-[#252525] transition hover:border-[#A58B68]"
              >
                <span className="flex -space-x-1 space-x-reverse">
                  {preset.swatches.map((s) => (
                    <span
                      key={s.hex}
                      className="h-3 w-3 rounded-full border border-white"
                      style={{ backgroundColor: s.hex }}
                    />
                  ))}
                </span>
                <span>{preset.name}</span>
              </button>
            ))}
          </div>
        )}

        {palette.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DDD7CE] bg-[#F7F6F2] p-5 text-center text-xs text-[#77736D]">
            هنوز رنگی اضافه نشده است. روی «افزودن رنگ» یا یکی از پالت‌های آماده کلیک کنید.
          </div>
        ) : (
          <div className="space-y-2.5">
            {palette.map((sw, idx) => (
              <div
                key={idx}
                className="grid items-center gap-2.5 rounded-xl border border-[#EEECE6] bg-[#F7F6F2] p-3 sm:grid-cols-12"
              >
                <div className="flex items-center gap-2 sm:col-span-3">
                  <input
                    type="color"
                    value={isValidHex(sw.hex) ? sw.hex : '#C5A16B'}
                    onChange={(e) => {
                      const next = [...palette];
                      next[idx] = { ...next[idx], hex: e.target.value.toUpperCase() };
                      onChangePalette(next);
                    }}
                    className="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-[#DDD7CE] bg-transparent"
                    aria-label={`انتخاب رنگ ${sw.name}`}
                  />
                  <input
                    type="text"
                    dir="ltr"
                    value={sw.hex}
                    onChange={(e) => {
                      const next = [...palette];
                      next[idx] = { ...next[idx], hex: e.target.value };
                      onChangePalette(next);
                    }}
                    className="min-w-0 flex-1 rounded-lg border border-[#DDD7CE] bg-white px-2 py-1.5 text-left font-mono text-[11px] font-semibold text-[#252525]"
                  />
                </div>
                <input
                  type="text"
                  value={sw.name}
                  onChange={(e) => {
                    const next = [...palette];
                    next[idx] = { ...next[idx], name: e.target.value };
                    onChangePalette(next);
                  }}
                  placeholder="نام رنگ"
                  className="rounded-lg border border-[#DDD7CE] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#252525] sm:col-span-4"
                />
                <input
                  type="text"
                  value={sw.role}
                  onChange={(e) => {
                    const next = [...palette];
                    next[idx] = { ...next[idx], role: e.target.value };
                    onChangePalette(next);
                  }}
                  placeholder="کاربرد (مثلاً کابینت)"
                  className="rounded-lg border border-[#DDD7CE] bg-white px-2.5 py-1.5 text-xs text-[#252525] sm:col-span-3"
                />
                <div className="flex items-center justify-end gap-0.5 sm:col-span-2">
                  <button
                    type="button"
                    onClick={() => copyHex(sw.hex)}
                    className="rounded p-1 text-[#77736D] hover:text-[#252525]"
                    title="کپی کد HEX"
                  >
                    {copiedHex === sw.hex ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => movePalette(idx, -1)}
                    className="rounded p-1 text-[#77736D] hover:text-[#252525] disabled:opacity-25"
                    title="بالا"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === palette.length - 1}
                    onClick={() => movePalette(idx, 1)}
                    className="rounded p-1 text-[#77736D] hover:text-[#252525] disabled:opacity-25"
                    title="پایین"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangePalette(palette.filter((_, i) => i !== idx))}
                    className="rounded p-1 text-red-500 hover:bg-red-50"
                    title="حذف رنگ"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* === 2. MATERIAL & TEXTURE BOARD SECTION === */}
      <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#252525]">
              <Layers className="h-4 w-4 text-[#A58B68]" />
              متریال‌بورد و تکسچرهای پروژه ({materialBoard.length})
            </h3>
            <p className="mt-0.5 text-[11px] text-[#77736D]">
              برای هر متریال می‌توانید تصویر تکسچر (WebP) بگذارید و به‌جای کد رنگ، نوع/کد متریال را به‌صورت متنی وارد کنید.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChangeMaterials([
                ...materialBoard,
                {
                  name: 'متریال جدید',
                  category: 'کابینت و چوب',
                  materialType: '',
                  finish: 'مات',
                  hex: '#D4C9BC',
                  image: '',
                  note: '',
                },
              ])
            }
            className="inline-flex items-center gap-1 rounded-xl bg-[#A58B68] px-3.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#252525]"
          >
            <Plus className="h-3.5 w-3.5" /> افزودن متریال / تکسچر
          </button>
        </div>

        <datalist id="cms-material-category-list">
          {MATERIAL_CATEGORIES.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>

        {materialBoard.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DDD7CE] bg-[#F7F6F2] p-6 text-center text-xs text-[#77736D]">
            هنوز متریال یا تکسچری برای این پروژه ثبت نشده است. روی «افزودن متریال / تکسچر» کلیک کنید.
          </div>
        ) : (
          <div className="space-y-3">
            {materialBoard.map((m, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] p-3.5 space-y-3"
              >
                <div className="flex flex-col gap-3 sm:flex-row">
                  {/* Texture Preview & Picker */}
                  <div className="flex shrink-0 flex-row items-center gap-2 sm:w-32 sm:flex-col sm:items-stretch">
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#C9BBA7] bg-white sm:h-24 sm:w-full">
                      {m.image ? (
                        <>
                          <img
                            src={resolveSafeImage(m.image)}
                            alt={m.name}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => updateMaterial(idx, { image: '' })}
                            title="حذف تصویر تکسچر"
                            className="absolute top-1 left-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/65 text-white hover:bg-red-600"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </>
                      ) : (
                        <div
                          className="flex h-full w-full flex-col items-center justify-center gap-1 text-[10px] font-medium text-[#252525]/70"
                          style={{ backgroundColor: isValidHex(m.hex) ? m.hex : '#E8E3DC' }}
                        >
                          <ImageIcon className="h-4 w-4 opacity-60" />
                          <span className="rounded bg-white/75 px-1.5 py-0.5 text-[9px]">بدون تکسچر</span>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col gap-1.5">
                      <button
                        type="button"
                        disabled={uploadingIdx === idx}
                        onClick={() => triggerUploadForRow(idx)}
                        className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#252525] px-2 py-1.5 text-[10px] font-bold text-white transition hover:bg-[#A58B68] disabled:opacity-50"
                      >
                        <Upload className="h-3 w-3" />
                        <span>{uploadingIdx === idx ? 'در حال آپلود...' : 'آپلود WebP'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPickerMatIdx(idx)}
                        className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#C9BBA7] bg-white px-2 py-1.5 text-[10px] font-bold text-[#252525] transition hover:border-[#A58B68]"
                      >
                        <ImageIcon className="h-3 w-3 text-[#A58B68]" />
                        <span>از رسانه</span>
                      </button>
                    </div>
                  </div>

                  {/* Text Fields */}
                  <div className="grid min-w-0 flex-1 gap-2.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold text-[#77736D]">نام متریال</label>
                      <input
                        type="text"
                        value={m.name}
                        onChange={(e) => updateMaterial(idx, { name: e.target.value })}
                        placeholder="مثلاً: ام دی اف پاک چوب کد ۹۹۵۶"
                        className="w-full rounded-lg border border-[#DDD7CE] bg-white px-2.5 py-1.5 text-xs font-bold text-[#252525]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold text-[#A58B68]">
                        نوع / کد متریال (به‌جای کد رنگ نمایش داده می‌شود)
                      </label>
                      <input
                        type="text"
                        value={m.materialType || ''}
                        onChange={(e) => updateMaterial(idx, { materialType: e.target.value })}
                        placeholder="مثلاً: ام دی اف طرح چوب بلوط · کد ۹۹۵۶"
                        className="w-full rounded-lg border border-[#C9BBA7] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#252525]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold text-[#77736D]">دسته‌بندی</label>
                      <input
                        type="text"
                        list="cms-material-category-list"
                        value={m.category}
                        onChange={(e) => updateMaterial(idx, { category: e.target.value })}
                        placeholder="مثلاً: کابینت و چوب / دیوار / کف"
                        className="w-full rounded-lg border border-[#DDD7CE] bg-white px-2.5 py-1.5 text-xs text-[#252525]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold text-[#77736D]">پرداخت / فینیش</label>
                      <input
                        type="text"
                        value={m.finish}
                        onChange={(e) => updateMaterial(idx, { finish: e.target.value })}
                        placeholder="مثلاً: مات رگه‌دار / براق لعاب‌دار"
                        className="w-full rounded-lg border border-[#DDD7CE] bg-white px-2.5 py-1.5 text-xs text-[#252525]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-[10px] font-semibold text-[#77736D]">توضیح / محل کاربرد در پروژه</label>
                      <input
                        type="text"
                        value={m.note}
                        onChange={(e) => updateMaterial(idx, { note: e.target.value })}
                        placeholder="مثلاً: طاق قوسی، شلف‌های باز، پاخور و قاب یخچال"
                        className="w-full rounded-lg border border-[#DDD7CE] bg-white px-2.5 py-1.5 text-xs text-[#252525]"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2 pt-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-[#77736D]">رنگ پشتیبان (اختیاری):</span>
                        <input
                          type="color"
                          value={isValidHex(m.hex) ? m.hex : '#D4C9BC'}
                          onChange={(e) => updateMaterial(idx, { hex: e.target.value.toUpperCase() })}
                          className="h-7 w-8 cursor-pointer rounded border border-[#DDD7CE] bg-transparent"
                          aria-label={`رنگ پشتیبان ${m.name}`}
                        />
                        <input
                          type="text"
                          dir="ltr"
                          value={m.hex || ''}
                          onChange={(e) => updateMaterial(idx, { hex: e.target.value })}
                          placeholder="#D4C9BC"
                          className="w-24 rounded border border-[#DDD7CE] bg-white px-2 py-1 text-left font-mono text-[10px] text-[#252525]"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveMaterial(idx, -1)}
                          className="rounded-lg border border-[#DDD7CE] bg-white p-1.5 text-[#77736D] hover:text-[#252525] disabled:opacity-25"
                          title="بالا"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === materialBoard.length - 1}
                          onClick={() => moveMaterial(idx, 1)}
                          className="rounded-lg border border-[#DDD7CE] bg-white p-1.5 text-[#77736D] hover:text-[#252525] disabled:opacity-25"
                          title="پایین"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onChangeMaterials(materialBoard.filter((_, i) => i !== idx))}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-[10px] font-bold text-red-600 hover:bg-red-50"
                          title="حذف متریال"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> حذف
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Media Picker Modal for Texture Selection */}
      {pickerMatIdx !== null && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="max-h-[88vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-[#F7F6F2] p-5 shadow-2xl">
            <AdminMediaLibrary
              onToast={onToast}
              pickerMode
              onClosePicker={() => setPickerMatIdx(null)}
              onSelect={(url, alt) => {
                if (pickerMatIdx === null || !materialBoard[pickerMatIdx]) return;
                updateMaterial(pickerMatIdx, {
                  image: url,
                  name:
                    !materialBoard[pickerMatIdx].name || materialBoard[pickerMatIdx].name === 'متریال جدید'
                      ? alt || materialBoard[pickerMatIdx].name
                      : materialBoard[pickerMatIdx].name,
                });
                onToast('تکسچر متریال از کتابخانه رسانه انتخاب شد.');
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
