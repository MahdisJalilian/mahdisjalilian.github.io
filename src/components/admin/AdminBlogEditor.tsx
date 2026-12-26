import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Copy,
  Trash2,
  ArrowRight,
  Clock,
  CheckCircle2,
  Save,
  Eye,
  Archive,
  RotateCcw,
  Tag,
  Image as ImageIcon,
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link2,
  Minus,
  Code,
  Table,
  Video,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import type { CmsBlogPost, PostStatus } from '../../types/cms';
import { estimateReadingTime, sanitizeSlug } from '../../utils/sanitizeHtml';
import { resolveSafeImage } from '../../utils/resolveImage';
import { RichTextRenderer } from '../RichTextRenderer';
import { AdminMediaLibrary } from './AdminMediaLibrary';
import { ConfirmDialog } from '../ConfirmDialog';

interface AdminBlogEditorProps {
  onToast: (msg: string, type?: 'ok' | 'err') => void;
  initialEditId?: string;
}

export const AdminBlogEditor: React.FC<AdminBlogEditorProps> = ({ onToast, initialEditId }) => {
  const {
    posts,
    categories,
    settings,
    savePost,
    removePost,
    saveCategory,
    removeCategory,
    userRole,
  } = useCms();

  const [tab, setTab] = useState<'posts' | 'categories'>('posts');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PostStatus>('all');
  const [editing, setEditing] = useState<CmsBlogPost | null>(null);
  const [tagsInput, setTagsInput] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<'featured' | 'inline' | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<CmsBlogPost | null>(null);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const contentRef = useRef<HTMLTextAreaElement>(null);

  const createEmpty = (): CmsBlogPost => ({
    id: `post-${Date.now()}`,
    slug: `article-${Date.now()}`,
    title: '',
    excerpt: '',
    contentHtml: '<h2>عنوان بخش اول</h2>\n<p>متن مقاله خود را اینجا بنویسید...</p>',
    featuredImage: './my-projects/01-project-living-luxury/cover.webp',
    featuredAlt: '',
    authorName: settings.brand.designerFullName || 'مهدیس جلیلیان',
    categoryId: categories[0]?.id ?? null,
    tags: [],
    readingTimeMinutes: 2,
    status: 'draft',
    publishedAt: new Date().toISOString().slice(0, 16),
    seoTitle: '',
    seoDescription: '',
    ogImage: '',
    canonicalUrl: '',
  });

  useEffect(() => {
    if (!initialEditId) return;
    if (initialEditId === 'new') {
      const p = createEmpty();
      setEditing(p);
      setTagsInput('');
    } else {
      const found = posts.find((x) => x.id === initialEditId);
      if (found) {
        setEditing({ ...found, publishedAt: found.publishedAt.slice(0, 16) });
        setTagsInput(found.tags.join('، '));
      }
    }
  }, [initialEditId]);

  const insertSnippet = (before: string, after = '') => {
    if (!editing || !contentRef.current) return;
    const el = contentRef.current;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = editing.contentHtml.slice(start, end);
    const next =
      editing.contentHtml.slice(0, start) +
      before +
      selected +
      after +
      editing.contentHtml.slice(end);
    setEditing({
      ...editing,
      contentHtml: next,
      readingTimeMinutes: estimateReadingTime(next),
    });
    setTimeout(() => {
      el.focus();
      el.selectionStart = el.selectionEnd = start + before.length + selected.length;
    }, 10);
  };

  const handleSave = async (statusOverride?: PostStatus) => {
    if (!editing) return;
    if (!editing.title.trim()) {
      onToast('عنوان مقاله الزامی است.', 'err');
      return;
    }
    const targetStatus: PostStatus =
      userRole === 'author' ? 'draft' : statusOverride ?? editing.status;
    setSaving(true);
    const parsedTags = tagsInput
      .split(/[,،]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    const next: CmsBlogPost = {
      ...editing,
      slug: sanitizeSlug(editing.slug || editing.title),
      tags: parsedTags,
      readingTimeMinutes: estimateReadingTime(editing.contentHtml),
      status: targetStatus,
      publishedAt: new Date(editing.publishedAt || Date.now()).toISOString(),
      seoTitle: editing.seoTitle || `${editing.title} | ${settings.brand.designerFullName}`,
      seoDescription: editing.seoDescription || editing.excerpt,
    };
    const res = await savePost(next);
    setSaving(false);
    if (res.ok) {
      setEditing({ ...next, publishedAt: next.publishedAt.slice(0, 16) });
      onToast(
        targetStatus === 'published'
          ? 'مقاله با موفقیت منتشر شد.'
          : targetStatus === 'scheduled'
          ? 'مقاله برای انتشار خودکار زمان‌بندی شد.'
          : 'مقاله ذخیره شد.'
      );
    } else {
      onToast(res.error || 'خطا در ذخیره مقاله.', 'err');
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (q && !`${p.title} ${p.excerpt} ${p.tags.join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [posts, search, statusFilter]);

  const counts = {
    all: posts.length,
    published: posts.filter((p) => p.status === 'published').length,
    draft: posts.filter((p) => p.status === 'draft').length,
    scheduled: posts.filter((p) => p.status === 'scheduled').length,
  };

  // === ARTICLE EDITOR VIEW ===
  if (editing) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DDD7CE] bg-white p-4">
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setPreviewOpen(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD7CE] px-3.5 py-2 text-xs font-semibold text-[#252525]"
          >
            <ArrowRight className="h-3.5 w-3.5" /> بازگشت به لیست مقالات
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9BBA7] bg-[#F7F6F2] px-3.5 py-2 text-xs font-bold text-[#252525]"
            >
              <Eye className="h-3.5 w-3.5" /> {previewOpen ? 'بازگشت به ویرایشگر' : 'پیش‌نمایش مقاله'}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('draft')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9BBA7] px-3.5 py-2 text-xs font-bold text-[#252525]"
            >
              <Save className="h-3.5 w-3.5" /> پیش‌نویس
            </button>
            {userRole !== 'author' && (
              <>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave('scheduled')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-800"
                >
                  <Clock className="h-3.5 w-3.5" /> زمان‌بندی
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave('published')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#A58B68] px-4 py-2 text-xs font-bold text-white hover:bg-[#252525]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> انتشار فوری
                </button>
              </>
            )}
          </div>
        </div>

        {previewOpen ? (
          <article className="mx-auto max-w-3xl rounded-2xl border border-[#DDD7CE] bg-[#F3F0E9] p-8 text-[#17191C] shadow-sm">
            <h1 className="text-3xl font-black leading-snug">{editing.title || 'بدون عنوان'}</h1>
            <p className="mt-3 text-sm text-[#77736D]">{editing.excerpt}</p>
            {editing.featuredImage && (
              <img
                src={resolveSafeImage(editing.featuredImage)}
                alt={editing.featuredAlt || editing.title}
                className="my-6 aspect-[16/9] w-full rounded-xl object-cover"
              />
            )}
            <RichTextRenderer html={editing.contentHtml} />
          </article>
        ) : (
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Main Editor Column */}
            <div className="space-y-4 rounded-2xl border border-[#DDD7CE] bg-white p-6 lg:col-span-8">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">عنوان مقاله</label>
                <input
                  type="text"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="عنوان جذاب و تخصصی مقاله..."
                  className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-4 py-3 text-base font-extrabold text-[#252525] outline-none focus:border-[#A58B68]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">خلاصه کوتاه (Excerpt)</label>
                <textarea
                  rows={2}
                  value={editing.excerpt}
                  onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                  placeholder="خلاصه‌ای که در کارت مقاله و نتایج جستجو نمایش داده می‌شود..."
                  className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs leading-6 text-[#252525]"
                />
              </div>

              {/* Rich-Text Formatting Toolbar */}
              <div>
                <div className="mb-2 flex flex-wrap items-center gap-1 rounded-t-xl border border-b-0 border-[#DDD7CE] bg-[#EEECE6] p-2">
                  {[
                    { icon: Heading2, label: 'تیتر ۲', fn: () => insertSnippet('\n<h2>', '</h2>\n') },
                    { icon: Heading3, label: 'تیتر ۳', fn: () => insertSnippet('\n<h3>', '</h3>\n') },
                    { icon: Bold, label: 'ضخیم', fn: () => insertSnippet('<strong>', '</strong>') },
                    { icon: Italic, label: 'مورب', fn: () => insertSnippet('<em>', '</em>') },
                    { icon: List, label: 'لیست', fn: () => insertSnippet('\n<ul>\n  <li>', '</li>\n</ul>\n') },
                    { icon: ListOrdered, label: 'لیست شماره‌ای', fn: () => insertSnippet('\n<ol>\n  <li>', '</li>\n</ol>\n') },
                    { icon: Quote, label: 'نقل‌قول', fn: () => insertSnippet('\n<blockquote>', '</blockquote>\n') },
                    { icon: Link2, label: 'لینک', fn: () => insertSnippet('<a href="https://">', '</a>') },
                    { icon: Table, label: 'جدول', fn: () => insertSnippet('\n<table>\n  <thead><tr><th>ستون ۱</th><th>ستون ۲</th></tr></thead>\n  <tbody><tr><td>داده ۱</td><td>داده ۲</td></tr></tbody>\n</table>\n') },
                    { icon: Code, label: 'کد', fn: () => insertSnippet('\n<pre><code>', '</code></pre>\n') },
                    { icon: Minus, label: 'جداکننده', fn: () => insertSnippet('\n<hr />\n') },
                    { icon: Video, label: 'ویدیو', fn: () => insertSnippet('\n<iframe src="https://www.youtube-nocookie.com/embed/ID"></iframe>\n') },
                  ].map((btn) => {
                    const Icon = btn.icon;
                    return (
                      <button
                        key={btn.label}
                        type="button"
                        onClick={btn.fn}
                        title={btn.label}
                        className="rounded-lg p-1.5 text-[#252525] transition hover:bg-white"
                      >
                        <Icon className="h-4 w-4" />
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setPickerTarget('inline')}
                    className="mr-auto inline-flex items-center gap-1 rounded-lg bg-[#252525] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#A58B68]"
                  >
                    <ImageIcon className="h-3.5 w-3.5" /> درج تصویر
                  </button>
                </div>
                <textarea
                  ref={contentRef}
                  rows={16}
                  value={editing.contentHtml}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      contentHtml: e.target.value,
                      readingTimeMinutes: estimateReadingTime(e.target.value),
                    })
                  }
                  className="w-full rounded-b-xl border border-[#DDD7CE] bg-[#F7F6F2] p-4 font-mono text-xs leading-7 text-[#252525] outline-none focus:border-[#A58B68]"
                />
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#77736D]">
                  <span>خروجی هنگام نمایش عمومی با تبدیل‌کننده امن AST رندر می‌شود (بدون خطر XSS).</span>
                  <span>زمان مطالعه تخمینی: {estimateReadingTime(editing.contentHtml)} دقیقه</span>
                </div>
              </div>
            </div>

            {/* Metadata Sidebar */}
            <aside className="space-y-4 lg:col-span-4">
              <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5 space-y-3">
                <h3 className="text-sm font-extrabold text-[#252525]">تنظیمات انتشار</h3>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">تاریخ و ساعت انتشار / زمان‌بندی</label>
                  <input
                    type="datetime-local"
                    dir="ltr"
                    value={editing.publishedAt}
                    onChange={(e) => setEditing({ ...editing, publishedAt: e.target.value })}
                    className="w-full rounded-lg border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 font-mono text-xs text-[#252525]"
                  />
                  <p className="mt-1 text-[10px] text-[#77736D]">
                    اگر وضعیت «زمان‌بندی» باشد، مقاله دقیقاً در این زمان به‌صورت خودکار منتشر می‌شود.
                  </p>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">نامک (URL Slug)</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={editing.slug}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    className="w-full rounded-lg border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 font-mono text-xs text-[#252525]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">دسته‌بندی</label>
                  <select
                    value={editing.categoryId || ''}
                    onChange={(e) => setEditing({ ...editing, categoryId: e.target.value || null })}
                    className="w-full rounded-lg border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 text-xs text-[#252525]"
                  >
                    <option value="">بدون دسته‌بندی</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">برچسب‌ها (با کاما جدا کنید)</label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="جپندی، نورپردازی، آشپزخانه"
                    className="w-full rounded-lg border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 text-xs text-[#252525]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">نویسنده</label>
                  <input
                    type="text"
                    value={editing.authorName}
                    onChange={(e) => setEditing({ ...editing, authorName: e.target.value })}
                    className="w-full rounded-lg border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 text-xs text-[#252525]"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#252525]">تصویر شاخص</h3>
                  <button
                    type="button"
                    onClick={() => setPickerTarget('featured')}
                    className="rounded-lg bg-[#252525] px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    انتخاب
                  </button>
                </div>
                {editing.featuredImage && (
                  <img src={resolveSafeImage(editing.featuredImage)} alt={editing.featuredAlt} className="aspect-[16/10] w-full rounded-lg object-cover border border-[#DDD7CE]" />
                )}
                <input
                  type="text"
                  value={editing.featuredAlt}
                  onChange={(e) => setEditing({ ...editing, featuredAlt: e.target.value })}
                  placeholder="متن جایگزین (Alt Text)"
                  className="w-full rounded-lg border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 text-xs text-[#252525]"
                />
              </div>

              <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5 space-y-2.5">
                <h3 className="text-sm font-extrabold text-[#252525]">سئو مقاله</h3>
                <input
                  type="text"
                  value={editing.seoTitle}
                  onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })}
                  placeholder="عنوان سئو"
                  className="w-full rounded-lg border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 text-xs text-[#252525]"
                />
                <textarea
                  rows={2}
                  value={editing.seoDescription}
                  onChange={(e) => setEditing({ ...editing, seoDescription: e.target.value })}
                  placeholder="توضیحات متا"
                  className="w-full rounded-lg border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 text-xs text-[#252525]"
                />
                <input
                  type="text"
                  dir="ltr"
                  value={editing.canonicalUrl}
                  onChange={(e) => setEditing({ ...editing, canonicalUrl: e.target.value })}
                  placeholder="Canonical URL (اختیاری)"
                  className="w-full rounded-lg border border-[#DDD7CE] bg-[#F7F6F2] px-3 py-2 font-mono text-[10px] text-[#252525]"
                />
              </div>
            </aside>
          </div>
        )}

        {pickerTarget && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="max-h-[88vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-[#F7F6F2] p-5 shadow-2xl">
              <AdminMediaLibrary
                onToast={onToast}
                pickerMode
                onClosePicker={() => setPickerTarget(null)}
                onSelect={(url, alt) => {
                  if (pickerTarget === 'featured') {
                    setEditing({ ...editing, featuredImage: url, featuredAlt: editing.featuredAlt || alt || '' });
                  } else {
                    insertSnippet(`\n<figure><img src="${url}" alt="${alt || ''}" /><figcaption>${alt || ''}</figcaption></figure>\n`);
                  }
                  onToast('تصویر درج شد.');
                }}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  // === BLOG LIST & CATEGORIES VIEW ===
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('posts')}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${tab === 'posts' ? 'bg-[#252525] text-white' : 'bg-white border border-[#DDD7CE] text-[#77736D]'}`}
          >
            مقالات ({counts.all})
          </button>
          <button
            type="button"
            onClick={() => setTab('categories')}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${tab === 'categories' ? 'bg-[#252525] text-white' : 'bg-white border border-[#DDD7CE] text-[#77736D]'}`}
          >
            دسته‌بندی‌ها ({categories.length})
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            const p = createEmpty();
            setEditing(p);
            setTagsInput('');
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#252525] px-4 py-2 text-xs font-bold text-[#F7F6F2] hover:bg-[#A58B68]"
        >
          <Plus className="h-4 w-4" /> مقاله جدید
        </button>
      </div>

      {tab === 'categories' ? (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5 lg:col-span-5 space-y-3 h-fit">
            <h3 className="text-sm font-extrabold text-[#252525]">افزودن دسته‌بندی جدید</h3>
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="نام دسته‌بندی..."
              className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#252525]"
            />
            <textarea
              rows={2}
              value={newCatDesc}
              onChange={(e) => setNewCatDesc(e.target.value)}
              placeholder="توضیح کوتاه..."
              className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#252525]"
            />
            <button
              type="button"
              onClick={async () => {
                if (!newCatName.trim()) return;
                const res = await saveCategory({
                  id: `cat-${Date.now()}`,
                  name: newCatName.trim(),
                  slug: sanitizeSlug(newCatName),
                  description: newCatDesc.trim(),
                  sortOrder: categories.length,
                });
                if (res.ok) {
                  setNewCatName('');
                  setNewCatDesc('');
                  onToast('دسته‌بندی ایجاد شد.');
                } else onToast(res.error || 'خطا.', 'err');
              }}
              className="w-full rounded-xl bg-[#A58B68] py-2.5 text-xs font-bold text-white hover:bg-[#252525]"
            >
              ذخیره دسته‌بندی
            </button>
          </div>
          <div className="space-y-2.5 lg:col-span-7">
            {categories.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-xl border border-[#DDD7CE] bg-white p-4">
                <div>
                  <div className="flex items-center gap-2 text-sm font-bold text-[#252525]">
                    <Tag className="h-4 w-4 text-[#A58B68]" /> {c.name}
                  </div>
                  <div className="mt-0.5 text-xs text-[#77736D]">{c.description}</div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await removeCategory(c.id, c.name);
                    onToast('دسته‌بندی حذف شد.');
                  }}
                  className="rounded-lg border border-red-200 p-2 text-red-500 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DDD7CE] bg-white p-4">
            <div className="relative min-w-[200px] flex-1 max-w-sm">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77736D]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جستجوی عنوان یا برچسب مقاله..."
                className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] py-2 pr-9 pl-3 text-xs text-[#252525]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 text-xs">
              {[
                { id: 'all', label: `همه (${counts.all})` },
                { id: 'published', label: `منتشر (${counts.published})` },
                { id: 'draft', label: `پیش‌نویس (${counts.draft})` },
                { id: 'scheduled', label: `زمان‌بندی (${counts.scheduled})` },
                { id: 'archived', label: 'آرشیو' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStatusFilter(s.id as 'all' | PostStatus)}
                  className={`rounded-full px-3 py-1.5 font-semibold ${
                    statusFilter === s.id ? 'bg-[#252525] text-white' : 'bg-[#EEECE6] text-[#77736D]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filtered.map((post) => {
              const cat = categories.find((c) => c.id === post.categoryId);
              return (
                <div key={post.id} className="flex flex-col gap-4 rounded-2xl border border-[#DDD7CE] bg-white p-4 sm:flex-row sm:items-center">
                  <img
                    src={resolveSafeImage(post.featuredImage)}
                    alt={post.title}
                    className="aspect-[16/10] w-full shrink-0 rounded-xl object-cover sm:h-20 sm:w-32"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        post.status === 'published'
                          ? 'bg-emerald-50 text-emerald-700'
                          : post.status === 'scheduled'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-[#EEECE6] text-[#77736D]'
                      }`}>
                        {post.status === 'published' ? 'منتشرشده' : post.status === 'scheduled' ? 'زمان‌بندی' : post.status === 'archived' ? 'آرشیو' : 'پیش‌نویس'}
                      </span>
                      {cat && <span className="text-[11px] font-semibold text-[#A58B68]">{cat.name}</span>}
                      <span className="text-[10px] text-[#77736D]">{post.readingTimeMinutes} دقیقه</span>
                    </div>
                    <h3 className="mt-1 text-sm font-extrabold text-[#252525]">{post.title}</h3>
                    <p className="mt-0.5 line-clamp-1 text-xs text-[#77736D]">{post.excerpt}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing({ ...post, publishedAt: post.publishedAt.slice(0, 16) });
                        setTagsInput(post.tags.join('، '));
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#252525] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#A58B68]"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> ویرایش
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await savePost({
                          ...post,
                          id: `post-${Date.now()}`,
                          slug: `${post.slug}-copy`,
                          title: `${post.title} (کپی)`,
                          status: 'draft',
                        });
                        onToast('کپی مقاله ایجاد شد.');
                      }}
                      className="rounded-lg border border-[#DDD7CE] p-1.5 text-[#77736D]"
                      title="کپی"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await savePost({ ...post, status: post.status === 'archived' ? 'draft' : 'archived' });
                        onToast(post.status === 'archived' ? 'بازیابی شد.' : 'آرشیو شد.');
                      }}
                      className="rounded-lg border border-[#DDD7CE] p-1.5 text-[#77736D]"
                      title={post.status === 'archived' ? 'بازیابی' : 'آرشیو'}
                    >
                      {post.status === 'archived' ? <RotateCcw className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(post)}
                      className="rounded-lg border border-[#DDD7CE] p-1.5 text-red-500"
                      title="حذف"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="حذف مقاله"
        description={`آیا از حذف مقاله «${confirmDelete?.title}» مطمئن هستید؟`}
        confirmLabel="حذف دائمی"
        danger
        onConfirm={async () => {
          if (!confirmDelete) return;
          const res = await removePost(confirmDelete.id, confirmDelete.title);
          if (res.ok) onToast('مقاله حذف شد.');
          else onToast(res.error || 'خطا.', 'err');
          setConfirmDelete(null);
        }}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};
