import React from 'react';
import {
  Compass,
  Layers,
  Sparkles,
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  MessageCircle,
  Clock,
  Info,
} from 'lucide-react';
import { SOFTWARE_TOOLS } from '../data/software';
import { SoftwareBadgeIcon } from '../components/SoftwareLogos';
import { BrandLogo } from '../components/BrandLogo';
import { useCms } from '../context/CmsContext';
import { resolveSafeImage } from '../utils/resolveImage';
import { normalizeDigitsForPhone, sanitizeSafeExternalUrl } from '../utils/security';
import { usePageSeo } from '../utils/usePageSeo';
import { FaqProcessSection } from '../components/FaqProcessSection';
import { DEFAULT_FAQ_ITEMS, buildFaqJsonLd } from '../data/faq';

export const AboutContactPage: React.FC = () => {
  const { settings, getPageBySlug } = useCms();
  const pageData = getPageBySlug('about-contact');
  const heroSec = pageData?.sections.find((s) => s.id === 'about-hero');
  const contactSec = pageData?.sections.find((s) => s.id === 'contact-whatsapp');
  const brand = settings.brand;

  usePageSeo({
    title: pageData?.seoTitle || `درباره و تماس | ${brand.designerFullName}`,
    description: pageData?.seoDescription,
    canonical: 'https://mahdisjalilian.github.io/',
    ogImage: pageData?.ogImage,
    noIndex: pageData?.noIndex,
    jsonLd: buildFaqJsonLd(DEFAULT_FAQ_ITEMS.slice(0, 6)),
  });

  const studioImg = resolveSafeImage(heroSec?.image, 'images/project-office-exec.webp');
  const waDigits = normalizeDigitsForPhone(brand.whatsapp) || '989000000000';
  const waMessage = encodeURIComponent(
    `سلام وقت بخیر، برای مشاوره و ثبت سفارش طراحی داخلی در استودیو ${brand.designerFullName} پیام می‌دهم.`
  );
  const waHref = `https://wa.me/${waDigits}?text=${waMessage}`;
  const safeMapUrl = sanitizeSafeExternalUrl(brand.mapUrl);

  const content = {
    brand,
    about: {
      eyebrow: heroSec?.eyebrow || 'ABOUT MAHDIS JALILIAN STUDIO',
      titleLine1: heroSec?.heading || 'استودیو معماری داخلی',
      titleHighlight: heroSec?.headingHighlight || brand.designerFullName,
      introParagraph: heroSec?.body || '',
      studioImage: heroSec?.image || './images/project-office-exec.webp',
    },
  };

  return (
    <div className="min-h-screen bg-charcoal text-ivory">
      {/* Studio Intro Hero */}
      <section className="relative overflow-hidden border-b border-charcoal-border bg-[#141619] py-16 lg:py-24">
        <div className="arch-grid-dark pointer-events-none absolute inset-0" />
        <div className="relative mx-auto grid max-w-[1440px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
          <div className="lg:col-span-6">
            <span className="font-mono text-xs tracking-widest text-gold">
              {content.about.eyebrow} · CONTACT
            </span>
            <h1 className="mt-3 text-4xl font-black leading-tight text-ivory sm:text-5xl">
              {content.about.titleLine1}{' '}
              <span className="text-gold">{content.about.titleHighlight}</span>
            </h1>
            <p className="mt-5 text-sm leading-8 text-concrete sm:text-base">
              {content.about.introParagraph}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold w-full px-7 py-3.5 text-xs sm:w-auto sm:py-3"
              >
                <MessageCircle className="h-4 w-4" />
                <span>ثبت سفارش در واتساپ</span>
              </a>
              <a
                href="#order-whatsapp"
                className="btn-outline-gold w-full py-3 text-xs sm:w-auto"
              >
                <span>مشاهده اطلاعات تماس</span>
              </a>
            </div>
            <div className="mt-6 flex items-start gap-2 rounded-lg border border-gold/25 bg-gold/5 p-3.5 text-xs text-ivory/80">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <span>
                اطلاعات تماس، معرفی استودیو و نمونه‌کارها به‌صورت منظم و به‌روز ارائه شده‌اند.
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-xl border border-gold/30 shadow-editorial">
              <img
                src={studioImg}
                alt={`استودیو ${content.brand.designerFullName}`}
                className="aspect-[16/10] w-full object-cover object-center"
              />
              <div className="border-t border-gold/20 bg-[#17191C] px-4 py-3 sm:absolute sm:bottom-4 sm:right-4 sm:rounded-xl sm:border sm:border-gold/35 sm:bg-[#17191C]/90 sm:backdrop-blur-md">
                <BrandLogo size="sm" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Design Philosophy */}
      <section className="bg-ivory py-16 text-charcoal lg:py-20">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="mb-10 max-w-2xl">
            <span className="font-mono text-xs font-semibold tracking-widest text-gold-dark">
              DESIGN PHILOSOPHY
            </span>
            <h2 className="mt-2 text-3xl font-extrabold text-charcoal sm:text-4xl">
              فلسفه طراحی و رویکرد خلاقانه ما
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Compass,
                title: 'فضا محور و ارگونومیک',
                desc: 'پیش از انتخاب هر متریال و رنگی، جریان حرکت، نور طبیعی و نیازهای روزمره تحلیل می‌شود.',
              },
              {
                icon: Layers,
                title: 'صداقت در متریال',
                desc: 'انتخاب بافت‌های طبیعی، سنگ، چوب و نورهای لایه‌ای که با گذر زمان زیبایی خود را حفظ می‌کنند.',
              },
              {
                icon: Sparkles,
                title: 'شفافیت بصری پیش از اجرا',
                desc: 'با ارائه رندرهای واقع‌گرایانه، ریسک تغییرات پرهزینه در حین ساخت به حداقل می‌رسد.',
              },
              {
                icon: ShieldCheck,
                title: 'همراهی دقیق تا نتیجه',
                desc: 'تمرکز بر تناسبات معماری، جزئیات متریال و هارمونی کامل فضا در تمام مراحل.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-charcoal/10 bg-white p-6 shadow-sm"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-gold/15 text-gold-dark">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-extrabold text-charcoal">{item.title}</h3>
                  <p className="mt-2 text-xs leading-7 text-charcoal/70">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact Info & WhatsApp Order Section */}
      <section id="order-whatsapp" className="border-t border-charcoal-border bg-charcoal py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="mb-10 max-w-2xl">
            <span className="font-mono text-xs tracking-widest text-gold">
              DIRECT WHATSAPP ORDER & CONSULTATION
            </span>
            <h2 className="mt-2 text-3xl font-black text-ivory sm:text-4xl">
              تماس با ما و <span className="text-gold">ثبت سفارش در واتساپ</span>
            </h2>
            <p className="mt-3 text-sm leading-7 text-concrete">
              برای ثبت سفارش طراحی داخلی، دریافت مشاوره و استعلام هزینه، لطفاً به‌طور مستقیم در
              واتساپ به ما پیام دهید تا در کوتاه‌ترین زمان با شما هماهنگ شود.
            </p>
          </div>

          <div className="grid gap-10 lg:grid-cols-12">
            {/* WhatsApp Order Card (Replaces Order Form) */}
            <div className="lg:col-span-8">
              <div className="relative overflow-hidden rounded-2xl border border-gold/40 bg-gradient-to-bl from-[#1C1F24] via-charcoal-soft to-[#141619] p-5 shadow-editorial sm:p-10">
                <div className="arch-grid-dark pointer-events-none absolute inset-0 opacity-40" />
                <div className="relative z-10 flex flex-col gap-7">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-emerald-400/35 bg-emerald-500/15 text-emerald-400">
                      <MessageCircle className="h-8 w-8" />
                    </div>
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-300">
                        سریع‌ترین روش ثبت سفارش و مشاوره
                      </span>
                      <h3 className="mt-2 text-2xl font-black text-ivory sm:text-3xl">
                        {contactSec?.heading || 'برای سفارش، به واتساپ پیام دهید'}
                      </h3>
                    </div>
                  </div>

                  <p className="max-w-2xl text-sm leading-8 text-ivory/85">
                    {contactSec?.body ||
                      `ثبت سفارش در استودیو ${content.brand.designerFullName} به‌صورت مستقیم و بدون فرم انجام می‌شود. کافیست در واتساپ پیام بدهید و اطلاعات اولیه فضای خود را بفرستید تا پیشنهاد سبک، زمان‌بندی و برآورد هزینه را دریافت کنید.`}
                  </p>

                  <div className="grid gap-3 rounded-xl border border-charcoal-border bg-[#121418]/85 p-5 sm:grid-cols-2">
                    <div className="text-xs font-bold text-gold sm:col-span-2">
                      مواردی که می‌توانید در پیام واتساپ ارسال کنید:
                    </div>
                    {[
                      'نوع پروژه (مسکونی، ویلا، آشپزخانه، اداری، تجاری)',
                      'متراژ تقریبی فضای موردنظر',
                      'عکس، ویدیو یا نقشه فعلی فضا (در صورت وجود)',
                      'سبک طراحی دلخواه و بازه زمانی مدنظر',
                    ].map((tip) => (
                      <div key={tip} className="flex items-start gap-2 text-xs leading-6 text-concrete">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                        <span>{tip}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-gold w-full px-8 py-4 text-sm sm:w-auto"
                    >
                      <MessageCircle className="h-5 w-5" />
                      <span>ارسال پیام در واتساپ و ثبت سفارش</span>
                    </a>
                    <div className="rounded-xl border border-charcoal-border bg-[#121418]/90 px-4 py-2.5 text-center sm:text-right">
                      <div className="text-[10px] font-medium text-concrete">شماره واتساپ</div>
                      <div dir="ltr" className="font-mono text-sm font-bold text-gold tabular-nums">
                        +{waDigits}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Channels & Software Sidebar */}
            <aside className="space-y-6 lg:col-span-4">
              <div className="rounded-xl border border-charcoal-border bg-ivory p-7 text-charcoal shadow-editorial">
                <h3 className="text-xl font-extrabold text-charcoal">راه‌های ارتباط مستقیم</h3>
                <p className="mt-2 text-xs leading-6 text-charcoal/70">
                  اطلاعات تماس استودیو {content.brand.designerFullName}:
                </p>

                <ul className="mt-6 space-y-5 text-sm">
                  <li className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gold/20 text-gold-dark">
                      <Phone className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-taupe">شماره تماس</div>
                      <div dir="ltr" className="font-bold text-charcoal tabular-nums">
                        {content.brand.phone}
                      </div>
                    </div>
                  </li>

                  <li className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gold/20 text-gold-dark">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-taupe">ایمیل استودیو</div>
                      <div dir="ltr" className="font-bold text-charcoal">
                        {content.brand.email}
                      </div>
                    </div>
                  </li>

                  <li className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gold/20 text-gold-dark">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-taupe">آدرس استودیو</div>
                      {safeMapUrl ? (
                        <>
                          <a
                            href={safeMapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-xs font-medium leading-6 text-charcoal transition hover:text-gold-dark"
                          >
                            {content.brand.address}
                          </a>
                          <a
                            href={safeMapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-gold/45 bg-gold/10 px-4 py-2 text-[11px] font-bold text-gold-dark transition hover:bg-gold hover:text-charcoal"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>مشاهده روی نقشه گوگل</span>
                          </a>
                        </>
                      ) : (
                        <div className="text-xs font-medium leading-6 text-charcoal">
                          {content.brand.address}
                        </div>
                      )}
                    </div>
                  </li>

                  <li className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gold/20 text-gold-dark">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-taupe">ساعات پاسخ‌گویی</div>
                      <div className="text-xs font-medium text-charcoal">
                        {content.brand.workingHours}
                      </div>
                    </div>
                  </li>
                </ul>

                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold mt-7 w-full"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>گفت‌وگوی مستقیم در واتساپ</span>
                </a>
              </div>

              <div className="rounded-xl border border-charcoal-border bg-charcoal-soft p-6">
                <h4 className="mb-4 text-sm font-bold text-gold">نرم‌افزارهای تخصصی استودیو</h4>
                <div className="grid grid-cols-2 gap-3">
                  {SOFTWARE_TOOLS.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center gap-2 rounded-lg border border-charcoal-border bg-charcoal-deep px-3 py-2.5"
                    >
                      <SoftwareBadgeIcon name={t.name} size="sm" />
                      <span className="font-mono text-[11px] font-bold text-ivory">{t.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-gold/30 bg-charcoal-soft p-6">
                <div className="mb-3 flex items-center gap-2 text-sm font-bold text-gold">
                  <ShieldCheck className="h-4 w-4" />
                  تعهد حرفه‌ای مشاوره اولیه
                </div>
                <ul className="space-y-2 text-xs leading-6 text-concrete">
                  <li>• بررسی اولیه عکس و نیازهای فضای شما</li>
                  <li>• پیشنهاد سبک و متریال متناسب با بودجه</li>
                  <li>• برآورد شفاف زمان و هزینه بر اساس متراژ</li>
                  <li>• امکان برگزاری جلسات حضوری یا آنلاین</li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Transparent Process, Payment Stages & FAQ (answers objections before WhatsApp message) */}
      <FaqProcessSection
        designerName={brand.designerFullName}
        whatsapp={brand.whatsapp}
        compact
      />
    </div>
  );
};
