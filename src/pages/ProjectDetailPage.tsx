import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Maximize2,
  Layers,
  Box,
  Camera,
  Palette,
  Lightbulb,
  Sofa,
  Compass,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { ImageLightbox } from '../components/ImageLightbox';
import { SoftwareBadgeIcon } from '../components/SoftwareLogos';
import { resolveSafeImage } from '../utils/resolveImage';
import { usePageSeo } from '../utils/usePageSeo';

export const ProjectDetailPage: React.FC = () => {
  const { publishedProjects, settings } = useCms();
  const brand = settings.brand;
  const { slug } = useParams<{ slug: string }>();
  const currentIdx = publishedProjects.length
    ? Math.max(0, publishedProjects.findIndex((p) => p.slug === slug))
    : 0;
  const rawProject = publishedProjects[currentIdx] ?? publishedProjects[0];
  const rawPrev = publishedProjects.length
    ? publishedProjects[(currentIdx - 1 + publishedProjects.length) % publishedProjects.length]
    : undefined;
  const rawNext = publishedProjects.length
    ? publishedProjects[(currentIdx + 1) % publishedProjects.length]
    : undefined;

  usePageSeo({
    title: rawProject
      ? rawProject.seoTitle || `${rawProject.title} | ${brand.designerFullName}`
      : `نمونه‌کار | ${brand.designerFullName}`,
    description: rawProject ? rawProject.seoDescription || rawProject.shortDescription : '',
    ogImage: rawProject?.coverImage,
  });

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [materialLightboxIdx, setMaterialLightboxIdx] = useState<number | null>(null);

  if (!rawProject || !rawPrev || !rawNext) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-charcoal px-5 text-center text-ivory">
        <h1 className="text-2xl font-black">پروژه موردنظر یافت نشد</h1>
        <p className="mt-2 text-sm text-concrete">
          ممکن است این پروژه هنوز منتشر نشده یا از گالری حذف شده باشد.
        </p>
        <Link to="/projects" className="btn-gold mt-6 text-xs">
          بازگشت به نمونه‌کارها
        </Link>
      </div>
    );
  }

  const project = {
    ...rawProject,
    areaSqm: rawProject.areaText,
    year: rawProject.yearText,
    durationWeeks: rawProject.durationText,
    renderImages: rawProject.gallery,
  };
  const prevProject = { ...rawPrev, areaSqm: rawPrev.areaText };
  const nextProject = { ...rawNext, areaSqm: rawNext.areaText };
  const materialLightboxItems = (project.materialBoard || []).filter((m) => Boolean(m.image));

  return (
    <div className="min-h-screen bg-charcoal text-ivory">
      {/* A. HERO / PROJECT INTRODUCTION (Stacked on mobile, cinematic overlay on md+) */}
      <section className="relative overflow-hidden border-b border-charcoal-border">
        <div className="relative w-full bg-charcoal">
          <div className="relative aspect-[16/10] w-full overflow-hidden md:aspect-auto md:h-[58vh] md:min-h-[420px] md:max-h-[640px]">
            <img
              src={resolveSafeImage(project.coverImage)}
              alt={project.title}
              className="h-full w-full object-cover object-center"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-charcoal to-transparent md:inset-0 md:h-auto md:bg-gradient-to-t md:from-charcoal md:via-charcoal/55 md:to-charcoal/30" />

            <Link
              to="/projects"
              className="absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-charcoal/80 px-3.5 py-1.5 text-[11px] font-medium text-ivory backdrop-blur-md transition hover:border-gold hover:text-gold md:hidden"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              بازگشت به نمونه‌کارها
            </Link>
          </div>

          <div className="relative px-5 pb-8 pt-4 sm:px-8 md:absolute md:inset-x-0 md:bottom-0 md:mx-auto md:max-w-[1440px] md:pb-10 md:pt-0 lg:px-12">
            <Link
              to="/projects"
              className="mb-5 hidden items-center gap-2 rounded-full border border-white/20 bg-charcoal/70 px-4 py-1.5 text-xs text-ivory/90 backdrop-blur-md transition hover:border-gold hover:text-gold md:inline-flex"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              بازگشت به نمونه‌کارها
            </Link>

            <div className="flex flex-col gap-5 md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-6">
              <div>
                <div className="mb-2.5 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-gold px-3 py-1 text-[11px] font-bold text-charcoal">
                    {project.category}
                  </span>
                  <span className="rounded-full border border-gold/40 bg-charcoal/75 px-3 py-1 text-[11px] text-gold">
                    {project.style}
                  </span>
                  <span className="rounded-full border border-white/20 bg-charcoal/75 px-3 py-1 text-[10px] text-ivory/90">
                    طراح: {brand.designerFullName}
                  </span>
                </div>
                <h1 className="text-2xl font-black leading-snug text-ivory sm:text-4xl lg:text-5xl">
                  {project.title}
                </h1>
                <p className="mt-2 text-xs leading-6 text-ivory/80 sm:text-base">{project.subtitle}</p>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIdx(0)}
                className="btn-outline-gold w-full text-xs md:w-auto"
              >
                <Maximize2 className="h-4 w-4" />
                مشاهده تصویر تمام‌صفحه
              </button>
            </div>
          </div>
        </div>

        {/* Metadata Bar */}
        <div className="border-t border-charcoal-border bg-[#141619]">
          <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-px bg-charcoal-border md:grid-cols-4 md:gap-0 md:divide-x md:divide-x-reverse md:divide-charcoal-border md:bg-transparent md:px-8 lg:px-12">
            {[
              {
                label: 'متراژ',
                value: /^\d+([.,]\d+)?$/.test(String(project.areaSqm).trim())
                  ? `${project.areaSqm} مترمربع`
                  : String(project.areaSqm),
                icon: Maximize2,
              },
              { label: 'سال طراحی', value: String(project.year), icon: Calendar },
              { label: 'دسته‌بندی', value: String(project.domain), icon: Compass },
              {
                label: 'زمان طراحی',
                value:
                  typeof project.durationWeeks === 'number' || /^\d+$/.test(String(project.durationWeeks).trim())
                    ? `${project.durationWeeks} هفته`
                    : String(project.durationWeeks),
                icon: Layers,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex flex-col gap-1 bg-[#141619] px-5 py-4 md:bg-transparent md:px-4 md:py-5 md:first:pr-0">
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-concrete">
                    <Icon className="h-3.5 w-3.5 text-gold" />
                    {item.label}
                  </span>
                  <span className="text-sm font-bold text-ivory tabular-nums">{item.value}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* B. PHOTOREALISTIC RENDERING GALLERY */}
      <section className="border-b border-charcoal/10 bg-ivory-soft py-16 text-charcoal lg:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs font-semibold tracking-widest text-gold-dark">
                01 — RENDERING GALLERY
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-charcoal sm:text-3xl">
                گالری رندرهای واقع‌گرایانه
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs text-taupe">
              <Camera className="h-3.5 w-3.5 text-gold-dark" />
              برای بزرگ‌نمایی تمام‌صفحه روی هر تصویر کلیک کنید
            </span>
          </div>

          <div
            className={`grid gap-5 ${
              rawProject.galleryLayout === 'two-column'
                ? 'sm:grid-cols-2'
                : rawProject.galleryLayout === 'editorial'
                ? 'grid-cols-1'
                : 'sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {project.renderImages.map((img, idx) => (
              <button
                key={img.id}
                onClick={() => setLightboxIdx(idx)}
                className="group overflow-hidden rounded-xl border border-charcoal/10 bg-white text-right shadow-sm transition hover:-translate-y-1 hover:shadow-editorial"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-charcoal">
                  <img
                    src={resolveSafeImage(img.image)}
                    alt={img.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    style={{ filter: img.filterCss }}
                  />
                  <span className="absolute top-3 right-3 rounded-full bg-charcoal/85 px-3 py-1 text-[10px] font-semibold text-gold backdrop-blur-sm">
                    {img.kind}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-charcoal">{img.title}</div>
                    <div className="mt-0.5 truncate font-mono text-[10px] text-taupe">{img.camera}</div>
                  </div>
                  <Maximize2 className="h-4 w-4 shrink-0 text-gold-dark" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* C. DESIGN EXPLANATION, MATERIAL BOARD & TECHNICAL SPECS */}
      <section className="bg-charcoal py-16 lg:py-24">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
          <div className="space-y-8 lg:col-span-7">
            <div>
              <span className="font-mono text-xs tracking-widest text-gold">
                02 — DESIGN NARRATIVE
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-ivory sm:text-3xl">
                تحلیل و توضیح کانسپت طراحی
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {[
                { title: 'کانسپت اصلی', text: project.concept, icon: Compass },
                { title: 'سازماندهی فضایی', text: project.spatialOrganization, icon: Box },
                { title: 'انتخاب متریال‌ها', text: project.materialSelection, icon: Palette },
                { title: 'استراتژی نورپردازی', text: project.lightingStrategy, icon: Lightbulb },
                { title: 'انتخاب مبلمان', text: project.furnitureSelection, icon: Sofa },
                { title: 'روانشناسی رنگ', text: project.colorPsychology, icon: Layers },
              ].map((block) => {
                const Icon = block.icon;
                return (
                  <div
                    key={block.title}
                    className="rounded-xl border border-charcoal-border bg-charcoal-soft/75 p-5"
                  >
                    <div className="mb-3 flex items-center gap-2 text-sm font-bold text-gold">
                      <Icon className="h-4 w-4" />
                      {block.title}
                    </div>
                    <p className="text-xs leading-7 text-ivory/80">{block.text}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            {/* Color Palette & Material Board */}
            <div className="rounded-xl border border-charcoal-border bg-ivory p-6 text-charcoal">
              {project.palette && project.palette.length > 0 && (
                <div className="mb-6 border-b border-charcoal/10 pb-5">
                  <h3 className="mb-3 flex items-center gap-2 text-base font-extrabold text-charcoal">
                    <Palette className="h-4 w-4 text-gold-dark" />
                    پالت رنگی واقعی پروژه
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {project.palette.map((sw) => (
                      <div
                        key={sw.hex + sw.name}
                        className="rounded-lg border border-charcoal/10 bg-white p-2"
                      >
                        <div
                          className="h-10 w-full rounded-md border border-charcoal/10 shadow-inner"
                          style={{ backgroundColor: sw.hex }}
                        />
                        <div className="mt-1.5 truncate text-[11px] font-bold text-charcoal">
                          {sw.name}
                        </div>
                        <div dir="ltr" className="text-right font-mono text-[10px] text-taupe">
                          {sw.hex}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <h3 className="mb-4 flex items-center gap-2 text-base font-extrabold text-charcoal">
                <Layers className="h-4 w-4 text-gold-dark" />
                متریال و تکسچرهای پروژه
              </h3>
              <div className="space-y-3">
                {project.materialBoard.map((m, mIdx) => {
                  const matImgIdx = m.image
                    ? materialLightboxItems.findIndex((item) => item.image === m.image && item.name === m.name)
                    : -1;
                  const metaLabel = (m.materialType || '').trim() || (m.hex || '').trim();
                  const showAsText = Boolean((m.materialType || '').trim());

                  return (
                    <div
                      key={`${m.name}-${mIdx}`}
                      className="flex items-center gap-3.5 rounded-lg border border-charcoal/10 bg-white p-3 transition hover:border-gold/50"
                    >
                      {m.image ? (
                        <button
                          type="button"
                          onClick={() => matImgIdx >= 0 && setMaterialLightboxIdx(matImgIdx)}
                          title={`بزرگ‌نمایی تکسچر ${m.name}`}
                          className="group relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-charcoal/15 bg-ivory shadow-inner focus:outline-none focus:ring-2 focus:ring-gold"
                        >
                          <img
                            src={resolveSafeImage(m.image)}
                            alt={m.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                          />
                          <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100">
                            <Maximize2 className="h-3.5 w-3.5" />
                          </span>
                        </button>
                      ) : (
                        <div
                          className="h-12 w-12 shrink-0 rounded-md border border-charcoal/15 shadow-inner"
                          style={{ backgroundColor: m.hex || '#D4C9BC' }}
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="truncate text-xs font-bold text-charcoal">{m.name}</span>
                          {metaLabel &&
                            (showAsText ? (
                              <span className="rounded-full border border-gold/30 bg-ivory px-2 py-0.5 text-[10px] font-semibold text-gold-dark">
                                {metaLabel}
                              </span>
                            ) : (
                              <span dir="ltr" className="font-mono text-[10px] text-taupe">
                                {metaLabel}
                              </span>
                            ))}
                        </div>
                        <div className="mt-0.5 text-[11px] font-medium text-gold-dark">
                          {m.category}
                          {m.finish ? ` · ${m.finish}` : ''}
                        </div>
                        {m.note && <div className="text-[10px] text-charcoal/65">{m.note}</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Technical Info */}
            <div className="rounded-xl border border-charcoal-border bg-charcoal-soft p-6">
              <h3 className="mb-4 text-base font-bold text-ivory">مشخصات فنی و نرم‌افزارها</h3>
              <div className="mb-5 flex flex-wrap gap-3">
                {project.software.map((sw) => (
                  <div
                    key={sw}
                    className="inline-flex items-center gap-2 rounded-lg border border-charcoal-border bg-charcoal-deep px-3 py-2"
                  >
                    <SoftwareBadgeIcon name={sw as 'AutoCAD' | '3ds Max' | 'Revit' | 'V-Ray'} size="sm" />
                    <span className="font-mono text-xs text-ivory">{sw}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-2 border-t border-charcoal-border pt-4">
                <div className="text-xs font-semibold text-gold">ویژگی‌های ارائه:</div>
                {project.stages.map((st) => (
                  <div key={st} className="flex items-center gap-2 text-xs text-concrete">
                    <CheckCircle2 className="h-3.5 w-3.5 text-gold" />
                    {st}
                  </div>
                ))}
              </div>
              <Link to="/about-contact" className="btn-gold mt-6 w-full text-xs">
                <span>سفارش پروژه مشابه این طرح</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Next / Previous Project Navigation */}
      {publishedProjects.length > 1 && (
        <section className="border-t border-charcoal-border bg-[#121417]">
          <div className="mx-auto grid max-w-[1440px] sm:grid-cols-2">
            <Link
              to={`/projects/${prevProject.slug}`}
              className="group flex items-center justify-between gap-4 border-b border-charcoal-border px-6 py-8 transition hover:bg-charcoal-soft/70 sm:border-b-0 sm:border-l sm:px-10 lg:py-10"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-gold">
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  پروژه قبلی
                </span>
                <div className="mt-1.5 text-lg font-extrabold text-ivory transition group-hover:text-gold">
                  {prevProject.title}
                </div>
                <div className="text-xs text-concrete">
                  {prevProject.category} · {/^\d+([.,]\d+)?$/.test(String(prevProject.areaSqm).trim()) ? `${prevProject.areaSqm} م²` : prevProject.areaSqm}
                </div>
              </div>
              <img
                src={resolveSafeImage(prevProject.coverImage)}
                alt={prevProject.title}
                className="hidden h-16 w-24 shrink-0 rounded-lg border border-white/10 object-cover sm:block"
              />
            </Link>

            <Link
              to={`/projects/${nextProject.slug}`}
              className="group flex items-center justify-between gap-4 px-6 py-8 text-left transition hover:bg-charcoal-soft/70 sm:px-10 lg:py-10"
            >
              <img
                src={resolveSafeImage(nextProject.coverImage)}
                alt={nextProject.title}
                className="hidden h-16 w-24 shrink-0 rounded-lg border border-white/10 object-cover sm:block"
              />
              <div className="mr-auto text-left">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-gold">
                  پروژه بعدی
                  <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
                </span>
                <div className="mt-1.5 text-lg font-extrabold text-ivory transition group-hover:text-gold">
                  {nextProject.title}
                </div>
                <div className="text-xs text-concrete">
                  {nextProject.category} · {/^\d+([.,]\d+)?$/.test(String(nextProject.areaSqm).trim()) ? `${nextProject.areaSqm} م²` : nextProject.areaSqm}
                </div>
              </div>
            </Link>
          </div>
        </section>
      )}

      {lightboxIdx !== null && (
        <ImageLightbox
          images={project.renderImages.map((r) => ({
            src: resolveSafeImage(r.image),
            title: `${project.title} — ${r.title}`,
            subtitle: `${r.kind} · ${r.camera}`,
            filterCss: r.filterCss,
          }))}
          initialIndex={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
        />
      )}

      {materialLightboxIdx !== null && materialLightboxItems.length > 0 && (
        <ImageLightbox
          images={materialLightboxItems.map((m) => ({
            src: resolveSafeImage(m.image || ''),
            title: m.name,
            subtitle: [m.materialType, m.category, m.finish].filter(Boolean).join(' · '),
          }))}
          initialIndex={materialLightboxIdx}
          onClose={() => setMaterialLightboxIdx(null)}
        />
      )}
    </div>
  );
};
