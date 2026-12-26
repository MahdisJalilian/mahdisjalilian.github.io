import React from 'react';
import {
  Compass,
  Layers,
  Sparkles,
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  Clock,
  Info,
} from 'lucide-react';
import { SOFTWARE_TOOLS } from '../data/software';
import { SoftwareBadgeIcon } from '../components/SoftwareLogos';
import { OrderInquiryForm } from '../components/OrderInquiryForm';
import { BrandLogo } from '../components/BrandLogo';
import { useSiteContent } from '../context/SiteContentContext';
import { assetUrl } from '../utils/assetUrl';

export const AboutContactPage: React.FC = () => {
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
              {content.about.eyebrow} · CONTACT
            </span>
            <h1 className="mt-3 text-4xl font-black leading-tight text-ivory sm:text-5xl">
              {content.about.titleLine1}{' '}
              <span className="text-gold">{content.about.titleHighlight}</span>
            </h1>
            <p className="mt-5 text-sm leading-8 text-concrete sm:text-base">
              {content.about.introParagraph}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href="#order-form" className="btn-gold px-7 py-3 text-xs">
                ثبت سفارش و درخواست مشاوره
              </a>
              <a
                href={`https://wa.me/${content.brand.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline-gold py-3 text-xs"
              >
                <MessageCircle className="h-4 w-4" />
                <span>گفت‌وگوی سریع در واتساپ</span>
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
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="absolute bottom-4 right-4 rounded-xl border border-gold/35 bg-[#17191C]/90 px-4 py-3 backdrop-blur-md">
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

      {/* Contact Info & Order Form Section */}
      <section id="order-form" className="border-t border-charcoal-border bg-charcoal py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="mb-10 max-w-2xl">
            <span className="font-mono text-xs tracking-widest text-gold">
              CONSULTATION & ORDER INQUIRY
            </span>
            <h2 className="mt-2 text-3xl font-black text-ivory sm:text-4xl">
              تماس با ما و <span className="text-gold">ثبت سفارش پروژه</span>
            </h2>
            <p className="mt-3 text-sm leading-7 text-concrete">
              مشخصات پروژه، متراژ و تصاویر الهام‌بخش خود را ارسال کنید تا برآورد هزینه، زمان‌بندی
              و پیشنهاد اولیه طراحی در اختیار شما قرار گیرد.
            </p>
          </div>

          <div className="grid gap-10 lg:grid-cols-12">
            {/* Inquiry Form */}
            <div className="lg:col-span-8">
              <OrderInquiryForm />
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
                    <div>
                      <div className="text-xs font-semibold text-taupe">آدرس استودیو</div>
                      <div className="text-xs font-medium leading-6 text-charcoal">
                        {content.brand.address}
                      </div>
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
                  href={`https://wa.me/${content.brand.whatsapp}`}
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
    </div>
  );
};
