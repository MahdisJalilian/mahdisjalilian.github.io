import React, { useState, useRef, useMemo } from 'react';
import {
  Upload,
  Search,
  Trash2,
  Copy,
  Check,
  X,
  Link2,
  Image as ImageIcon,
  FolderOpen,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { supabase } from '../../lib/supabase';
import { resolveSafeImage } from '../../utils/resolveImage';
import {
  convertFileToWebp,
  saveWebpToLocalGitFolder,
  formatBytes,
} from '../../utils/imageToWebp';
import type { CmsMediaItem } from '../../types/cms';
import { ConfirmDialog } from '../ConfirmDialog';

interface AdminMediaLibraryProps {
  onToast: (msg: string, type?: 'ok' | 'err') => void;
  pickerMode?: boolean;
  onSelect?: (url: string, alt?: string) => void;
  onClosePicker?: () => void;
}

const FOLDERS = ['همه', 'projects', 'materials', 'hero', 'banners', 'blog', 'software', 'studio', 'general'];

export const AdminMediaLibrary: React.FC<AdminMediaLibraryProps> = ({
  onToast,
  pickerMode = false,
  onSelect,
  onClosePicker,
}) => {
  const { media, saveMedia, removeMedia, findMediaUsages, userEmail } = useCms();
  const [search, setSearch] = useState('');
  const [folder, setFolder] = useState('همه');
  const [uploadFolder, setUploadFolder] = useState('projects');
  const [uploading, setUploading] = useState(false);
  const [selected, setSelected] = useState<CmsMediaItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<CmsMediaItem | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return media.filter((m) => {
      if (folder !== 'همه' && m.folder !== folder) return false;
      if (q && !`${m.filename} ${m.altText} ${m.caption} ${m.folder}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [media, search, folder]);

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    let count = 0;
    try {
      for (const file of Array.from(files)) {
        const result = await convertFileToWebp(file, { quality: 0.84, maxWidth: 1600 });
        let finalUrl = result.dataUrl;
        let storagePath = `${uploadFolder}/${Date.now()}-${result.filename}`;

        // Try local Vite Git folder first (dev mode)
        const localSaved = await saveWebpToLocalGitFolder(uploadFolder, result.filename, result.dataUrl);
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

        const item: CmsMediaItem = {
          id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          filename: result.filename,
          storagePath,
          publicUrl: finalUrl,
          mimeType: 'image/webp',
          sizeBytes: result.webpBytes,
          width: result.width,
          height: result.height,
          altText: result.filename.replace(/\.webp$/i, '').replace(/[-_]/g, ' '),
          caption: '',
          folder: uploadFolder,
          uploadedBy: userEmail || 'local',
          createdAt: new Date().toISOString(),
        };
        await saveMedia(item);
        count++;
      }
      if (count > 0) onToast(`${count} تصویر با فرمت سبک WebP در کتابخانه رسانه ذخیره شد.`);
    } catch {
      onToast('خطا در آپلود یا بهینه‌سازی تصویر.', 'err');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const usages = selected ? findMediaUsages(selected.publicUrl) : [];

  return (
    <div className="space-y-5">
      {/* Toolbar & Upload Dropzone */}
      <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="relative min-w-[200px] flex-1 max-w-sm">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77736D]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جستجوی نام فایل، متن جایگزین یا پوشه..."
                className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] py-2 pr-9 pl-3 text-xs text-[#252525] outline-none focus:border-[#A58B68]"
              />
            </div>
            <select
              value={folder}
              onChange={(e) => setFolder(e.target.value)}
              className="rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 text-xs text-[#252525] outline-none focus:border-[#A58B68]"
            >
              {FOLDERS.map((f) => (
                <option key={f} value={f}>
                  پوشه: {f}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={uploadFolder}
              onChange={(e) => setUploadFolder(e.target.value)}
              className="rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-2.5 py-2 font-mono text-xs text-[#252525]"
            >
              {FOLDERS.filter((f) => f !== 'همه').map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#252525] px-4 py-2 text-xs font-bold text-[#F7F6F2] transition hover:bg-[#A58B68] disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              <span>{uploading ? 'در حال تبدیل WebP...' : 'آپلود تصویر جدید'}</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleUploadFiles(e.target.files)}
            />
            {pickerMode && onClosePicker && (
              <button
                type="button"
                onClick={onClosePicker}
                className="rounded-xl border border-[#DDD7CE] p-2 text-[#77736D] hover:text-[#252525]"
                aria-label="بستن"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Drag Drop Zone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleUploadFiles(e.dataTransfer.files);
          }}
          onClick={() => fileRef.current?.click()}
          className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#C9BBA7] bg-[#F7F6F2] px-4 py-3 text-xs text-[#77736D] transition hover:border-[#A58B68] hover:text-[#252525]"
        >
          <ImageIcon className="h-4 w-4 text-[#A58B68]" />
          <span>تصاویر را اینجا بکشید و رها کنید — به‌صورت خودکار به فرمت سبک WebP تبدیل و بهینه‌سازی می‌شوند.</span>
        </div>
      </div>

      {/* Main Media Grid + Inspector */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className={selected ? 'lg:col-span-8' : 'lg:col-span-12'}>
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#DDD7CE] bg-white p-12 text-center text-xs text-[#77736D]">
              <FolderOpen className="mx-auto mb-2 h-8 w-8 text-[#C9BBA7]" />
              تصویری با این جستجو پیدا نشد.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {filtered.map((item) => {
                const active = selected?.id === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      if (pickerMode && onSelect) {
                        onSelect(item.publicUrl, item.altText);
                        onClosePicker?.();
                      } else {
                        setSelected(item);
                      }
                    }}
                    className={`group cursor-pointer overflow-hidden rounded-xl border bg-white transition ${
                      active ? 'border-[#A58B68] ring-2 ring-[#A58B68]/25' : 'border-[#DDD7CE] hover:border-[#A58B68]'
                    }`}
                  >
                    <div className="relative aspect-[4/3] bg-[#EEECE6]">
                      <img
                        src={resolveSafeImage(item.publicUrl)}
                        alt={item.altText || item.filename}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute bottom-1.5 left-1.5 rounded bg-[#252525]/80 px-1.5 py-0.5 font-mono text-[9px] text-white">
                        {item.folder}
                      </span>
                    </div>
                    <div className="p-2.5">
                      <div dir="ltr" className="truncate text-left font-mono text-[11px] font-semibold text-[#252525]">
                        {item.filename}
                      </div>
                      <div className="mt-0.5 text-[10px] text-[#77736D]">
                        {item.width && item.height ? `${item.width}×${item.height}` : 'WebP'} · {formatBytes(item.sizeBytes)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Media Inspector Sidebar */}
        {selected && !pickerMode && (
          <aside className="space-y-4 rounded-2xl border border-[#DDD7CE] bg-white p-5 lg:col-span-4 h-fit">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#252525]">جزئیات و ویرایش رسانه</h3>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-[#77736D] hover:bg-[#EEECE6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={resolveSafeImage(selected.publicUrl)}
              alt={selected.altText}
              className="aspect-[16/10] w-full rounded-xl border border-[#DDD7CE] object-cover"
            />
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">نام فایل</label>
                <input
                  type="text"
                  dir="ltr"
                  value={selected.filename}
                  onChange={(e) => setSelected({ ...selected, filename: e.target.value })}
                  className="w-full rounded-lg border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 font-mono text-xs text-[#252525]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">متن جایگزین (Alt Text / سئو)</label>
                <input
                  type="text"
                  value={selected.altText}
                  onChange={(e) => setSelected({ ...selected, altText: e.target.value })}
                  className="w-full rounded-lg border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 text-xs text-[#252525]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">کپشن / توضیح</label>
                <input
                  type="text"
                  value={selected.caption}
                  onChange={(e) => setSelected({ ...selected, caption: e.target.value })}
                  className="w-full rounded-lg border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 text-xs text-[#252525]"
                />
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-[#EEECE6] bg-[#F7F6F2] px-3 py-2">
                <input
                  type="text"
                  dir="ltr"
                  readOnly
                  value={selected.publicUrl}
                  className="w-full bg-transparent font-mono text-[10px] text-[#77736D] outline-none"
                />
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(selected.publicUrl);
                    setCopiedId(selected.id);
                    setTimeout(() => setCopiedId(null), 1500);
                    onToast('لینک تصویر کپی شد.');
                  }}
                  className="text-[#A58B68] hover:text-[#252525]"
                >
                  {copiedId === selected.id ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Reference Usage Finder */}
            <div className="rounded-xl border border-[#EEECE6] bg-[#F7F6F2] p-3">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold text-[#252525]">
                <Link2 className="h-3.5 w-3.5 text-[#A58B68]" />
                موارد استفاده در سایت ({usages.length})
              </div>
              {usages.length === 0 ? (
                <div className="text-[11px] text-[#77736D]">فعلاً در هیچ صفحه، پروژه یا مقاله‌ای ارجاع نشده است.</div>
              ) : (
                <ul className="space-y-1 text-[11px] text-[#77736D]">
                  {usages.map((u, i) => (
                    <li key={`${u.type}-${i}`}>• <span className="font-semibold text-[#252525]">{u.type}:</span> {u.title}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  const res = await saveMedia(selected);
                  if (res.ok) onToast('اطلاعات رسانه ذخیره شد.');
                  else onToast(res.error || 'خطا در ذخیره.', 'err');
                }}
                className="flex-1 rounded-xl bg-[#252525] py-2.5 text-xs font-bold text-[#F7F6F2] hover:bg-[#A58B68]"
              >
                ذخیره تغییرات
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(selected)}
                className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-red-600 hover:bg-red-100"
                title="حذف رسانه"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </aside>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="حذف فایل رسانه"
        description={
          confirmDelete && findMediaUsages(confirmDelete.publicUrl).length > 0
            ? `هشدار: این تصویر در ${findMediaUsages(confirmDelete.publicUrl).length} بخش از سایت استفاده شده است. حذف آن ممکن است لینک تصویر را بشکند.`
            : `آیا از حذف «${confirmDelete?.filename}» مطمئن هستید؟`
        }
        confirmLabel="حذف"
        danger
        onConfirm={async () => {
          if (!confirmDelete) return;
          const res = await removeMedia(confirmDelete);
          if (res.ok) {
            onToast('فایل حذف شد.');
            setSelected(null);
          } else {
            onToast(res.error || 'خطا در حذف.', 'err');
          }
          setConfirmDelete(null);
        }}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};
