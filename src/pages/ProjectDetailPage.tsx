import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowRight,
  MapPin,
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
import { useSiteContent } from '../context/SiteContentContext';
import { CadBlueprintViewer } from '../components/CadBlueprintViewer';
import { RenderVariationSelector } from '../components/RenderVariationSelector';
import { ImageLightbox } from '../components/ImageLightbox';
import { SoftwareBadgeIcon } from '../components/SoftwareLogos';

export const ProjectDetailPage: React.FC = () => {
  const { content } = useSiteContent();
  const { slug } = useParams<{ slug: string }>();
  const currentIdx = Math.max(
    0,
    content.projects.findIndex((p) => p.slug === slug)
  );
  const project = content.projects[currentIdx] ?? content.projects[0];
  const prevProject =
    content.projects[(currentIdx - 1 + content.projects.length) % content.projects.length];
  const nextProject = content.projects[(currentIdx + 1) % content.projects.length];

  const [selectedCadId, setSelectedCadId] = useState(project.cadImages[1]?.id ?? project.cadImages[0].id);
  const [selectedModelStage, setSelectedModelStage] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const selectedCad =
    project.cadImages.find((c) => c.id === selectedCadId) ?? project.cadImages[0];

  const modelStages = [
    {
      label: 'وایرفریم سه‌بعدی',
      en: '3D Wireframe',
      desc: 'بررسی دقیق شبکه خطوط هندسی، زاویه دیدها و تقاطع احجام در 3ds Max.',
      image: project.wireframeImage,
      filter: 'grayscale(100%) contrast(1.25) brightness(0.95)',
    },
    {
      label: 'مدل گلی سفید',
      en: 'White Clay Model',
      desc: 'ارزیابی نور طبیعی، سایه‌ها و تناسبات معماری پیش از اعمال بافت و رنگ.',
      image: project.clayModelImage,
      filter: 'grayscale(100%) brightness(1.16) contrast(0.88)',
    },
    {
      label: 'متریال اولیه',
      en: 'Basic Material Model',
      desc: 'تست اولیه رنگ چوب، سنگ و پارچه برای رسیدن به هارمونی کلی فضا.',
      image: project.basicMaterialImage,
      filter: 'saturate(0.45) brightness(1.06)',
    },
    {
      label: 'مدل جزئیات‌دار',
      en: 'Detailed 3D Model',
      desc: 'افزودن پنل‌های شیاردار، اکسسوری، گیاهان و تجهیزات دقیق نورپردازی.',
      image: project.detailedModelImage,
      filter: 'saturate(0.82) contrast(1.04)',
    },
    {
      label: 'رندر نهایی V-Ray',
      en: 'Final Visualization',
      desc: 'تصویرسازی نهایی با بازتاب واقعی، نورپردازی فیزیکی و پست‌پروداکشن ادیتوریال.',
      image: project.coverImage,
      filter: 'none',
    },
  ];

  const activeStage = modelStages[selectedModelStage];

  return (
    <div className="min-h-screen bg-charcoal text-ivory">
      {/* A. HERO / PROJECT INTRODUCTION */}
      <section className="relative overflow-hidden border-b border-charcoal-border">
        <div className="relative h-[58vh] min-h-[420px] max-h-[640px] w-full overflow-hidden">
          <img
            src={project.coverImage}
            alt={project.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/55 to-charcoal/30" />

          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1440px] px-5 pb-10 sm:px-8 lg:px-12">
            <Link
              to="/projects"
              className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-charcoal/70 px-4 py-1.5 text-xs text-ivory/90 backdrop-blur-md transition hover:border-gold hover:text-gold"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              بازگشت به نمونه‌کارها
            </Link>

            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-gold px-3 py-1 text-[11px] font-bold text-charcoal">
                    {project.category}
                  </span>
                  <span className="rounded-full border border-gold/40 bg-charcoal/75 px-3 py-1 text-[11px] text-gold">
                    {project.style}
                  </span>
                  {project.isSample && (
                    <span className="rounded-full border border-white/20 bg-charcoal/75 px-3 py-1 text-[10px] text-concrete">
                      پروژه نمونه نمایشی
                    </span>
                  )}
                </div>
                <h1 className="text-3xl font-black text-ivory sm:text-5xl">{project.title}</h1>
                <p className="mt-2 text-sm text-ivory/80 sm:text-base">{project.subtitle}</p>
              </div>

              <button
                onClick={() => setLightboxIdx(0)}
                className="btn-outline-gold text-xs"
              >
                <Maximize2 className="h-4 w-4" />
                مشاهده تصویر تمام‌صفحه
              </button>
            </div>
          </div>
        </div>

        {/* Metadata Bar */}
        <div className="bg-[#141619]">
          <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-x divide-x-reverse divide-charcoal-border px-5 sm:px-8 md:grid-cols-5 lg:px-12">
            {[
              { label: 'موقعیت', value: project.location, icon: MapPin },
              { label: 'متراژ', value: `${project.areaSqm} مترمربع`, icon: Maximize2 },
              { label: 'سال طراحی', value: String(project.year), icon: Calendar },
              { label: 'دسته‌بندی', value: project.domain, icon: Compass },
              { label: 'زمان طراحی', value: `${project.durationWeeks} هفته`, icon: Layers },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex flex-col gap-1 px-4 py-5 first:pr-0">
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

      {/* B. ORIGINAL ARCHITECTURAL DRAWINGS (2D CAD) */}
      <section className="border-b border-charcoal-border bg-charcoal py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs tracking-widest text-gold">01 — 2D CAD DRAWINGS</span>
              <h2 className="mt-2 text-2xl font-extrabold text-ivory sm:text-3xl">
                نقشه‌های دوبعدی و شیت‌های اجرایی
              </h2>
              <p className="mt-2 text-sm text-concrete">
                هر شیت را انتخاب کنید، لایه‌ها (ابعاد، مبلمان، نورپردازی، شبکه) را روشن/خاموش کنید و روی جزئیات زوم نمایید.
              </p>
            </div>
          </div>

          <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
            {project.cadImages.map((sheet) => {
              const active = sheet.id === selectedCad.id;
              return (
                <button
                  key={sheet.id}
                  onClick={() => setSelectedCadId(sheet.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition ${
                    active
                      ? 'border-gold bg-gold text-charcoal font-bold'
                      : 'border-charcoal-border bg-charcoal-soft text-ivory/80 hover:border-gold/50'
                  }`}
                >
                  <span className="font-mono text-[10px] opacity-80">{sheet.sheetCode}</span>
                  <span>{sheet.title}</span>
                </button>
              );
            })}
          </div>

          <CadBlueprintViewer
            drawing={selectedCad}
            areaSqm={project.areaSqm}
            projectTitle={project.title}
          />
        </div>
      </section>

      {/* C. 3D MODELING PRESENTATION */}
      <section className="border-b border-charcoal/10 bg-ivory py-16 text-charcoal lg:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="mb-10">
            <span className="font-mono text-xs font-semibold tracking-widest text-gold-dark">
              02 — 3D MODELING SEQUENCE
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-charcoal sm:text-3xl">
              روند تبدیل نقشه دوبعدی به مدل سه‌بعدی و رندر نهایی
            </h2>
            <p className="mt-2 text-sm text-charcoal/70">
              مراحل پنج‌گانه مدلسازی این پروژه از شبکه وایرفریم تا تصویرسازی نهایی را مرور کنید.
            </p>
          </div>

          {/* Sequence Tabs (single scrollable strip on mobile) */}
          <div className="no-scrollbar mb-6 flex gap-2.5 overflow-x-auto pb-1 md:grid md:grid-cols-5">
            {modelStages.map((st, idx) => {
              const active = idx === selectedModelStage;
              return (
                <button
                  key={st.en}
                  onClick={() => setSelectedModelStage(idx)}
                  className={`min-w-[175px] shrink-0 rounded-lg border p-3.5 text-right transition md:min-w-0 ${
                    active
                      ? 'border-charcoal bg-charcoal text-ivory shadow-editorial'
                      : 'border-charcoal/15 bg-white text-charcoal/80 hover:border-gold-dark'
                  }`}
                >
                  <div className={`font-mono text-[11px] font-bold ${active ? 'text-gold' : 'text-gold-dark'}`}>
                    0{idx + 1} · {st.en}
                  </div>
                  <div className="mt-1 text-xs font-bold">{st.label}</div>
                </button>
              );
            })}
          </div>

          {/* Stage Preview */}
          <div className="overflow-hidden rounded-xl border border-charcoal/15 bg-charcoal shadow-editorial">
            <div className="relative aspect-[16/9]">
              <img
                src={activeStage.image}
                alt={activeStage.label}
                className="h-full w-full object-cover transition-all duration-500"
                style={{ filter: activeStage.filter }}
              />
              <div className="absolute top-4 right-4 rounded-full bg-charcoal/85 px-4 py-1.5 text-xs font-bold text-gold backdrop-blur-md">
                مرحله 0{selectedModelStage + 1}: {activeStage.label}
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 px-6 py-4 text-xs text-ivory/85">
              <p>{activeStage.desc}</p>
              <span className="font-mono text-gold">{activeStage.en}</span>
            </div>
          </div>
        </div>
      </section>

      {/* D. RENDER VARIATION SYSTEM (A..E + Before/After) */}
      <section className="border-b border-charcoal-border bg-[#141619] py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="mb-10">
            <span className="font-mono text-xs tracking-widest text-gold">
              03 — RENDER VARIATIONS (A – E)
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-ivory sm:text-3xl">
              مقایسه نسخه‌های جایگزین رنگ و متریال
            </h2>
            <p className="mt-2 text-sm text-concrete">
              از میان ۵ پالت جایگزین انتخاب کنید یا حالت مقایسه قبل/بعد و روز/شب را فعال نمایید.
            </p>
          </div>

          <RenderVariationSelector
            variations={project.renderVariations}
            projectTitle={project.title}
          />
        </div>
      </section>

      {/* E. PHOTOREALISTIC RENDERING GALLERY */}
      <section className="border-b border-charcoal/10 bg-ivory-soft py-16 text-charcoal lg:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs font-semibold tracking-widest text-gold-dark">
                04 — RENDERING GALLERY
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

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {project.renderImages.map((img, idx) => (
              <button
                key={img.id}
                onClick={() => setLightboxIdx(idx)}
                className="group overflow-hidden rounded-xl border border-charcoal/10 bg-white text-right shadow-sm transition hover:-translate-y-1 hover:shadow-editorial"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-charcoal">
                  <img
                    src={img.image}
                    alt={img.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    style={{ filter: img.filterCss }}
                  />
                  <span className="absolute top-3 right-3 rounded-full bg-charcoal/85 px-3 py-1 text-[10px] font-semibold text-gold backdrop-blur-sm">
                    {img.kind}
                  </span>
                </div>
                <div className="flex items-center justify-between p-4">
                  <div>
                    <div className="text-sm font-bold text-charcoal">{img.title}</div>
                    <div className="mt-0.5 font-mono text-[10px] text-taupe">{img.camera}</div>
                  </div>
                  <Maximize2 className="h-4 w-4 text-gold-dark" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* F. DESIGN EXPLANATION, MATERIAL BOARD & TECHNICAL SPECS */}
      <section className="bg-charcoal py-16 lg:py-24">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
          {/* Design Narrative */}
          <div className="space-y-8 lg:col-span-7">
            <div>
              <span className="font-mono text-xs tracking-widest text-gold">
                05 — DESIGN NARRATIVE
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

          {/* Right/Left Sidebar: Material Board + Technical Specs */}
          <div className="space-y-6 lg:col-span-5">
            {/* Material Board */}
            <div className="rounded-xl border border-charcoal-border bg-ivory p-6 text-charcoal">
              <h3 className="mb-4 flex items-center gap-2 text-base font-extrabold text-charcoal">
                <Palette className="h-4 w-4 text-gold-dark" />
                متریال‌بورد پروژه
              </h3>
              <div className="space-y-3">
                {project.materialBoard.map((m) => (
                  <div
                    key={m.name}
                    className="flex items-center gap-3.5 rounded-lg border border-charcoal/10 bg-white p-3"
                  >
                    <div
                      className="h-12 w-12 shrink-0 rounded-md border border-charcoal/15 shadow-inner"
                      style={{ backgroundColor: m.hex }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-bold text-charcoal">{m.name}</span>
                        <span className="font-mono text-[10px] text-taupe">{m.hex}</span>
                      </div>
                      <div className="text-[11px] font-medium text-gold-dark">
                        {m.category} · {m.finish}
                      </div>
                      <div className="text-[10px] text-charcoal/65">{m.note}</div>
                    </div>
                  </div>
                ))}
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
                    <SoftwareBadgeIcon name={sw} size="sm" />
                    <span className="font-mono text-xs text-ivory">{sw}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-2 border-t border-charcoal-border pt-4">
                <div className="text-xs font-semibold text-gold">مراحل تحویل‌شده:</div>
                {project.stages.map((st) => (
                  <div key={st} className="flex items-center gap-2 text-xs text-concrete">
                    <CheckCircle2 className="h-3.5 w-3.5 text-gold" />
                    {st}
                  </div>
                ))}
              </div>
              <Link to="/contact" className="btn-gold mt-6 w-full text-xs">
                <span>سفارش پروژه مشابه این طرح</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Next / Previous Project Case-Study Navigation */}
      {content.projects.length > 1 && (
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
                  {prevProject.category} · {prevProject.areaSqm} م²
                </div>
              </div>
              <img
                src={prevProject.coverImage}
                alt={prevProject.title}
                className="hidden h-16 w-24 shrink-0 rounded-lg border border-white/10 object-cover sm:block"
              />
            </Link>

            <Link
              to={`/projects/${nextProject.slug}`}
              className="group flex items-center justify-between gap-4 px-6 py-8 text-left transition hover:bg-charcoal-soft/70 sm:px-10 lg:py-10"
            >
              <img
                src={nextProject.coverImage}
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
                  {nextProject.category} · {nextProject.areaSqm} م²
                </div>
              </div>
            </Link>
          </div>
        </section>
      )}

      {lightboxIdx !== null && (
        <ImageLightbox
          images={project.renderImages.map((r) => ({
            src: r.image,
            title: `${project.title} — ${r.title}`,
            subtitle: `${r.kind} · ${r.camera}`,
            filterCss: r.filterCss,
          }))}
          initialIndex={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
        />
      )}
    </div>
  );
};
