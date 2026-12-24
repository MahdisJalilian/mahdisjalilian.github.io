import React, { useState } from 'react';
import {
  Palette,
  Sun,
  Moon,
  Sparkles,
  Check,
  Copy,
  SlidersHorizontal,
  X,
  Info,
  Maximize2,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { SkeletonBox } from './Skeleton';
import { ImageLightbox } from './ImageLightbox';
import { assetUrl } from '../utils/assetUrl';

type LightingId = 'day' | 'golden' | 'night';

const LIGHTING_OPTIONS: {
  id: LightingId;
  label: string;
  kelvin: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'day', label: 'روز', kelvin: '5000K', icon: Sun },
  { id: 'golden', label: 'غروب', kelvin: '3200K', icon: Sparkles },
  { id: 'night', label: 'شب و ماه', kelvin: '2600K', icon: Moon },
];

/**
 * Generates crisp physical material sample tile backgrounds
 * (for the material swatches card alongside the REAL photorealistic render).
 */
function swatchTextureStyle(role: 'wall' | 'floor' | 'wood' | 'fabric' | 'cabinet', hex: string): React.CSSProperties {
  if (role === 'wood') {
    return {
      backgroundColor: hex,
      backgroundImage:
        'repeating-linear-gradient(90deg, rgba(0,0,0,0.22) 0px, rgba(255,255,255,0.08) 4px, rgba(0,0,0,0.18) 8px)',
    };
  }
  if (role === 'floor') {
    return {
      backgroundColor: hex,
      backgroundImage:
        'linear-gradient(135deg, rgba(255,255,255,0.08) 25%, transparent 25%), linear-gradient(225deg, rgba(0,0,0,0.12) 25%, transparent 25%)',
      backgroundSize: '18px 18px',
    };
  }
  if (role === 'fabric') {
    return {
      backgroundColor: hex,
      backgroundImage:
        'radial-gradient(rgba(0,0,0,0.16) 1px, transparent 1px), radial-gradient(rgba(255,255,255,0.16) 1px, transparent 1px)',
      backgroundSize: '8px 8px',
      backgroundPosition: '0 0, 4px 4px',
    };
  }
  if (role === 'wall') {
    return {
      backgroundColor: hex,
      backgroundImage:
        'radial-gradient(circle at 25% 35%, rgba(255,255,255,0.14), transparent 60%), radial-gradient(circle at 75% 70%, rgba(0,0,0,0.12), transparent 55%)',
    };
  }
  return {
    backgroundColor: hex,
    backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.14), rgba(0,0,0,0.16))',
  };
}

export const ColorPaletteCustomizer: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { content } = useSiteContent();
  const presets = content.palettes;

  const [activePresetId, setActivePresetId] = useState<string>(presets[2]?.id ?? presets[0].id);
  const [lightingId, setLightingId] = useState<LightingId>('night');
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const preset = presets.find((p) => p.id === activePresetId) ?? presets[0];

  const resolveRealRender = (): string => {
    const raw =
      lightingId === 'night'
        ? preset.id === 'contemporary-luxury' || preset.id === 'dark-modern'
          ? './images/hero-living-night.jpg'
          : preset.image
        : preset.image;
    return raw.startsWith('data:') || raw.startsWith('http') ? raw : assetUrl(raw);
  };

  const realRenderSrc = resolveRealRender();

  const handleSelectPreset = (id: string) => {
    if (id === activePresetId) return;
    setLoading(true);
    setActivePresetId(id);
    setTimeout(() => setLoading(false), 240);
  };

  const handleSelectLighting = (id: LightingId) => {
    if (id === lightingId) return;
    setLoading(true);
    setLightingId(id);
    setTimeout(() => setLoading(false), 220);
  };

  const copyHex = (hex: string) => {
    navigator.clipboard?.writeText(hex).catch(() => {});
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1300);
  };

  const isTrueNightRender = realRenderSrc.includes('hero-living-night');
  const lightingFilter = isTrueNightRender
    ? 'none'
    : lightingId === 'night'
    ? 'brightness(0.76) contrast(1.16) saturate(1.06)'
    : lightingId === 'golden'
    ? 'sepia(0.1) saturate(1.06) brightness(0.98)'
    : 'brightness(1.05) contrast(1.0)';

  const materials = [
    { label: 'دیوار اصلی', role: 'wall' as const, name: preset.wallColor.name, hex: preset.wallColor.hex },
    { label: 'کف‌سازی', role: 'floor' as const, name: preset.floorMaterial.materialName, hex: preset.floorMaterial.hex },
    { label: 'مبلمان', role: 'fabric' as const, name: preset.furnitureColor.name, hex: preset.furnitureColor.hex },
    { label: 'کابینت و پنل', role: 'cabinet' as const, name: preset.cabinetFinish.finishName, hex: preset.cabinetFinish.hex },
    { label: 'تون چوب', role: 'wood' as const, name: preset.woodTone.name, hex: preset.woodTone.hex },
  ];

  return (
    <section
      id="color-customizer"
      className="relative overflow-hidden border-y border-charcoal-border bg-ivory text-charcoal"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8 lg:px-12 lg:py-20">
        {/* Clean Minimal Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-charcoal/15 bg-charcoal/5 px-3 py-1 text-[11px] font-medium text-taupe">
              <Palette className="h-3.5 w-3.5 text-gold-dark" />
              رندرهای واقعی متناظر با هر متریال و سبک · {content.brand.designerFullName}
            </div>
            <h2 className="text-2xl font-black tracking-tight text-charcoal sm:text-4xl">
              فضای خودت را <span className="text-gold-dark">طراحی کن</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Lighting Mode */}
            <div className="inline-flex items-center rounded-full border border-charcoal/15 bg-white p-1 shadow-sm">
              {LIGHTING_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = lightingId === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => handleSelectLighting(opt.id)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                      active ? 'bg-charcoal text-gold' : 'text-charcoal/70 hover:text-charcoal'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Slidebar Trigger for Material Board & All Styles */}
            <button
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-charcoal px-4 py-2 text-xs font-bold text-ivory shadow-sm transition hover:bg-gold hover:text-charcoal"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>اسلایدبار متریال و سبک</span>
            </button>
          </div>
        </div>

        {/* Single Horizontal Style Strip */}
        <div className="no-scrollbar mb-5 flex items-center gap-2 overflow-x-auto pb-1">
          {presets.map((p) => {
            const active = p.id === activePresetId;
            return (
              <button
                key={p.id}
                onClick={() => handleSelectPreset(p.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-charcoal bg-charcoal text-ivory shadow-sm'
                    : 'border-charcoal/15 bg-white text-charcoal/80 hover:border-gold-dark'
                }`}
              >
                <span className="flex -space-x-1 space-x-reverse">
                  {p.allSwatches.slice(0, 3).map((sw, idx) => (
                    <span
                      key={idx}
                      className="h-3 w-3 rounded-full border border-white/80"
                      style={{ backgroundColor: sw }}
                    />
                  ))}
                </span>
                <span>{p.name}</span>
              </button>
            );
          })}
        </div>

        {/* FULL REAL PHOTOREALISTIC RENDER VIEWPORT */}
        <div className="overflow-hidden rounded-2xl border border-charcoal/15 bg-charcoal shadow-editorial">
          <div className="relative aspect-[16/9.4] w-full overflow-hidden bg-charcoal-deep">
            {loading && (
              <SkeletonBox className="absolute inset-0 z-20 h-full w-full rounded-none" />
            )}
            <img
              key={`${preset.id}-${lightingId}`}
              src={realRenderSrc}
              alt={`رندر واقعی سبک ${preset.name} - طراحی ${content.brand.designerFullName}`}
              className="h-full w-full object-cover transition-all duration-500"
              style={{ filter: lightingFilter }}
            />

            {/* Minimal Badges */}
            <div className="pointer-events-none absolute top-3 right-3 flex flex-wrap items-center gap-2 sm:top-4 sm:right-4">
              <span className="rounded-full bg-charcoal/85 px-3.5 py-1.5 text-[11px] font-bold text-gold backdrop-blur-md">
                {preset.name} · {preset.nameEn}
              </span>
              {lightingId === 'night' && isTrueNightRender && (
                <span className="inline-flex items-center gap-1 rounded-full bg-charcoal/85 px-3 py-1.5 text-[11px] text-ivory backdrop-blur-md">
                  <Moon className="h-3 w-3 text-gold" /> رندر واقعی شب با ماه و نور لامپ‌ها
                </span>
              )}
            </div>

            <button
              onClick={() => setLightboxOpen(true)}
              className="absolute bottom-3 left-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-gold/60 bg-charcoal/85 text-gold backdrop-blur-sm transition hover:bg-gold hover:text-charcoal sm:bottom-4 sm:left-4"
              aria-label="نمایش تمام‌صفحه رندر"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          </div>

          {/* Physical Texture Sample Bar beneath Real Render */}
          <div className={`grid border-t border-white/10 bg-[#17191C] ${compact ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-5'}`}>
            {materials.slice(0, compact ? 4 : 5).map((mat) => (
              <button
                key={mat.label}
                onClick={() => copyHex(mat.hex)}
                className="group flex items-center gap-2.5 border-b border-l border-white/5 px-3.5 py-3 text-right transition hover:bg-white/5 sm:border-b-0 last:border-l-0"
                title="کلیک برای کپی کد رنگ"
              >
                <span
                  className="h-9 w-9 shrink-0 rounded-lg border border-white/25 shadow-inner"
                  style={swatchTextureStyle(mat.role, mat.hex)}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[11px] font-bold text-ivory">{mat.label}</div>
                  <div className="truncate text-[10px] text-concrete">{mat.name}</div>
                  <div dir="ltr" className="inline-flex items-center gap-1 font-mono text-[10px] text-gold">
                    {copiedHex === mat.hex ? (
                      <>
                        <Check className="h-2.5 w-2.5" /> کپی شد
                      </>
                    ) : (
                      <>
                        {mat.hex}
                        <Copy className="h-2.5 w-2.5 opacity-0 group-hover:opacity-100" />
                      </>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Transparent Explanation */}
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-charcoal/10 bg-white/80 px-4 py-2.5 text-xs text-charcoal/75">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-dark" />
          <p>
            با انتخاب هر سبک یا متریال، <strong>رندر واقعی پیش‌رندر شده متناظر</strong> نمایش داده
            می‌شود تا هارمونی رنگ، بافت و نورپردازی را دقیقاً پیش از اجرا مقایسه کنید.
          </p>
        </div>
      </div>

      {/* === SLIDE-OUT SIDEBAR: MATERIAL BOARD & PRESET DETAILS === */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-full max-w-[380px] flex-col border-r border-charcoal-border bg-charcoal text-ivory shadow-2xl">
            <div className="flex items-center justify-between border-b border-charcoal-border px-5 py-4">
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-gold" />
                <h3 className="text-sm font-extrabold">متریال‌بورد و انتخاب رندر واقعی</h3>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-charcoal-border text-concrete hover:border-gold hover:text-gold"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
              {/* Thumbnail Render Switcher */}
              <div>
                <div className="mb-3 text-xs font-bold text-gold">انتخاب مستقیم رندر سبک:</div>
                <div className="grid grid-cols-2 gap-2.5">
                  {presets.map((p) => {
                    const active = p.id === activePresetId;
                    const thumb =
                      p.image.startsWith('data:') || p.image.startsWith('http')
                        ? p.image
                        : assetUrl(p.image);
                    return (
                      <button
                        key={p.id}
                        onClick={() => handleSelectPreset(p.id)}
                        className={`group overflow-hidden rounded-lg border text-right transition ${
                          active
                            ? 'border-gold ring-1 ring-gold'
                            : 'border-charcoal-border hover:border-gold/50'
                        }`}
                      >
                        <div className="aspect-[16/10] overflow-hidden bg-charcoal-deep">
                          <img
                            src={thumb}
                            alt={p.name}
                            className="h-full w-full object-cover transition group-hover:scale-105"
                          />
                        </div>
                        <div className="bg-charcoal-soft px-2.5 py-1.5 text-[11px] font-bold text-ivory">
                          {p.name}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Physical Material Specs */}
              <div className="space-y-3 border-t border-charcoal-border pt-5">
                <div className="text-xs font-bold text-gold">ترکیب متریال سبک «{preset.name}»</div>
                <p className="text-xs leading-6 text-concrete">{preset.description}</p>
                {materials.map((m) => (
                  <button
                    key={m.label}
                    onClick={() => copyHex(m.hex)}
                    className="flex w-full items-center gap-3 rounded-lg border border-charcoal-border bg-charcoal-soft p-3 text-right transition hover:border-gold"
                  >
                    <span
                      className="h-11 w-11 shrink-0 rounded-md border border-white/25"
                      style={swatchTextureStyle(m.role, m.hex)}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-ivory">{m.label}</div>
                      <div className="text-[11px] text-concrete">{m.name}</div>
                    </div>
                    <span dir="ltr" className="font-mono text-[11px] text-gold">
                      {copiedHex === m.hex ? 'کپی ✓' : m.hex}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-charcoal-border bg-[#141619] p-4">
              <button onClick={() => setDrawerOpen(false)} className="btn-gold w-full py-2.5 text-xs">
                بستن اسلایدبار
              </button>
            </div>
          </aside>
        </div>
      )}

      {lightboxOpen && (
        <ImageLightbox
          images={[
            {
              src: realRenderSrc,
              title: `${preset.name} — طراحی ${content.brand.designerFullName}`,
              subtitle: preset.description,
              filterCss: lightingFilter,
            },
            ...presets
              .filter((p) => p.id !== preset.id)
              .map((p) => ({
                src: p.image.startsWith('data:') || p.image.startsWith('http') ? p.image : assetUrl(p.image),
                title: `${p.name} — ${p.nameEn}`,
                subtitle: p.description,
              })),
          ]}
          initialIndex={0}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </section>
  );
};
