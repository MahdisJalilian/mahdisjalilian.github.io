import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Layers, Sparkles, ShieldCheck, ArrowLeft, Info } from 'lucide-react';
import { SOFTWARE_TOOLS } from '../data/software';
import { SoftwareBadgeIcon } from '../components/SoftwareLogos';
import { useSiteContent } from '../context/SiteContentContext';
import { assetUrl } from '../utils/assetUrl';

export const AboutPage: React.FC = () => {
  const { content } = useSiteContent();
  const studioImg =
    content.about.studioImage.startsWith('data:') || content.about.studioImage.startsWith('http')
      ? content.about.studioImage
      : assetUrl(content.about.studioImage);

  return (
    <div className="min-h-screen bg-charcoal text-ivory">
      {/* Studio Intro Hero */}
      <section className="relative overflow-hidden border-b border-charcoal-border bg-[#141619] py-16 lg:py-24">
        <div className="arch-grid-dark pointer-events-none absolute inset-0" />
        <div className="relative mx-auto grid max-w-[1440px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
          <div className="lg:col-span-6">
            <span className="font-mono text-xs tracking-widest text-gold">
              {content.about.eyebrow}
            </span>
            <h1 className="mt-3 text-4xl font-black leading-tight text-ivory sm:text-5xl">
              {content.about.titleLine1}{' '}
              <span className="text-gold">{content.about.titleHighlight}</span>
            </h1>
            <p className="mt-5 text-sm leading-8 text-concrete sm:text-base">
              {content.about.introParagraph}
            </p>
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
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy & Creative Approach */}
      <section className="bg-ivory py-16 text-charcoal lg:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="mb-12 max-w-2xl">
            <span className="font-mono text-xs font-semibold tracking-widest text-gold-dark">
              DESIGN PHILOSOPHY
            </span>
            <h2 className="mt-2 text-3xl font-extrabold text-charcoal sm:text-4xl">
              فلسفه طراحی و رویکرد خلاقانه ما
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Compass,
                title: 'فضا محور و ارگونومیک',
                desc: 'پیش از هر متریال و رنگی، جریان حرکت، نور طبیعی و کاربری روزمره کاربران تحلیل می‌شود.',
              },
              {
                icon: Layers,
                title: 'صداقت در متریال',
                desc: 'انتخاب بافت‌های طبیعی، سنگ، چوب و نورهای لایه‌ای که با گذر زمان زیبایی خود را حفظ می‌کنند.',
              },
              {
                icon: Sparkles,
                title: 'شفافیت بصری پیش از اجرا',
                desc: 'با ارائه مدل‌های سه‌بعدی و پالت‌های جایگزین، ریسک تغییرات پرهزینه در حین ساخت به حداقل می‌رسد.',
              },
              {
                icon: ShieldCheck,
                title: 'آماده اجرا در کارگاه',
                desc: 'همراهی نقشه‌های دقیق AutoCAD و جزئیات نجاری با رندرهای نهایی برای اجرای بی‌ابهام.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-charcoal/10 bg-white p-7 shadow-sm"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-gold/15 text-gold-dark">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-extrabold text-charcoal">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-7 text-charcoal/70">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Capabilities & Pipeline */}
      <section className="border-t border-charcoal-border bg-[#141619] py-20">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs tracking-widest text-gold">WORKFLOW & TOOLS</span>
              <h2 className="mt-2 text-3xl font-extrabold text-ivory">فرآیند کاری و ابزارها</h2>
            </div>
            <Link to="/projects" className="btn-outline-gold text-xs">
              <span>مشاهده نمونه‌کارها</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {SOFTWARE_TOOLS.map((t) => (
              <div
                key={t.id}
                className="flex flex-col rounded-xl border border-charcoal-border bg-charcoal-soft/75 p-6"
              >
                <SoftwareBadgeIcon name={t.name} size="md" />
                <div className="mt-4 font-mono text-lg font-bold text-ivory">{t.name}</div>
                <div className="text-xs font-medium text-gold">{t.faSubtitle}</div>
                <p className="mt-3 text-xs leading-6 text-concrete">{t.tagline}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-xl border border-gold/30 bg-charcoal-soft p-8 text-center">
            <h3 className="text-2xl font-extrabold text-ivory">
              آماده شنیدن ایده و بررسی پروژه شما هستیم
            </h3>
            <p className="mx-auto mt-2 max-w-xl text-sm text-concrete">
              فرم درخواست مشاوره را تکمیل کنید تا در کوتاه‌ترین زمان برای جلسه آشنایی هماهنگ شود.
            </p>
            <Link to="/contact" className="btn-gold mt-6 px-8 py-3.5">
              <span>تماس و ثبت سفارش</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
