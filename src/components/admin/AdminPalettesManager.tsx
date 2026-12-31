import React, { useState, useEffect } from 'react';
import { Palette, Save, Layers } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { resolveSafeImage } from '../../utils/resolveImage';
import { ProjectPaletteMaterialEditor } from './ProjectPaletteMaterialEditor';
import type { ColorSwatch, MaterialItem } from '../../types/studio';
import type { CmsThemeSettings } from '../../types/cms';

interface AdminPalettesManagerProps {
  onToast: (msg: string, type?: 'ok' | 'err') => void;
}

const THEME_PRESETS: { name: string; desc: string; theme: Pick<CmsThemeSettings, 'charcoal' | 'ivory' | 'gold'> }[] = [
  {
    name: 'شامپاینی کلاسیک (پیش‌فرض)',
    desc: 'هویت اصلی استودیو مهدیس جلیلیان',
    theme: { charcoal: '#17191C', ivory: '#F3F0E9', gold: '#C5A16B' },
  },
  {
    name: 'برنزی و سنگ گرم',
    desc: 'حس آرام جپندی و تراورتن طبیعی',
    theme: { charcoal: '#201D1A', ivory: '#F5F1EA', gold: '#A58B68' },
  },
  {
    name: 'سبز زیتونی و عاجی',
    desc: 'معماری ارگانیک و معاصر',
    theme: { charcoal: '#1A201D', ivory: '#F4F2EC', gold: '#B39A6D' },
  },
  {
    name: 'مونوکروم تیره لوکس',
    desc: 'کنتراست قوی صنعتی و گالری',
    theme: { charcoal: '#121315', ivory: '#EFECE6', gold: '#D4B07A' },
  },
];

function isValidHex(val: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(val.trim());
}

export const AdminPalettesManager: React.FC<AdminPalettesManagerProps> = ({ onToast }) => {
  const { projects, settings, saveProject, saveSettings } = useCms();
  const [subTab, setSubTab] = useState<'projects' | 'theme'>('projects');
  const [selectedProjId, setSelectedProjId] = useState<string>(projects[0]?.id || '');
  const [paletteDraft, setPaletteDraft] = useState<ColorSwatch[]>([]);
  const [materialDraft, setMaterialDraft] = useState<MaterialItem[]>([]);
  const [themeDraft, setThemeDraft] = useState<CmsThemeSettings>(settings.theme);
  const [saving, setSaving] = useState(false);

  const selectedProject = projects.find((p) => p.id === selectedProjId) || projects[0];

  useEffect(() => {
    if (!selectedProject) return;
    setPaletteDraft(JSON.parse(JSON.stringify(selectedProject.palette || [])));
    setMaterialDraft(JSON.parse(JSON.stringify(selectedProject.materialBoard || [])));
  }, [selectedProject?.id, projects]);

  useEffect(() => {
    setThemeDraft(settings.theme);
  }, [settings.theme]);

  const handleSaveProjectPalette = async () => {
    if (!selectedProject) return;
    setSaving(true);
    const res = await saveProject({
      ...selectedProject,
      palette: paletteDraft,
      materialBoard: materialDraft,
    });
    setSaving(false);
    if (res.ok) onToast(`پالت رنگی و متریال‌بورد «${selectedProject.title}» ذخیره شد.`);
    else onToast(res.error || 'خطا در ذخیره پالت رنگی.', 'err');
  };

  const handleSaveTheme = async () => {
    setSaving(true);
    const res = await saveSettings({ ...settings, theme: themeDraft });
    setSaving(false);
    if (res.ok) onToast('پالت اصلی سایت ذخیره و روی کل صفحات اعمال شد.');
    else onToast(res.error || 'خطا در ذخیره تم سایت.', 'err');
  };

  return (
    <div className="space-y-5">
      {/* Top Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DDD7CE] bg-white p-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubTab('projects')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              subTab === 'projects'
                ? 'bg-[#252525] text-[#F7F6F2]'
                : 'bg-[#F7F6F2] text-[#77736D] hover:text-[#252525]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" /> پالت رنگی پروژه‌ها ({projects.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('theme')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              subTab === 'theme'
                ? 'bg-[#252525] text-[#F7F6F2]'
                : 'bg-[#F7F6F2] text-[#77736D] hover:text-[#252525]'
            }`}
          >
            <Palette className="h-3.5 w-3.5" /> پالت اصلی برند و تم سایت
          </button>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={subTab === 'projects' ? handleSaveProjectPalette : handleSaveTheme}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#A58B68] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#252525] disabled:opacity-50"
        >
          <Save className="h-3.5 w-3.5" />
          <span>{saving ? 'در حال ذخیره...' : subTab === 'projects' ? 'ذخیره پالت پروژه' : 'اعمال پالت سایت'}</span>
        </button>
      </div>

      {/* === TAB 1: PROJECT COLOR PALETTES === */}
      {subTab === 'projects' && (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Project Picker List */}
          <aside className="space-y-2.5 rounded-2xl border border-[#DDD7CE] bg-white p-4 lg:col-span-4 h-fit">
            <h2 className="mb-3 text-sm font-extrabold text-[#252525]">انتخاب پروژه</h2>
            {projects.map((p) => {
              const active = p.id === selectedProject?.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedProjId(p.id)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-right transition ${
                    active
                      ? 'border-[#A58B68] bg-[#FFFBF4]'
                      : 'border-[#EEECE6] bg-[#F7F6F2] hover:border-[#C9BBA7]'
                  }`}
                >
                  <img
                    src={resolveSafeImage(p.coverImage)}
                    alt={p.title}
                    className="h-12 w-16 shrink-0 rounded-lg border border-[#DDD7CE] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold text-[#252525]">{p.title}</div>
                    <div className="mt-1.5 flex items-center gap-1">
                      {(p.palette || []).slice(0, 6).map((sw) => (
                        <span
                          key={`${p.id}-${sw.hex}-${sw.name}`}
                          className="h-3.5 w-3.5 rounded-full border border-black/10"
                          style={{ backgroundColor: sw.hex }}
                          title={`${sw.name} (${sw.hex})`}
                        />
                      ))}
                      {(p.palette || []).length === 0 && (
                        <span className="text-[10px] text-[#77736D]">بدون پالت</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Palette & Material Swatch Editor */}
          {selectedProject && (
            <section className="space-y-5 lg:col-span-8">
              {/* Visual Preview Card */}
              <div className="overflow-hidden rounded-2xl border border-[#DDD7CE] bg-white">
                <div className="grid sm:grid-cols-12">
                  <div className="aspect-[16/10] bg-[#EEECE6] sm:col-span-5 sm:aspect-auto">
                    <img
                      src={resolveSafeImage(selectedProject.coverImage)}
                      alt={selectedProject.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col justify-center p-5 sm:col-span-7">
                    <span className="text-[11px] font-semibold text-[#A58B68]">
                      {selectedProject.category} · {selectedProject.style}
                    </span>
                    <h3 className="mt-1 text-base font-black text-[#252525]">
                      {selectedProject.title}
                    </h3>
                    <p className="mt-2 text-xs text-[#77736D]">
                      پس از افزودن یا ویرایش رنگ‌ها و تکسچرهای متریال، دکمه «ذخیره پالت پروژه» در بالای صفحه را بزنید.
                    </p>
                  </div>
                </div>
              </div>

              <ProjectPaletteMaterialEditor
                palette={paletteDraft}
                materialBoard={materialDraft}
                onChangePalette={setPaletteDraft}
                onChangeMaterials={setMaterialDraft}
                onToast={onToast}
              />
            </section>
          )}
        </div>
      )}

      {/* === TAB 2: GLOBAL BRAND THEME PALETTE === */}
      {subTab === 'theme' && (
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[#DDD7CE] bg-white p-6 space-y-4">
              <h2 className="text-sm font-extrabold text-[#252525]">رنگ‌های اصلی هویت سایت</h2>
              {[
                { key: 'charcoal' as const, label: 'ذغالی اصلی (پس‌زمینه تیره و هدر)' },
                { key: 'ivory' as const, label: 'عاجی گرم (بخش‌های روشن و گالری)' },
                { key: 'gold' as const, label: 'طلایی / برنزی (دکمه‌ها، لوگو و تاکیدها)' },
              ].map((c) => (
                <div
                  key={c.key}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#EEECE6] bg-[#F7F6F2] p-4"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#252525]">{c.label}</div>
                    <input
                      type="text"
                      dir="ltr"
                      value={themeDraft[c.key]}
                      onChange={(e) => setThemeDraft({ ...themeDraft, [c.key]: e.target.value })}
                      className="mt-1.5 w-28 rounded-lg border border-[#DDD7CE] bg-white px-2.5 py-1 text-left font-mono text-xs text-[#252525]"
                    />
                  </div>
                  <input
                    type="color"
                    value={isValidHex(themeDraft[c.key]) ? themeDraft[c.key] : '#C5A16B'}
                    onChange={(e) => setThemeDraft({ ...themeDraft, [c.key]: e.target.value.toUpperCase() })}
                    className="h-12 w-14 shrink-0 cursor-pointer rounded-xl border border-[#DDD7CE] bg-transparent"
                  />
                </div>
              ))}
            </div>

            {/* Live Brand Theme Preview */}
            <div className="rounded-2xl border border-[#DDD7CE] bg-white p-6 space-y-4">
              <h2 className="text-sm font-extrabold text-[#252525]">پیش‌نمایش زنده ظاهر سایت</h2>
              <div className="overflow-hidden rounded-xl border border-[#DDD7CE] shadow-sm">
                <div className="p-5" style={{ backgroundColor: themeDraft.charcoal, color: themeDraft.ivory }}>
                  <div className="text-[10px] font-mono" style={{ color: themeDraft.gold }}>
                    MAHDIS JALILIAN STUDIO
                  </div>
                  <div className="mt-1 text-lg font-black">
                    از ایده تا واقعیت؛ <span style={{ color: themeDraft.gold }}>طراحی ماندگار</span>
                  </div>
                  <span
                    className="mt-3 inline-block rounded-full px-4 py-1.5 text-[11px] font-bold"
                    style={{ backgroundColor: themeDraft.gold, color: themeDraft.charcoal }}
                  >
                    مشاهده نمونه‌کارها
                  </span>
                </div>
                <div className="p-5" style={{ backgroundColor: themeDraft.ivory, color: themeDraft.charcoal }}>
                  <div className="text-xs font-extrabold">کارت پروژه‌های منتخب</div>
                  <div className="mt-1 text-[11px] opacity-75">
                    ترکیب خوانایی متن، کنتراست سطح روشن و تاکید برنزی.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#DDD7CE] bg-white p-5">
            <h3 className="mb-3 text-xs font-extrabold text-[#252525]">تم‌های آماده پیشنهادی</h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {THEME_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    setThemeDraft({ ...themeDraft, ...preset.theme });
                    onToast(`تم «${preset.name}» روی پیش‌نمایش اعمال شد؛ برای انتشار ذخیره کنید.`);
                  }}
                  className="rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] p-3.5 text-right transition hover:border-[#A58B68]"
                >
                  <div className="flex h-7 w-full overflow-hidden rounded-lg border border-black/10">
                    <span className="flex-1" style={{ backgroundColor: preset.theme.charcoal }} />
                    <span className="flex-1" style={{ backgroundColor: preset.theme.ivory }} />
                    <span className="flex-1" style={{ backgroundColor: preset.theme.gold }} />
                  </div>
                  <div className="mt-2.5 text-xs font-bold text-[#252525]">{preset.name}</div>
                  <div className="mt-0.5 text-[10px] text-[#77736D]">{preset.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
