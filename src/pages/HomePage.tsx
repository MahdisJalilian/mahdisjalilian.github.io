import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  Palette,
  Box,
  PhoneCall,
  Sparkles,
  CheckCircle2,
  ArrowUpLeft,
  Ruler,
  Layers,
  SunMoon,
} from 'lucide-react';
import { SOFTWARE_TOOLS } from '../data/software';
import { SoftwareBadgeIcon } from '../components/SoftwareLogos';
import { ColorPaletteCustomizer } from '../components/ColorPaletteCustomizer';
import { TransformationTimeline } from '../components/TransformationTimeline';
import { SmartImage } from '../components/Skeleton';
import { useSiteContent } from '../context/SiteContentContext';
import { assetUrl } from '../utils/assetUrl';

function resolveImg(raw: string): string {
  return raw.startsWith('data:') || raw.startsWith('http') ? raw : assetUrl(raw);
}

export const HomePage: React.FC = () => {
  const { content } = useSiteContent();
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [carouselOffset, setCarouselOffset] = useState(0);

  const slides = content.home.heroSlides;
  const activeSlide = slides[heroIndex % slides.length] ?? slides[0];
  const featuredProjects = content.projects.slice(0, 6);
  const maxOffset = Math.max(0, featuredProjects.length - 4);

  const nextHero = () => setHeroIndex((i) => (i + 1) % slides.length);
  const prevHero = () => setHeroIndex((i) => (i - 1 + slides.length) % slides.length);

  // Subtle auto-play hero slider (pauses on hover)
  useEffect(() => {
    if (heroPaused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIndex((i) => (i + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [heroPaused, slides.length, heroIndex]);

  return (
    <div className="bg-charcoal text-ivory">
      {/* 01 — HERO SECTION */}
      <section
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
        className="relative flex min-h-[640px] w-full flex-col overflow-hidden bg-charcoal lg:h-[88vh] lg:min-h-[620px] lg:max-h-[860px] lg:flex-row"
      >
        <div className="absolute inset-0">
          <img
            key={activeSlide.id}
            src={resolveImg(activeSlide.image)}
            alt={activeSlide.tag}
            className="h-full w-full object-cover object-left transition-opacity duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-[#17191C] via-[#17191C]/90 to-transparent lg:via-[#17191C]/58" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#17191C] to-transparent" />
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
            viewBox="0 0 1440 820"
            fill="none"
            preserveAspectRatio="none"
          >
            <path
              d="M 1020 0 L 1020 820 M 1180 0 L 1180 820 M 820 560 L 1440 560 M 900 180 L 1440 180"
              stroke="#C5A16B"
              strokeWidth="0.7"
              className="animate-arch-line"
            />
            <circle cx="1180" cy="560" r="140" stroke="#C5A16B" strokeWidth="0.6" className="animate-arch-line" />
          </svg>
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 items-center px-5 pb-16 pt-28 sm:px-8 lg:px-12 lg:py-0">
          <div className="max-w-2xl animate-fade-in-up">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-charcoal/70 px-3.5 py-1.5 text-xs font-medium text-gold backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{content.home.heroEyebrow}</span>
            </div>

            <h1 className="text-3xl font-black leading-[1.22] tracking-tight text-ivory sm:text-5xl lg:text-[54px]">
              {content.home.heroTitleLine1}
              <br />
              <span className="text-gold">{content.home.heroTitleLine2}</span>
            </h1>

            <p className="mt-5 max-w-md text-sm leading-8 text-ivory/80 sm:text-base">
              {content.home.heroDescription}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to="/projects" className="btn-gold px-7 py-3.5">
                <span>{content.home.heroPrimaryCta}</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link to="/contact" className="btn-outline-gold py-3.5">
                <span>{content.home.heroSecondaryCta}</span>
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-wider text-concrete">
              <span className="text-gold/90">AutoCAD</span>
              <span className="h-1 w-1 rounded-full bg-gold/60" />
              <span className="text-ivory/80">3ds Max</span>
              <span className="h-1 w-1 rounded-full bg-gold/60" />
              <span className="text-ivory/80">Revit</span>
              <span className="h-1 w-1 rounded-full bg-gold/60" />
              <span className="text-ivory/80">V-Ray</span>
            </div>

            {/* Interactive Slide Dots + Progress Indicator */}
            <div className="mt-8 flex items-center gap-2">
              {slides.map((s, idx) => {
                const active = idx === heroIndex;
                return (
                  <button
                    key={s.id}
                    onClick={() => setHeroIndex(idx)}
                    aria-label={`نمایش اسلاید ${s.id}`}
                    className={`relative h-1 overflow-hidden rounded-full transition-all duration-300 ${
                      active ? 'w-12 bg-white/25' : 'w-4 bg-white/20 hover:bg-gold/60'
                    }`}
                  >
                    {active && (
                      <span
                        key={`${s.id}-${heroPaused}`}
                        className={`block h-full bg-gold ${
                          heroPaused ? 'w-full' : 'animate-slide-progress'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
              <span className="mr-2 hidden text-[11px] text-concrete/85 sm:inline">
                {activeSlide.tag}
              </span>
            </div>
          </div>
        </div>

        {/* Left-edge Slide Counter */}
        <div className="absolute bottom-7 left-5 z-20 flex items-center gap-3 lg:bottom-auto lg:left-8 lg:top-1/2 lg:-translate-y-1/2 lg:flex-col">
          <button
            onClick={prevHero}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-charcoal/65 text-ivory/85 backdrop-blur-sm transition hover:border-gold hover:text-gold"
            aria-label="اسلاید قبلی"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <div className="flex flex-row items-baseline gap-1 font-mono text-xs tabular-nums lg:flex-col lg:items-center lg:gap-0.5">
            <span className="text-base font-bold text-gold">{activeSlide.id}</span>
            <span className="text-white/30 lg:hidden">/</span>
            <span className="hidden h-px w-5 bg-gold/50 lg:block" />
            <span className="text-[11px] text-concrete">0{slides.length}</span>
          </div>
          <button
            onClick={nextHero}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-charcoal/65 text-ivory/85 backdrop-blur-sm transition hover:border-gold hover:text-gold"
            aria-label="اسلاید بعدی"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* 02 — SOFTWARE & WIREFRAME TRANSITION STRIP */}
      <section className="relative border-y border-charcoal-border bg-[#141619]">
        <div className="mx-auto grid max-w-[1440px] items-center gap-4 px-5 py-5 sm:px-8 lg:grid-cols-12 lg:gap-6 lg:px-12 lg:py-0">
          <div className="flex flex-wrap items-center justify-between gap-5 py-2 lg:col-span-5 lg:justify-start lg:gap-7">
            <span className="text-xs font-semibold text-ivory/90 sm:text-sm">
              {content.home.toolsLabel}
            </span>
            <div className="flex flex-wrap items-center gap-5 sm:gap-6">
              {SOFTWARE_TOOLS.map((tool) => (
                <Link
                  key={tool.id}
                  to="/software"
                  className="group flex flex-col items-center gap-1 transition-transform hover:-translate-y-0.5"
                >
                  <SoftwareBadgeIcon name={tool.name} size="sm" />
                  <span className="font-mono text-[10px] font-medium text-concrete group-hover:text-gold">
                    {tool.name}
                  </span>
                </Link>
              ))}
            </div>
            <ArrowLeft className="hidden h-5 w-5 text-gold/75 xl:block" />
          </div>

          <div className="lg:col-span-5">
            <Link to="/3d-modeling" className="group relative block h-24 overflow-hidden sm:h-28">
              <img
                src={resolveImg(content.home.bannerImage)}
                alt="تبدیل نقشه و وایرفریم به رندر نهایی"
                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#141619] to-transparent" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#141619] to-transparent" />
            </Link>
          </div>

          <div className="pb-2 text-right lg:col-span-2 lg:pb-0">
            <Link
              to="/3d-modeling"
              className="group inline-flex flex-col text-sm font-semibold leading-6 text-ivory transition hover:text-gold"
            >
              <span>{content.home.toolsBannerCaption1}</span>
              <span className="text-xs font-normal text-concrete group-hover:text-gold-light">
                {content.home.toolsBannerCaption2}
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 03 — SELECTED PROJECTS IVORY EDITORIAL STRIP */}
      <section className="bg-ivory text-charcoal">
        <div className="mx-auto max-w-[1440px]">
          <div className="grid lg:grid-cols-12">
            <div className="arch-grid-light flex flex-col justify-center border-b border-charcoal/10 px-6 py-12 sm:px-10 lg:col-span-3 lg:border-b-0 lg:border-l lg:py-14">
              <span className="mb-2 font-mono text-[10px] font-semibold tracking-widest text-gold-dark">
                {content.home.featuredEyebrow}
              </span>
              <h2 className="text-2xl font-black text-charcoal sm:text-3xl">
                {content.home.featuredTitle}
              </h2>
              <p className="mt-3 text-xs leading-6 text-charcoal/70 sm:text-sm">
                {content.home.featuredDescription}
              </p>
              <div className="mt-7">
                <Link to="/projects" className="btn-outline-dark text-xs">
                  <span>{content.home.featuredCta}</span>
                  <ArrowLeft className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="relative lg:col-span-9">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                {featuredProjects.slice(carouselOffset, carouselOffset + 4).map((proj, idx) => (
                  <Link
                    key={proj.id}
                    to={`/projects/${proj.slug}`}
                    className="group relative aspect-[4/3.6] overflow-hidden border-b border-white/15 bg-charcoal sm:aspect-[4/4.2] lg:aspect-[3.2/4] lg:border-b-0 lg:border-l"
                  >
                    <SmartImage
                      src={proj.coverImage}
                      alt={proj.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/20 to-transparent opacity-85 transition-opacity group-hover:opacity-95" />
                    <div className="absolute top-3 right-3 rounded-full bg-charcoal/75 px-2.5 py-1 font-mono text-[10px] text-gold backdrop-blur-sm">
                      0{carouselOffset + idx + 1}
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-4 text-right">
                      <span className="text-[10px] font-medium text-gold-light">
                        {proj.category} · {proj.areaSqm} م²
                      </span>
                      <h3 className="mt-1 text-sm font-bold text-ivory transition-colors group-hover:text-gold">
                        {proj.title}
                      </h3>
                      <div className="mt-2 inline-flex items-center gap-1 text-[11px] text-ivory/80 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        <span>مشاهده پروژه</span>
                        <ArrowUpLeft className="h-3.5 w-3.5 text-gold" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1.5 rounded-full bg-charcoal/85 p-1 backdrop-blur-md">
                <button
                  onClick={() => setCarouselOffset((o) => Math.max(0, o - 1))}
                  disabled={carouselOffset === 0}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-ivory transition hover:bg-gold hover:text-charcoal disabled:opacity-30"
                  aria-label="پروژه‌های قبلی"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setCarouselOffset((o) => Math.min(maxOffset, o + 1))}
                  disabled={carouselOffset >= maxOffset}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-ivory transition hover:bg-gold hover:text-charcoal disabled:opacity-30"
                  aria-label="پروژه‌های بعدی"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04 — BOTTOM TRIPTYCH FEATURE STRIP */}
      <section className="border-t border-charcoal-border bg-charcoal">
        <div className="mx-auto grid max-w-[1440px] lg:grid-cols-12">
          <div className="relative flex flex-col justify-center overflow-hidden border-b border-charcoal-border bg-[#17191C] px-7 py-12 lg:col-span-3 lg:border-b-0 lg:border-l">
            <PhoneCall className="mb-3 h-5 w-5 text-gold" />
            <h3 className="text-xl font-extrabold text-ivory">{content.home.triptychContactTitle}</h3>
            <p className="mt-2 text-xs leading-6 text-concrete">{content.home.triptychContactDesc}</p>
            <div className="mt-6">
              <Link to="/contact" className="btn-outline-light text-xs">
                <span>تماس با ما</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="relative grid items-center overflow-hidden border-b border-charcoal-border bg-[#1D1F23] sm:grid-cols-2 lg:col-span-5 lg:border-b-0 lg:border-l">
            <div className="px-7 py-10">
              <div className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-gold">
                <Box className="h-3.5 w-3.5" />
                تصویرسازی سه‌بعدی
              </div>
              <h3 className="text-lg font-extrabold leading-snug text-ivory sm:text-xl">
                {content.home.triptych3dTitle}
              </h3>
              <p className="mt-2 text-xs leading-6 text-concrete">{content.home.triptych3dDesc}</p>
              <div className="mt-5">
                <Link to="/3d-modeling" className="btn-outline-light text-xs">
                  <span>مشاهده دمو</span>
                  <ArrowLeft className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
            <div className="relative h-56 overflow-hidden sm:h-full">
              <img
                src={resolveImg(content.home.triptych3dImage)}
                alt="مدل سه‌بعدی و وایرفریم"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-[#1D1F23] to-transparent" />
            </div>
          </div>

          <div className="relative flex items-center justify-between gap-4 overflow-hidden bg-ivory-warm px-7 py-10 text-charcoal lg:col-span-4">
            <div className="z-10">
              <div className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-gold-dark">
                <Palette className="h-3.5 w-3.5" />
                رندرهای واقعی متریال
              </div>
              <h3 className="text-lg font-extrabold leading-snug text-charcoal sm:text-xl">
                {content.home.triptychPaletteTitle}
              </h3>
              <p className="mt-1.5 text-xs text-charcoal/70">{content.home.triptychPaletteDesc}</p>
              <div className="mt-5 flex items-center -space-x-2 space-x-reverse">
                {['#F3E8D5', '#E0CCB2', '#B1835D', '#8C6848', '#4F5648', '#1F2124'].map((hex) => (
                  <span
                    key={hex}
                    className="h-9 w-9 rounded-full border-2 border-ivory-warm shadow-sm"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <a
                href="#color-customizer"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-charcoal transition hover:text-gold-dark"
              >
                <span>مشاهده رندرهای جایگزین</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </a>
            </div>
            <img
              src={assetUrl('images/project-bedroom-suite.jpg')}
              alt="نمونه پالت رنگی گرم"
              className="hidden h-36 w-28 shrink-0 rounded-lg object-cover shadow-md sm:block"
            />
          </div>
        </div>
      </section>

      {/* 05 — REAL PHOTOREALISTIC RENDER CUSTOMIZER */}
      <ColorPaletteCustomizer />

      {/* 06 — 2D TO 3D TRANSFORMATION */}
      <TransformationTimeline />

      {/* 07 — SOFTWARE EXPERTISE */}
      <section className="grain-overlay bg-charcoal py-20 lg:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          {/* Refined 4-pillar Deliverable Index (Zero fake numbers/awards) */}
          <div className="mb-16 grid gap-4 border-b border-charcoal-border pb-14 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                num: '01',
                title: 'نقشه‌های اجرایی دقیق',
                desc: 'پلان دیوارچینی، مبلمان، سقف کاذب، نورپردازی و جزئیات نجاری.',
                icon: Ruler,
              },
              {
                num: '02',
                title: 'مدلسازی سه‌بعدی دقیق',
                desc: 'ساخت حجم واقعی فضا و کنترل تمام تناسبات پیش از شروع اجرا.',
                icon: Box,
              },
              {
                num: '03',
                title: 'رندرهای واقعی روز و شب',
                desc: 'نمایش دقیق بازتاب سنگ، گرمای چوب و نورپردازی فیزیکی V-Ray.',
                icon: SunMoon,
              },
              {
                num: '04',
                title: 'متریال‌بورد و کد رنگ',
                desc: 'پیشنهاد ترکیبی سنگ، چوب، پارچه و رنگ با کدهای استاندارد HEX.',
                icon: Layers,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.num}
                  className="group rounded-xl border border-charcoal-border bg-charcoal-soft/55 p-6 transition-all duration-300 hover:border-gold/45 hover:bg-charcoal-soft"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <span className="font-mono text-2xl font-black text-gold/80">{item.num}</span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-gold/25 bg-gold/10 text-gold transition group-hover:bg-gold group-hover:text-charcoal">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <h3 className="text-sm font-extrabold text-ivory">{item.title}</h3>
                  <p className="mt-2 text-xs leading-6 text-concrete">{item.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="font-mono text-xs tracking-widest text-gold">
                {content.brand.designerFullName} · SOFTWARE PIPELINE
              </span>
              <h2 className="mt-2 text-3xl font-extrabold text-ivory sm:text-4xl">
                تخصص نرم‌افزاری و <span className="text-gold">استاندارد مهندسی</span>
              </h2>
            </div>
            <Link to="/software" className="btn-outline-gold text-xs">
              <span>آشنایی کامل با ابزارها</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {SOFTWARE_TOOLS.map((tool) => (
              <div
                key={tool.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-charcoal-border bg-charcoal-soft/75 transition-all duration-300 hover:border-gold/55"
              >
                <div className="aspect-[16/10] overflow-hidden bg-charcoal-deep">
                  <SmartImage
                    src={tool.outputImage}
                    alt={tool.outputLabel}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="mb-4 flex items-center gap-3.5">
                    <SoftwareBadgeIcon name={tool.name} size="md" />
                    <div>
                      <div className="font-mono text-lg font-extrabold tracking-wide text-ivory">
                        {tool.name}
                      </div>
                      <div className="text-xs text-gold">{tool.faSubtitle}</div>
                    </div>
                  </div>
                  <p className="flex-1 text-xs leading-6 text-concrete">{tool.tagline}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-charcoal-border pt-3 text-[11px] text-ivory/75">
                    <span>{tool.workflowRole}</span>
                    <CheckCircle2 className="h-3.5 w-3.5 text-gold" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 08 — FINAL CONVERSION BANNER */}
      <section className="relative overflow-hidden border-t border-charcoal-border bg-ivory py-20 text-charcoal lg:py-24">
        <div className="arch-grid-light pointer-events-none absolute inset-0" />
        <div className="relative mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-5 sm:px-8 lg:flex-row lg:items-center lg:px-12">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold tracking-widest text-gold-dark">
              MAHDIS JALILIAN STUDIO
            </span>
            <h2 className="mt-2 text-3xl font-black leading-tight text-charcoal sm:text-4xl lg:text-5xl">
              {content.home.finalCtaTitle}
            </h2>
            <p className="mt-4 text-sm leading-7 text-charcoal/70 sm:text-base">
              {content.home.finalCtaDesc}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3.5">
            <Link to="/contact" className="btn-gold px-8 py-4 text-sm">
              <span>{content.home.finalCtaButton}</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <Link to="/services" className="btn-outline-dark py-4 text-sm">
              <span>مشاهده لیست خدمات</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
