import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  PhoneCall,
  Sparkles,
  CheckCircle2,
  ArrowUpLeft,
  Palette,
  Box,
  SunMoon,
  Compass,
} from 'lucide-react';
import { SOFTWARE_TOOLS } from '../data/software';
import { SoftwareBadgeIcon } from '../components/SoftwareLogos';
import { SmartImage } from '../components/Skeleton';
import { useCms } from '../context/CmsContext';
import { assetUrl } from '../utils/assetUrl';
import { resolveSafeImage as resolveImg } from '../utils/resolveImage';
import { usePageSeo } from '../utils/usePageSeo';

export const HomePage: React.FC = () => {
  const { settings, publishedProjects, getPageBySlug } = useCms();
  const pageData = getPageBySlug('home');
  const heroSec = pageData?.sections.find((s) => s.id === 'home-hero');
  const stripSec = pageData?.sections.find((s) => s.id === 'home-software-strip');
  const featSec = pageData?.sections.find((s) => s.id === 'home-featured');
  const studioSec = pageData?.sections.find((s) => s.id === 'home-studio-panel');
  const ctaSec = pageData?.sections.find((s) => s.id === 'home-cta');

  usePageSeo({
    title: pageData?.seoTitle || settings.seoDefaults.siteTitle,
    description: pageData?.seoDescription || settings.seoDefaults.metaDescription,
    ogImage: pageData?.ogImage || settings.seoDefaults.defaultOgImage,
    noIndex: pageData?.noIndex,
  });

  const content = {
    brand: settings.brand,
    home: {
      heroEyebrow: heroSec?.eyebrow || `استودیو معماری داخلی ${settings.brand.designerFullName}`,
      heroTitleLine1: heroSec?.heading || 'از ایده تا واقعیت؛',
      heroTitleLine2: heroSec?.headingHighlight || `فضاهایی با امضای ${settings.brand.designerFullName}`,
      heroDescription: heroSec?.subheading || '',
      heroPrimaryCta: heroSec?.ctaLabel || 'مشاهده نمونه‌کارها',
      heroSecondaryCta: heroSec?.secondaryCtaLabel || 'ثبت سفارش پروژه',
      toolsLabel: stripSec?.heading || 'ابزارهای تخصصی ما:',
      toolsBannerCaption2: stripSec?.subheading || `توسط استودیو ${settings.brand.designerFullName}`,
      bannerImage: stripSec?.image || './images/villa-transform-banner.webp',
      featuredEyebrow: featSec?.eyebrow || 'PORTFOLIO',
      featuredTitle: featSec?.heading || 'پروژه‌های منتخب',
      featuredDescription: featSec?.subheading || '',
      featuredCta: featSec?.ctaLabel || 'مشاهده همه پروژه‌ها',
      triptychContactTitle: studioSec?.eyebrow || 'بیایید با هم خلق کنیم...',
      triptychContactDesc: studioSec?.subheading || '',
      finalCtaTitle: ctaSec?.heading || 'فضای خود را به استودیو ما بسپارید',
      finalCtaDesc: ctaSec?.subheading || '',
      finalCtaButton: ctaSec?.ctaLabel || 'درخواست مشاوره و برآورد هزینه',
      heroSlides:
        heroSec?.items && heroSec.items.length > 0
          ? heroSec.items.map((it, i) => ({
              id: String(i + 1).padStart(2, '0'),
              image: it.image || './images/hero-living-night.webp',
              projectSlug: it.link || '',
              tag: it.title,
            }))
          : [
              {
                id: '01',
                image: './images/hero-living-night.webp',
                projectSlug: 'modern-panorama-penthouse',
                tag: `${settings.brand.designerFullName} · پنت‌هاوس مدرن`,
              },
            ],
    },
    projects: publishedProjects.map((p) => ({
      ...p,
      areaSqm: p.areaText,
      year: p.yearText,
    })),
  };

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
      {/* 01 — HERO SECTION (Stacked on mobile so full render is visible, cinematic split on desktop) */}
      <section
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
        className="relative flex w-full flex-col overflow-hidden bg-charcoal lg:min-h-[calc(100svh-80px)] lg:max-h-[820px] lg:flex-row lg:py-16"
      >
        {/* Background / Top Image Frame */}
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#121417] sm:aspect-[16/9] lg:absolute lg:inset-0 lg:aspect-auto lg:h-full">
          <img
            key={activeSlide.id}
            src={resolveImg(activeSlide.image)}
            alt={activeSlide.tag}
            className="h-full w-full object-cover object-center transition-opacity duration-700 lg:object-left"
          />
          {/* Mobile: subtle bottom fade only so the full render shines clearly */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#17191C] to-transparent lg:h-28" />
          {/* Desktop: cinematic right-to-left dark fade for text legibility */}
          <div className="pointer-events-none hidden lg:block lg:absolute lg:inset-0 lg:bg-gradient-to-l lg:from-[#17191C] lg:via-[#17191C]/58 lg:to-transparent" />
          <svg
            className="pointer-events-none hidden lg:block lg:absolute lg:inset-0 lg:h-full lg:w-full lg:opacity-20"
            viewBox="0 0 1440 820"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M 1020 0 L 1020 820 M 1180 0 L 1180 820 M 820 560 L 1440 560 M 900 180 L 1440 180"
              stroke="#C5A16B"
              strokeWidth="0.7"
              className="animate-arch-line"
            />
            <circle cx="1180" cy="560" r="140" stroke="#C5A16B" strokeWidth="0.6" className="animate-arch-line" />
          </svg>

          {/* Mobile slide counter + tag inside bottom of photo */}
          <div className="absolute inset-x-3 bottom-3 z-10 flex items-center justify-between gap-2 lg:hidden">
            <div dir="ltr" className="flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-[#17191C]/85 p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={prevHero}
                className="flex h-8 w-8 items-center justify-center rounded-full text-ivory transition active:bg-gold active:text-charcoal"
                aria-label="اسلاید قبلی"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-1.5 font-mono text-[11px] font-bold text-gold tabular-nums">
                {activeSlide.id}
                <span className="text-white/40"> / 0{slides.length}</span>
              </span>
              <button
                type="button"
                onClick={nextHero}
                className="flex h-8 w-8 items-center justify-center rounded-full text-ivory transition active:bg-gold active:text-charcoal"
                aria-label="اسلاید بعدی"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <span className="min-w-0 truncate rounded-full border border-white/15 bg-[#17191C]/85 px-3 py-1.5 text-[10px] font-medium text-ivory/90 backdrop-blur-md">
              {activeSlide.tag.replace(/^مهدیس جلیلیان\s*·\s*/, '')}
            </span>
          </div>
        </div>

        {/* Hero Copy & Actions */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 items-center px-5 pb-10 pt-5 sm:px-8 sm:pb-12 sm:pt-7 lg:px-12 lg:py-0">
          <div className="w-full max-w-2xl animate-fade-in-up">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-charcoal/80 px-3 py-1 text-[11px] font-medium text-gold backdrop-blur-md sm:mb-5 sm:px-3.5 sm:py-1.5 sm:text-xs">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>{content.home.heroEyebrow}</span>
            </div>

            <h1 className="text-[26px] font-black leading-[1.35] tracking-tight text-ivory sm:text-4xl sm:leading-[1.25] lg:text-[54px] lg:leading-[1.22]">
              {content.home.heroTitleLine1}
              <br />
              <span className="text-gold">{content.home.heroTitleLine2}</span>
            </h1>

            <p className="mt-3.5 max-w-md text-[13px] leading-7 text-ivory/80 sm:mt-5 sm:text-base sm:leading-8">
              {content.home.heroDescription}
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
              <Link to="/projects" className="btn-gold w-full px-7 py-3.5 sm:w-auto">
                <span>{content.home.heroPrimaryCta}</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link to="/about-contact" className="btn-outline-gold w-full py-3.5 sm:w-auto">
                <span>{content.home.heroSecondaryCta}</span>
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 font-mono text-[11px] tracking-wider text-concrete sm:mt-9 sm:justify-start sm:gap-3">
              <span className="text-gold/90">AutoCAD</span>
              <span className="h-1 w-1 rounded-full bg-gold/60" />
              <span className="text-ivory/80">3ds Max</span>
              <span className="h-1 w-1 rounded-full bg-gold/60" />
              <span className="text-ivory/80">Revit</span>
              <span className="h-1 w-1 rounded-full bg-gold/60" />
              <span className="text-ivory/80">V-Ray</span>
            </div>

            {/* Interactive Slide Dots + Progress Indicator */}
            <div className="mt-5 flex items-center justify-center gap-2 sm:mt-8 sm:justify-start">
              {slides.map((s, idx) => {
                const active = idx === heroIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setHeroIndex(idx)}
                    aria-label={`نمایش اسلاید ${s.id}`}
                    className={`relative h-1.5 overflow-hidden rounded-full transition-all duration-300 lg:h-1 ${
                      active ? 'w-10 bg-white/25 sm:w-12' : 'w-4 bg-white/20 hover:bg-gold/60'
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
              <span className="mr-2 hidden text-[11px] text-concrete/85 lg:inline">
                {activeSlide.tag}
              </span>
            </div>
          </div>
        </div>

        {/* Desktop Left-edge Vertical Slide Counter */}
        <div className="hidden lg:flex lg:absolute lg:bottom-auto lg:left-8 lg:top-1/2 lg:z-20 lg:-translate-y-1/2 lg:flex-col lg:items-center lg:gap-3">
          <button
            type="button"
            onClick={prevHero}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-charcoal/65 text-ivory/85 backdrop-blur-sm transition hover:border-gold hover:text-gold"
            aria-label="اسلاید قبلی"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <div className="flex flex-col items-center gap-0.5 font-mono text-xs tabular-nums">
            <span className="text-base font-bold text-gold">{activeSlide.id}</span>
            <span className="h-px w-5 bg-gold/50" />
            <span className="text-[11px] text-concrete">0{slides.length}</span>
          </div>
          <button
            type="button"
            onClick={nextHero}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-charcoal/65 text-ivory/85 backdrop-blur-sm transition hover:border-gold hover:text-gold"
            aria-label="اسلاید بعدی"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* 02 — SOFTWARE STRIP */}
      <section className="relative border-y border-charcoal-border bg-[#141619]">
        <div className="mx-auto grid max-w-[1440px] items-center gap-5 px-5 py-6 sm:px-8 lg:grid-cols-12 lg:gap-6 lg:px-12 lg:py-0">
          <div className="flex flex-col items-center gap-4 lg:col-span-5 lg:flex-row lg:justify-start lg:gap-7 lg:py-2">
            <span className="shrink-0 whitespace-nowrap text-xs font-semibold text-ivory/90 sm:text-sm">
              {content.home.toolsLabel}
            </span>
            <div className="grid w-full max-w-sm grid-cols-4 gap-3 sm:max-w-none sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-6">
              {SOFTWARE_TOOLS.map((tool) => (
                <Link
                  key={tool.id}
                  to="/software"
                  className="group flex flex-col items-center gap-1.5 transition-transform hover:-translate-y-0.5"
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
            <Link
              to="/projects"
              className="group relative block aspect-[16/7] max-h-36 overflow-hidden rounded-xl border border-charcoal-border/60 lg:aspect-auto lg:h-28 lg:rounded-none lg:border-0"
            >
              <img
                src={resolveImg(content.home.bannerImage)}
                alt="طراحی داخلی و رندرینگ معماری"
                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />
              <div className="pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:left-0 lg:w-16 lg:bg-gradient-to-r lg:from-[#141619] lg:to-transparent" />
              <div className="pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:right-0 lg:w-16 lg:bg-gradient-to-l lg:from-[#141619] lg:to-transparent" />
            </Link>
          </div>

          <div className="text-center lg:col-span-2 lg:text-right">
            <Link
              to="/projects"
              className="group inline-flex flex-col text-sm font-semibold leading-6 text-ivory transition hover:text-gold"
            >
              <span>طراحی و تصویرسازی</span>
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
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to="/projects" className="btn-outline-dark w-full text-xs sm:w-auto">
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
                    className="group relative aspect-[16/10] overflow-hidden border-b border-white/15 bg-charcoal sm:aspect-[4/3.5] lg:aspect-[3.2/4] lg:border-b-0 lg:border-l"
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
                        {proj.category} · {String(proj.areaSqm).trim() && /^\d+([.,]\d+)?$/.test(String(proj.areaSqm).trim()) ? `${proj.areaSqm} م²` : proj.areaSqm}
                      </span>
                      <h3 className="mt-1 text-sm font-bold text-ivory transition-colors group-hover:text-gold">
                        {proj.title}
                      </h3>
                      <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-ivory/85 transition-opacity duration-300 lg:opacity-0 lg:group-hover:opacity-100">
                        <span>مشاهده پروژه</span>
                        <ArrowUpLeft className="h-3.5 w-3.5 text-gold" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Mobile: dedicated control bar below cards so buttons never cover image text */}
              <div className="flex items-center justify-between border-t border-charcoal/10 bg-ivory-soft px-5 py-3 lg:absolute lg:bottom-3 lg:left-3 lg:z-10 lg:rounded-full lg:border-0 lg:bg-charcoal/85 lg:p-1 lg:backdrop-blur-md">
                <span className="text-[11px] font-semibold text-charcoal/70 lg:hidden">
                  جابجایی بین پروژه‌های منتخب
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCarouselOffset((o) => Math.max(0, o - 1))}
                    disabled={carouselOffset === 0}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-charcoal/15 bg-white text-charcoal transition hover:bg-gold hover:text-charcoal disabled:opacity-30 lg:h-8 lg:w-8 lg:border-0 lg:bg-transparent lg:text-ivory"
                    aria-label="پروژه‌های قبلی"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCarouselOffset((o) => Math.min(maxOffset, o + 1))}
                    disabled={carouselOffset >= maxOffset}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-charcoal/15 bg-white text-charcoal transition hover:bg-gold hover:text-charcoal disabled:opacity-30 lg:h-8 lg:w-8 lg:border-0 lg:bg-transparent lg:text-ivory"
                    aria-label="پروژه‌های بعدی"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04 — CLEAN TWO-PANEL STUDIO FEATURE STRIP */}
      <section className="border-t border-charcoal-border bg-charcoal">
        <div className="mx-auto grid max-w-[1440px] lg:grid-cols-12">
          <div className="relative flex flex-col justify-center overflow-hidden border-b border-charcoal-border bg-[#17191C] px-7 py-12 lg:col-span-5 lg:border-b-0 lg:border-l lg:px-12">
            <PhoneCall className="mb-3 h-5 w-5 text-gold" />
            <h3 className="text-2xl font-extrabold text-ivory">{content.home.triptychContactTitle}</h3>
            <p className="mt-2.5 max-w-md text-sm leading-7 text-concrete">
              {content.home.triptychContactDesc}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link to="/about-contact" className="btn-gold w-full text-xs sm:w-auto">
                <span>درباره ما و ثبت سفارش</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </Link>
              <Link to="/services" className="btn-outline-light w-full text-xs sm:w-auto">
                <span>مشاهده خدمات</span>
              </Link>
            </div>
          </div>

          <div className="relative grid items-center overflow-hidden bg-ivory-warm text-charcoal sm:grid-cols-2 lg:col-span-7">
            <div className="order-2 px-6 py-8 sm:order-1 sm:px-7 sm:py-10 lg:px-10">
              <div className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-gold-dark">
                <Compass className="h-3.5 w-3.5" />
                استودیو {content.brand.designerFullName}
              </div>
              <h3 className="text-xl font-black leading-snug text-charcoal sm:text-2xl">
                طراحی داخلی مدرن با امضای اختصاصی
              </h3>
              <p className="mt-2.5 text-xs leading-6 text-charcoal/75 sm:text-sm">
                ترکیب خلاقیت معماری، انتخاب دقیق متریال، نورپردازی لایه‌ای و تصویرسازی واقع‌گرایانه
                برای فضاهای مسکونی، ویلایی و تجاری.
              </p>
              <div className="mt-5">
                <Link to="/software" className="btn-outline-dark w-full text-xs sm:w-auto">
                  <span>آشنایی با ابزارها و تخصص‌ها</span>
                  <ArrowLeft className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
            <div className="relative order-1 aspect-[16/10] w-full overflow-hidden sm:order-2 sm:aspect-auto sm:h-full">
              <img
                src={assetUrl(studioSec?.image || 'my-projects/real-04-spa/view-3.webp')}
                alt={studioSec?.imageAlt || 'نمونه طراحی داخلی استودیو مهدیس جلیلیان'}
                className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-105"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 05 — DELIVERABLES & SOFTWARE EXPERTISE */}
      <section className="grain-overlay bg-charcoal py-20 lg:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          {/* 4-pillar Studio Deliverable Index */}
          <div className="mb-16 grid gap-4 border-b border-charcoal-border pb-14 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                num: '01',
                title: 'کانسپت و چیدمان اختصاصی',
                desc: 'طراحی فضا متناسب با سبک زندگی، نیازهای عملکردی و زیبایی‌شناسی مدرن.',
                icon: Compass,
              },
              {
                num: '02',
                title: 'مدلسازی و جزئیات معماری',
                desc: 'بررسی دقیق حجم، تناسبات سقف، پنل‌های چوبی و مبلمان پیش از شروع اجرا.',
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
                icon: Palette,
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

      {/* 06 — FINAL CONVERSION BANNER */}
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
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
            <Link to="/about-contact" className="btn-gold w-full px-8 py-4 text-sm sm:w-auto">
              <span>{content.home.finalCtaButton}</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <Link to="/services" className="btn-outline-dark w-full py-4 text-sm sm:w-auto">
              <span>مشاهده لیست خدمات</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
