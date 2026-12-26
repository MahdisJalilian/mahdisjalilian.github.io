import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowLeft, Cpu } from 'lucide-react';
import { SOFTWARE_TOOLS } from '../data/software';
import { SoftwareBadgeIcon } from '../components/SoftwareLogos';
import { resolveSafeImage } from '../utils/resolveImage';
import { useCms } from '../context/CmsContext';
import { usePageSeo } from '../utils/usePageSeo';

export const SoftwarePage: React.FC = () => {
  const { getPageBySlug } = useCms();
  const pageData = getPageBySlug('software');
  const heroSec = pageData?.sections.find((s) => s.type === 'hero');

  usePageSeo({
    title: pageData?.seoTitle || 'نرم‌افزارها و تخصص‌ها | استودیو مهدیس جلیلیان',
    description: pageData?.seoDescription,
    ogImage: pageData?.ogImage,
    noIndex: pageData?.noIndex,
  });

  return (
    <div className="min-h-screen bg-charcoal text-ivory">
      <section className="relative overflow-hidden border-b border-charcoal-border bg-[#141619] py-16 lg:py-24">
        <div className="arch-grid-dark pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1 text-xs font-medium text-gold">
            <Cpu className="h-3.5 w-3.5" />
            {heroSec?.eyebrow || 'ابزارهای تخصصی طراحی و تصویرسازی'}
          </span>
          <h1 className="mt-4 text-4xl font-black text-ivory sm:text-5xl">
            {heroSec?.heading || 'نرم‌افزارها و'}{' '}
            <span className="text-gold">{heroSec?.headingHighlight || 'تخصص‌های فنی'}</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-8 text-concrete sm:text-base">
            {heroSec?.subheading ||
              'جریان کاری استودیو بر پایه چهار ابزار استاندارد صنعت معماری و تصویرسازی شکل گرفته است تا دقت مهندسی و کیفیت سینمایی در کنار هم ارائه شوند.'}
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] space-y-12 px-5 sm:px-8 lg:px-12">
          {SOFTWARE_TOOLS.map((tool, index) => {
            const isReverse = index % 2 === 1;
            return (
              <article
                key={tool.id}
                className="grid items-center gap-8 overflow-hidden rounded-2xl border border-charcoal-border bg-charcoal-soft/75 p-6 shadow-editorial sm:p-8 lg:grid-cols-12 lg:p-10"
              >
                <div className={`lg:col-span-6 ${isReverse ? 'lg:order-2' : ''}`}>
                  <div className="mb-5 flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-charcoal-border bg-charcoal-deep">
                      <SoftwareBadgeIcon name={tool.name} size="lg" />
                    </div>
                    <div>
                      <span className="font-mono text-xs text-gold">{tool.workflowRole}</span>
                      <h2 className="font-mono text-2xl font-extrabold text-ivory sm:text-3xl">
                        {tool.name}
                      </h2>
                      <p className="text-xs font-medium text-gold-light">{tool.faSubtitle}</p>
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-ivory">{tool.tagline}</h3>
                  <p className="mt-3 text-sm leading-8 text-concrete">{tool.description}</p>
                  <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                    {tool.strengths.map((s) => (
                      <li
                        key={s}
                        className="flex items-start gap-2 rounded-lg border border-charcoal-border bg-charcoal-deep/70 p-3 text-xs leading-5 text-ivory/90"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={`lg:col-span-6 ${isReverse ? 'lg:order-1' : ''}`}>
                  <div className="overflow-hidden rounded-xl border border-charcoal-border bg-charcoal-deep">
                    <img
                      src={resolveSafeImage(tool.outputImage)}
                      alt={tool.outputLabel}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover"
                    />
                    <div className="flex items-center justify-between border-t border-charcoal-border px-4 py-3 text-xs text-concrete">
                      <span>{tool.outputLabel}</span>
                      <span className="font-mono text-gold">{tool.name}</span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}

          <div className="rounded-xl border border-gold/30 bg-ivory p-8 text-center text-charcoal sm:p-12">
            <h3 className="text-2xl font-extrabold">نیاز به فایل اجرایی یا رندر حرفه‌ای دارید؟</h3>
            <p className="mx-auto mt-2 max-w-xl text-sm text-charcoal/70">
              پروژه خود را ارسال کنید تا بسته متناسب با نیاز (AutoCAD، مدلسازی 3ds Max/Revit یا
              رندرینگ V-Ray) را پیشنهاد دهیم.
            </p>
            <div className="mt-6">
              <Link to="/about-contact" className="btn-gold px-8 py-3.5">
                <span>درخواست مشاوره و برآورد هزینه</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
