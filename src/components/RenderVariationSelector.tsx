import React, { useState } from 'react';
import {
  Columns2,
  Maximize2,
  Sun,
  Moon,
  SlidersHorizontal,
  X,
  Info,
} from 'lucide-react';
import { RenderVariation } from '../types/studio';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { ImageLightbox } from './ImageLightbox';
import { SkeletonBox } from './Skeleton';
import { assetUrl } from '../utils/assetUrl';

interface RenderVariationSelectorProps {
  variations: RenderVariation[];
  projectTitle: string;
}

export const RenderVariationSelector: React.FC<RenderVariationSelectorProps> = ({
  variations,
  projectTitle,
}) => {
  const [selectedId, setSelectedId] = useState(variations[0]?.id ?? '');
  const [compareMode, setCompareMode] = useState(false);
  const [compareWithId, setCompareWithId] = useState(variations[2]?.id ?? variations[1]?.id ?? '');
  const [lightingMode, setLightingMode] = useState<'day' | 'night'>('day');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const selected = variations.find((v) => v.id === selectedId) ?? variations[0];
  const compareTarget = variations.find((v) => v.id === compareWithId) ?? variations[1] ?? selected;

  const isNightFlagship = (img: string) =>
    lightingMode === 'night' && (img.includes('hero-living') || img.includes('project-living'));

  const resolveRenderSrc = (img: string) =>
    isNightFlagship(img) ? assetUrl('images/hero-living-night.jpg') : assetUrl(img);

  const handleSelectVariation = (id: string) => {
    setLoading(true);
    setSelectedId(id);
    setTimeout(() => setLoading(false), 240);
  };

  const lightingFilter =
    lightingMode === 'night'
      ? 'brightness(0.84) contrast(1.1) saturate(1.06)'
      : 'brightness(1.04) contrast(1.0)';

  const combinedSelectedFilter = [
    selected.filterCss,
    isNightFlagship(selected.image) ? '' : lightingFilter,
  ]
    .filter(Boolean)
    .join(' ');

  const combinedCompareFilter = [
    compareTarget.filterCss,
    isNightFlagship(compareTarget.image) ? '' : lightingFilter,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="space-y-5">
      {/* Slim, clean toolbar instead of crowded buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center rounded-full border border-charcoal-border bg-charcoal-deep p-1">
          <button
            onClick={() => setLightingMode('day')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              lightingMode === 'day' ? 'bg-gold text-charcoal' : 'text-concrete hover:text-ivory'
            }`}
          >
            <Sun className="h-3.5 w-3.5" /> روز
          </button>
          <button
            onClick={() => setLightingMode('night')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              lightingMode === 'night' ? 'bg-gold text-charcoal' : 'text-concrete hover:text-ivory'
            }`}
          >
            <Moon className="h-3.5 w-3.5" /> شب و ماه
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCompareMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
              compareMode
                ? 'border-gold bg-gold text-charcoal'
                : 'border-charcoal-border bg-charcoal-soft text-ivory/85 hover:border-gold/50'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            <span>{compareMode ? 'خروج از مقایسه' : 'مقایسه قبل و بعد'}</span>
          </button>

          <button
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-gold/55 bg-gold/10 px-3.5 py-2 text-xs font-semibold text-gold transition hover:bg-gold hover:text-charcoal"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>انتخاب نسخه ({selected.code})</span>
          </button>

          <button
            onClick={() => setLightboxOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-charcoal-border bg-charcoal-soft text-ivory/85 transition hover:border-gold hover:text-gold"
            aria-label="نمایش تمام‌صفحه"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Viewport */}
      {compareMode ? (
        <BeforeAfterSlider
          beforeImage={resolveRenderSrc(selected.image)}
          afterImage={resolveRenderSrc(compareTarget.image)}
          beforeLabel={`نسخه ${selected.code}: ${selected.label}`}
          afterLabel={`نسخه ${compareTarget.code}: ${compareTarget.label}`}
          beforeFilter={combinedSelectedFilter}
          afterFilter={combinedCompareFilter}
        />
      ) : (
        <div className="relative overflow-hidden rounded-xl border border-charcoal-border bg-charcoal-deep shadow-editorial">
          <div className="relative aspect-[16/9] w-full overflow-hidden">
            {loading && <SkeletonBox className="absolute inset-0 z-10 h-full w-full rounded-none" />}
            <img
              src={resolveRenderSrc(selected.image)}
              alt={`${projectTitle} - ${selected.label}`}
              className="h-full w-full object-cover transition-all duration-500"
              style={{ filter: combinedSelectedFilter }}
            />
            {lightingMode === 'night' && (
              <div className="pointer-events-none absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-charcoal/85 px-3 py-1 text-[11px] font-medium text-gold backdrop-blur-md">
                <Moon className="h-3 w-3" /> نورپردازی شب با ماه و لامپ‌های داخلی
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-charcoal-border bg-[#141619] px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-gold font-mono text-sm font-bold text-charcoal">
                {selected.code}
              </span>
              <div>
                <div className="text-sm font-bold text-ivory">
                  {selected.label}{' '}
                  <span className="font-mono text-xs font-normal text-taupe">
                    ({selected.labelEn})
                  </span>
                </div>
                <p className="text-xs text-concrete">{selected.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {selected.dominantHex.map((hex, i) => (
                <span
                  key={i}
                  className="h-5 w-5 rounded-full border border-white/25"
                  style={{ backgroundColor: hex }}
                  title={hex}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Compact Note */}
      <div className="flex items-start gap-2 rounded-lg border border-gold/20 bg-gold/5 px-4 py-2.5 text-xs text-ivory/75">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
        <span>
          برای تغییر بین ۵ پالت رنگی (A تا E) یا انتخاب نسخه مقایسه، از دکمه «انتخاب نسخه» در بالا
          استفاده کنید.
        </span>
      </div>

      {/* === SLIDE-OUT SIDEBAR FOR VARIATION SELECTION === */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-full max-w-[360px] flex-col border-r border-charcoal-border bg-charcoal text-ivory shadow-2xl">
            <div className="flex items-center justify-between border-b border-charcoal-border px-5 py-4">
              <h3 className="text-sm font-extrabold">انتخاب نسخه‌های رندر (A تا E)</h3>
              <button
                onClick={() => setDrawerOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-charcoal-border text-concrete hover:border-gold hover:text-gold"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-gold">نسخه اصلی نمایش:</div>
                {variations.map((v) => {
                  const active = v.id === selected.id;
                  return (
                    <button
                      key={v.id}
                      onClick={() => handleSelectVariation(v.id)}
                      className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-right transition ${
                        active
                          ? 'border-gold bg-gold/15'
                          : 'border-charcoal-border bg-charcoal-soft hover:border-gold/40'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`inline-flex h-7 w-7 items-center justify-center rounded font-mono text-xs font-bold ${
                            active ? 'bg-gold text-charcoal' : 'bg-charcoal-deep text-gold'
                          }`}
                        >
                          {v.code}
                        </span>
                        <div>
                          <div className="text-xs font-bold text-ivory">{v.label}</div>
                          <div className="font-mono text-[10px] text-concrete">{v.labelEn}</div>
                        </div>
                      </div>
                      <div className="flex -space-x-1 space-x-reverse">
                        {v.dominantHex.slice(0, 3).map((hex, i) => (
                          <span
                            key={i}
                            className="h-4 w-4 rounded-full border border-white/40"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>

              {compareMode && (
                <div className="space-y-2.5 border-t border-charcoal-border pt-5">
                  <div className="text-xs font-bold text-gold">نسخه دوم جهت مقایسه:</div>
                  {variations
                    .filter((v) => v.id !== selected.id)
                    .map((v) => (
                      <button
                        key={v.id}
                        onClick={() => setCompareWithId(v.id)}
                        className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-xs transition ${
                          v.id === compareTarget.id
                            ? 'border-gold bg-gold/15 text-gold font-bold'
                            : 'border-charcoal-border bg-charcoal-deep text-concrete hover:text-ivory'
                        }`}
                      >
                        <span>
                          نسخه {v.code}: {v.label}
                        </span>
                        <span className="font-mono text-[10px]">{v.lightingTemp}</span>
                      </button>
                    ))}
                </div>
              )}
            </div>

            <div className="border-t border-charcoal-border bg-[#141619] p-4">
              <button onClick={() => setDrawerOpen(false)} className="btn-gold w-full py-2.5 text-xs">
                تأیید و مشاهده تصویر
              </button>
            </div>
          </aside>
        </div>
      )}

      {lightboxOpen && (
        <ImageLightbox
          images={variations.map((v) => ({
            src: resolveRenderSrc(v.image),
            title: `${projectTitle} — نسخه ${v.code}: ${v.label}`,
            subtitle: v.description,
            filterCss: [v.filterCss, isNightFlagship(v.image) ? '' : lightingFilter]
              .filter(Boolean)
              .join(' '),
          }))}
          initialIndex={variations.findIndex((v) => v.id === selected.id)}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </div>
  );
};
