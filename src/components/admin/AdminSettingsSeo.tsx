import React, { useState, useRef } from 'react';
import {
  Save,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Download,
  Upload,
  Globe,
  CheckCircle2,
  Palette,
  Menu,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import type { CmsSettings, NavItem } from '../../types/cms';

export const AdminSettingsSeo: React.FC<{
  mode: 'settings' | 'seo';
  onToast: (msg: string, type?: 'ok' | 'err') => void;
}> = ({ mode, onToast }) => {
  const { settings, pages, publishedProjects, publishedPosts, saveSettings, exportBackupJson, importBackupJson } = useCms();
  const [draft, setDraft] = useState<CmsSettings>(() => JSON.parse(JSON.stringify(settings)));
  const [subTab, setSubTab] = useState<'brand' | 'header' | 'footer' | 'theme'>('brand');
  const [saving, setSaving] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);

  const handleSave = async () => {
    setSaving(true);
    const res = await saveSettings(draft);
    setSaving(false);
    if (res.ok) onToast('تنظیمات با موفقیت ذخیره و روی سایت اعمال شد.');
    else onToast(res.error || 'خطا در ذخیره تنظیمات.', 'err');
  };

  const downloadSitemap = () => {
    const base = window.location.origin;
    const urls = [
      `${base}/#/`,
      `${base}/#/projects`,
      `${base}/#/services`,
      `${base}/#/software`,
      `${base}/#/blog`,
      `${base}/#/about-contact`,
      ...publishedProjects.map((p) => `${base}/#/projects/${p.slug}`),
      ...publishedPosts.map((p) => `${base}/#/blog/${p.slug}`),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${u}</loc></url>`)
      .join('\n')}\n</urlset>`;
    const blob = new Blob([xml], { type: 'application/xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sitemap.xml';
    a.click();
    URL.revokeObjectURL(a.href);
    onToast('فایل sitemap.xml تولید و دانلود شد.');
  };

  if (mode === 'seo') {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-[#DDD7CE] bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-[#A58B68]" />
              <h2 className="text-base font-extrabold text-[#252525]">مرکز مدیریت سئو و نقشه سایت</h2>
            </div>
            <button
              type="button"
              onClick={downloadSitemap}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#252525] px-4 py-2 text-xs font-bold text-white hover:bg-[#A58B68]"
            >
              <Download className="h-3.5 w-3.5" /> دانلود sitemap.xml
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">عنوان پیش‌فرض سایت</label>
              <input
                type="text"
                value={draft.seoDefaults.siteTitle}
                onChange={(e) => setDraft({ ...draft, seoDefaults: { ...draft.seoDefaults, siteTitle: e.target.value } })}
                className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#252525]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">تصویر OG پیش‌فرض</label>
              <input
                type="text"
                dir="ltr"
                value={draft.seoDefaults.defaultOgImage}
                onChange={(e) => setDraft({ ...draft, seoDefaults: { ...draft.seoDefaults, defaultOgImage: e.target.value } })}
                className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 font-mono text-xs text-[#252525]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">توضیحات متای پیش‌فرض</label>
              <textarea
                rows={2}
                value={draft.seoDefaults.metaDescription}
                onChange={(e) => setDraft({ ...draft, seoDefaults: { ...draft.seoDefaults, metaDescription: e.target.value } })}
                className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#252525]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">محتوای robots.txt</label>
              <textarea
                rows={4}
                dir="ltr"
                value={draft.robotsTxt}
                onChange={(e) => setDraft({ ...draft, robotsTxt: e.target.value })}
                className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 font-mono text-xs text-[#252525]"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#A58B68] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#252525]"
          >
            <Save className="h-3.5 w-3.5" /> ذخیره تنظیمات سئو
          </button>
        </div>

        {/* SEO Completeness Score Table */}
        <div className="rounded-2xl border border-[#DDD7CE] bg-white p-6">
          <h3 className="mb-4 text-sm font-extrabold text-[#252525]">شاخص تکمیل بودن سئو صفحات</h3>
          <div className="space-y-3">
            {pages.map((p) => {
              const checks = [Boolean(p.seoTitle), Boolean(p.seoDescription), Boolean(p.ogImage), !p.noIndex];
              const pct = Math.round((checks.filter(Boolean).length / checks.length) * 100);
              return (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EEECE6] bg-[#F7F6F2] p-3.5">
                  <div>
                    <div className="text-xs font-bold text-[#252525]">{p.title}</div>
                    <div className="text-[11px] text-[#77736D]">{p.seoTitle || 'عنوان سئو تعریف نشده'}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-28 overflow-hidden rounded-full bg-[#DDD7CE]">
                      <div className={`h-full ${pct >= 75 ? 'bg-emerald-600' : 'bg-amber-500'}`} style={{ width: `${pct}%` }} />
                    </div>
                    <span className="font-mono text-xs font-bold text-[#252525]">{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const updateNav = (which: 'headerNav' | 'footerNav', next: NavItem[]) => {
    setDraft({ ...draft, [which]: next });
  };

  const renderNavEditor = (which: 'headerNav' | 'footerNav', title: string) => {
    const list = draft[which];
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#252525]">
            <Menu className="h-4 w-4 text-[#A58B68]" /> {title}
          </h3>
          <button
            type="button"
            onClick={() => updateNav(which, [...list, { id: `n-${Date.now()}`, label: 'لینک جدید', to: '/', enabled: true }])}
            className="inline-flex items-center gap-1 rounded-lg bg-[#252525] px-3 py-1.5 text-[11px] font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> افزودن لینک
          </button>
        </div>
        {list.map((item, i) => (
          <div key={item.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-[#EEECE6] bg-[#F7F6F2] p-3">
            <input
              type="text"
              value={item.label}
              onChange={(e) => {
                const next = [...list];
                next[i] = { ...next[i], label: e.target.value };
                updateNav(which, next);
              }}
              className="flex-1 min-w-[120px] rounded-lg border border-[#DDD7CE] bg-white px-3 py-1.5 text-xs text-[#252525]"
            />
            <input
              type="text"
              dir="ltr"
              value={item.to}
              onChange={(e) => {
                const next = [...list];
                next[i] = { ...next[i], to: e.target.value };
                updateNav(which, next);
              }}
              className="w-40 rounded-lg border border-[#DDD7CE] bg-white px-3 py-1.5 font-mono text-xs text-[#252525]"
            />
            <label className="inline-flex items-center gap-1 text-[11px] text-[#77736D]">
              <input
                type="checkbox"
                checked={item.enabled}
                onChange={(e) => {
                  const next = [...list];
                  next[i] = { ...next[i], enabled: e.target.checked };
                  updateNav(which, next);
                }}
              /> نمایش
            </label>
            <button
              type="button"
              disabled={i === 0}
              onClick={() => {
                const next = [...list];
                const [it] = next.splice(i, 1);
                next.splice(i - 1, 0, it);
                updateNav(which, next);
              }}
              className="p-1 text-[#77736D] disabled:opacity-25"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={i === list.length - 1}
              onClick={() => {
                const next = [...list];
                const [it] = next.splice(i, 1);
                next.splice(i + 1, 0, it);
                updateNav(which, next);
              }}
              className="p-1 text-[#77736D] disabled:opacity-25"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => updateNav(which, list.filter((_, idx) => idx !== i))}
              className="p-1 text-red-500"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'brand', label: 'برند و اطلاعات تماس' },
            { id: 'header', label: 'منوی هدر' },
            { id: 'footer', label: 'منوی فوتر' },
            { id: 'theme', label: 'رنگ‌ها و ظاهر' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as typeof subTab)}
              className={`rounded-xl px-4 py-2 text-xs font-bold ${
                subTab === t.id ? 'bg-[#252525] text-white' : 'bg-white border border-[#DDD7CE] text-[#77736D]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#A58B68] px-5 py-2 text-xs font-bold text-white hover:bg-[#252525]"
        >
          <CheckCircle2 className="h-3.5 w-3.5" /> {saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
        </button>
      </div>

      <div className="rounded-2xl border border-[#DDD7CE] bg-white p-6">
        {subTab === 'brand' && (
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { key: 'nameFirst', label: 'بخش اول نام برند' },
              { key: 'nameSecond', label: 'بخش دوم نام برند (طلایی)' },
              { key: 'subtitle', label: 'زیرعنوان لوگو' },
              { key: 'designerFullName', label: 'نام کامل طراح' },
              { key: 'phone', label: 'شماره تماس', dir: 'ltr' },
              { key: 'email', label: 'ایمیل استودیو', dir: 'ltr' },
              { key: 'whatsapp', label: 'شماره واتساپ (بدون +)', dir: 'ltr' },
              { key: 'workingHours', label: 'ساعات پاسخ‌گویی' },
              { key: 'instagramUrl', label: 'لینک اینستاگرام', dir: 'ltr' },
              { key: 'linkedinUrl', label: 'لینک لینکدین', dir: 'ltr' },
            ].map((f) => (
              <div key={f.key}>
                <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">{f.label}</label>
                <input
                  type="text"
                  dir={f.dir}
                  value={String(draft.brand[f.key as keyof CmsSettings['brand']] ?? '')}
                  onChange={(e) => setDraft({ ...draft, brand: { ...draft.brand, [f.key]: e.target.value } })}
                  className={`w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#252525] ${f.dir === 'ltr' ? 'text-left font-mono' : ''}`}
                />
              </div>
            ))}
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">آدرس استودیو</label>
              <input
                type="text"
                value={draft.brand.address}
                onChange={(e) => setDraft({ ...draft, brand: { ...draft.brand, address: e.target.value } })}
                className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#252525]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">لینک گوگل مپ (مسیریابی دفتر)</label>
              <input
                type="url"
                dir="ltr"
                placeholder="https://maps.app.goo.gl/..."
                value={draft.brand.mapUrl ?? ''}
                onChange={(e) => setDraft({ ...draft, brand: { ...draft.brand, mapUrl: e.target.value } })}
                className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-left font-mono text-xs text-[#252525]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">بیوگرافی فوتر</label>
              <textarea
                rows={3}
                value={draft.brand.footerBio}
                onChange={(e) => setDraft({ ...draft, brand: { ...draft.brand, footerBio: e.target.value } })}
                className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs leading-6 text-[#252525]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-semibold text-[#77736D]">متن کپی‌رایت فوتر</label>
              <input
                type="text"
                value={draft.brand.copyrightNote}
                onChange={(e) => setDraft({ ...draft, brand: { ...draft.brand, copyrightNote: e.target.value } })}
                className="w-full rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#252525]"
              />
            </div>
          </div>
        )}

        {subTab === 'header' && renderNavEditor('headerNav', 'مدیریت آیتم‌های منوی هدر')}
        {subTab === 'footer' && renderNavEditor('footerNav', 'مدیریت لینک‌های فوتر')}

        {subTab === 'theme' && (
          <div className="space-y-4">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#252525]">
              <Palette className="h-4 w-4 text-[#A58B68]" /> رنگ‌بندی اصلی سایت عمومی
            </h3>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { key: 'charcoal', label: 'ذغالی اصلی (Charcoal)' },
                { key: 'ivory', label: 'عاجی اصلی (Ivory)' },
                { key: 'gold', label: 'طلایی / برنزی (Gold)' },
              ].map((c) => (
                <div key={c.key} className="flex items-center justify-between rounded-xl border border-[#EEECE6] bg-[#F7F6F2] p-4">
                  <div>
                    <div className="text-xs font-bold text-[#252525]">{c.label}</div>
                    <div dir="ltr" className="font-mono text-xs text-[#77736D]">
                      {draft.theme[c.key as 'charcoal' | 'ivory' | 'gold']}
                    </div>
                  </div>
                  <input
                    type="color"
                    value={draft.theme[c.key as 'charcoal' | 'ivory' | 'gold']}
                    onChange={(e) => setDraft({ ...draft, theme: { ...draft.theme, [c.key]: e.target.value } })}
                    className="h-10 w-12 cursor-pointer rounded-lg border border-[#DDD7CE] bg-transparent"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Full CMS Backup Card */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DDD7CE] bg-white p-5">
        <div>
          <h3 className="text-sm font-extrabold text-[#252525]">پشتیبان‌گیری کامل CMS (JSON)</h3>
          <p className="text-xs text-[#77736D]">خروجی یا بازیابی تمام صفحات، پروژه‌ها، مقالات، دسته‌ها و تنظیمات در یک فایل.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={exportBackupJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9BBA7] bg-white px-4 py-2 text-xs font-bold text-[#252525]"
          >
            <Download className="h-3.5 w-3.5" /> خروجی JSON
          </button>
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#252525] px-4 py-2 text-xs font-bold text-white"
          >
            <Upload className="h-3.5 w-3.5" /> بازیابی JSON
          </button>
          <input
            ref={importRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const ok = importBackupJson(await f.text());
              onToast(ok ? 'بکاپ بازیابی شد. برای ذخیره ابری روی ذخیره تنظیمات کلیک کنید.' : 'فایل نامعتبر است.', ok ? 'ok' : 'err');
            }}
          />
        </div>
      </div>
    </div>
  );
};
