import React from 'react';
import { Phone, Mail, MapPin, MessageCircle, Clock, ShieldCheck } from 'lucide-react';
import { OrderInquiryForm } from '../components/OrderInquiryForm';
import { useSiteContent } from '../context/SiteContentContext';

export const ContactPage: React.FC = () => {
  const { content } = useSiteContent();
  return (
    <div className="min-h-screen bg-charcoal text-ivory">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-charcoal-border bg-[#141619] py-16 lg:py-24">
        <div className="arch-grid-dark pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <span className="font-mono text-xs tracking-widest text-gold">
            CONSULTATION & ORDER INQUIRY
          </span>
          <h1 className="mt-3 text-4xl font-black text-ivory sm:text-5xl">
            تماس با ما و <span className="text-gold">ثبت سفارش پروژه</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-8 text-concrete sm:text-base">
            مشخصات پروژه، متراژ و نقشه‌ها یا تصاویر الهام‌بخش خود را ارسال کنید تا برآورد دقیق
            هزینه، زمان‌بندی و پیشنهاد اولیه طراحی در اختیار شما قرار گیرد.
          </p>
        </div>
      </section>

      {/* Main Split: Form + Info */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
          {/* Form */}
          <div className="lg:col-span-8">
            <OrderInquiryForm />
          </div>

          {/* Direct Channels Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-xl border border-charcoal-border bg-ivory p-7 text-charcoal shadow-editorial">
              <h2 className="text-xl font-extrabold text-charcoal">راه‌های ارتباط مستقیم</h2>
              <p className="mt-2 text-xs leading-6 text-charcoal/70">
                اطلاعات تماس زیر نمونه نمایشی هستند و به‌راحتی با شماره‌ها و آدرس رسمی استودیو
                جایگزین می‌شوند.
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

            <div className="rounded-xl border border-gold/30 bg-charcoal-soft p-6">
              <div className="mb-3 flex items-center gap-2 text-sm font-bold text-gold">
                <ShieldCheck className="h-4 w-4" />
                تعهد حرفه‌ای مشاوره اولیه
              </div>
              <ul className="space-y-2.5 text-xs leading-6 text-concrete">
                <li>• بررسی اولیه نقشه و عکس فضای شما پیش از قرارداد</li>
                <li>• پیشنهاد سبک، پالت رنگی و فازبندی متناسب با بودجه</li>
                <li>• برآورد شفاف زمان و هزینه بر اساس متراژ واقعی</li>
                <li>• امکان برگزاری جلسات حضوری یا آنلاین</li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};
