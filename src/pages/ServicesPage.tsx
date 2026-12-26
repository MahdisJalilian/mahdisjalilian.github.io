import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  LayoutGrid,
  Ruler,
  Box,
  Aperture,
  Utensils,
  BedDouble,
  Building2,
  Briefcase,
  Palette,
  Lightbulb,
  Presentation,
  ArrowLeft,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { STUDIO_SERVICES } from '../data/services';
import { resolveSafeImage } from '../utils/resolveImage';
import { useCms } from '../context/CmsContext';
import { usePageSeo } from '../utils/usePageSeo';

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Compass,
  LayoutGrid,
  Ruler,
  Box,
  Aperture,
  Utensils,
  BedDouble,
  Building2,
  Briefcase,
  Palette,
  Lightbulb,
  Presentation,
};

const CATEGORIES = ['همه', 'طراحی', 'نقشه‌کشی', 'سه‌بعدی', 'مشاوره'] as const;

export const ServicesPage: React.FC = () => {
  const { getPageBySlug } = useCms();
  const pageData = getPageBySlug('services');
  const heroSec = pageData?.sections.find((s) => s.type === 'hero');
  const listSec = pageData?.sections.find((s) => s.type === 'services');

  usePageSeo({
    title: pageData?.seoTitle || 'خدمات طراحی داخلی | استودیو مهدیس جلیلیان',
    description: pageData?.seoDescription,
    ogImage: pageData?.ogImage,
    noIndex: pageData?.noIndex,
  });

  const [activeCat, setActiveCat] = useState<string>('همه');

  const sourceServices =
    listSec?.items && listSec.items.length > 0
      ? listSec.items.map((it, i) => ({
          ...(STUDIO_SERVICES[i] ?? STUDIO_SERVICES[0]),
          id: it.id,
          title: it.title,
          fullDesc: it.description || STUDIO_SERVICES[i]?.fullDesc || '',
          duration: it.subtitle || STUDIO_SERVICES[i]?.duration || '',
          category: (it.category as 'طراحی' | 'نقشه‌کشی' | 'سه‌بعدی' | 'مشاوره') || STUDIO_SERVICES[i]?.category || 'طراحی',
          image: it.image || STUDIO_SERVICES[i]?.image || './images/hero-living.webp',
          deliverables: it.meta && it.meta.length > 0 ? it.meta : STUDIO_SERVICES[i]?.deliverables || [],
          iconName: it.iconName || STUDIO_SERVICES[i]?.iconName || 'Compass',
        }))
      : STUDIO_SERVICES;

  const items =
    activeCat === 'همه'
      ? sourceServices
      : sourceServices.filter((s) => s.category === activeCat);

  return (
    <div className="min-h-screen bg-charcoal text-ivory">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-charcoal-border bg-[#141619] py-16 lg:py-24">
        <div className="arch-grid-dark pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <span className="font-mono text-xs tracking-widest text-gold">
            {heroSec?.eyebrow || 'STUDIO SERVICES & CAPABILITIES'}
          </span>
          <h1 className="mt-3 text-4xl font-black text-ivory sm:text-5xl">
            {heroSec?.heading || 'خدمات'}{' '}
            <span className="text-gold">{heroSec?.headingHighlight || 'طراحی داخلی و معماری'}</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-8 text-concrete sm:text-base">
            {heroSec?.subheading ||
              'از ایده‌پردازی اولیه و نقشه‌کشی دقیق اجرایی تا مدلسازی سه‌بعدی، رندرینگ سینمایی و انتخاب متریال؛ ۱۲ خدمت تخصصی برای تبدیل فضای شما به محیطی ماندگار و ارزشمند.'}
          </p>

          {/* Category Filter */}
          <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="فیلتر دسته‌بندی خدمات">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={activeCat === c}
                onClick={() => setActiveCat(c)}
                className={`rounded-full border px-5 py-2 text-xs font-semibold transition ${
                  activeCat === c
                    ? 'border-gold bg-gold text-charcoal'
                    : 'border-charcoal-border bg-charcoal-soft text-ivory/80 hover:border-gold/50'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="bg-ivory py-16 text-charcoal lg:py-24">
        <div className="mx-auto grid max-w-[1440px] gap-7 px-5 sm:px-8 md:grid-cols-2 lg:grid-cols-3 lg:px-12">
          {items.map((service, idx) => {
            const Icon = ICON_MAP[service.iconName] ?? Compass;
            return (
              <article
                key={service.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-charcoal/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-editorial"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-charcoal">
                  <img
                    src={resolveSafeImage(service.image)}
                    alt={service.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-transparent to-transparent" />
                  <span className="absolute top-3 right-3 rounded-full bg-charcoal/85 px-3 py-1 text-[10px] font-semibold text-gold">
                    {service.category}
                  </span>
                  <span className="absolute bottom-3 left-3 font-mono text-xs font-bold text-ivory/80">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="mb-3 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold/15 text-gold-dark">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-extrabold text-charcoal">{service.title}</h2>
                      <div className="inline-flex items-center gap-1 text-[11px] text-taupe">
                        <Clock className="h-3 w-3" /> زمان تقریبی: {service.duration}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs leading-7 text-charcoal/75">{service.fullDesc}</p>

                  <div className="mt-5 border-t border-charcoal/10 pt-4">
                    <div className="mb-2 text-[11px] font-bold text-charcoal">خروجی‌های تحویلی:</div>
                    <ul className="space-y-1.5">
                      {service.deliverables.map((d) => (
                        <li key={d} className="flex items-center gap-2 text-xs text-charcoal/75">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-gold-dark" />
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 rounded-lg bg-ivory-soft p-3 text-[11px] text-charcoal/75">
                    <span className="font-bold text-charcoal">مراحل: </span>
                    {service.process.join(' ← ')}
                  </div>

                  <div className="mt-auto pt-5">
                    <Link to="/about-contact" className="btn-outline-dark w-full text-xs">
                      <span>درخواست برآورد هزینه این خدمت</span>
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Customer Journey */}
      <section className="border-t border-charcoal-border bg-[#141619] py-20">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="mb-12 text-center">
            <span className="font-mono text-xs tracking-widest text-gold">CUSTOMER JOURNEY</span>
            <h2 className="mt-2 text-3xl font-extrabold text-ivory">
              مسیر همکاری با استودیو مهدیس جلیلیان
            </h2>
            <p className="mt-2 text-sm text-concrete">
              چهار گام شفاف و حرفه‌ای از اولین تماس تا تحویل کامل پروژه.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { step: '01', title: 'مشاوره و ثبت نیازها', desc: 'بررسی سبک موردعلاقه، کاربری، متراژ و بودجه پروژه.' },
              { step: '02', title: 'برآورد هزینه و قرارداد', desc: 'ارائه زمان‌بندی شفاف، لیست خروجی‌ها و نقشه راه.' },
              { step: '03', title: 'طراحی و بازبینی مشترک', desc: 'ارائه پلان، مدل سه‌بعدی و اصلاحات در کنار کارفرما.' },
              { step: '04', title: 'تحویل نهایی و اجرا', desc: 'ارسال پکیج رندر 4K، متریال‌بورد و نقشه‌های CAD.' },
            ].map((j) => (
              <div
                key={j.step}
                className="rounded-xl border border-charcoal-border bg-charcoal-soft/75 p-6"
              >
                <div className="mb-4 font-mono text-3xl font-black text-gold/85">{j.step}</div>
                <h3 className="text-base font-bold text-ivory">{j.title}</h3>
                <p className="mt-2 text-xs leading-6 text-concrete">{j.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link to="/about-contact" className="btn-gold px-8 py-3.5">
              <span>شروع مشاوره رایگان و برآورد هزینه</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
