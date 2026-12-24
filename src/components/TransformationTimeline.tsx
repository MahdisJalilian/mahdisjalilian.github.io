import React, { useState } from 'react';
import { Layers, Box, Sparkles, Camera, FileCheck2, ArrowLeft } from 'lucide-react';
import { BeforeAfterSlider } from './BeforeAfterSlider';

const STEPS = [
  {
    step: '01',
    software: 'AutoCAD',
    title: 'طراحی نقشه دوبعدی در AutoCAD',
    subtitle: 'پلان، چیدمان مبلمان، اندازه‌گذاری فنی و خطوط معماری',
    description:
      'شروع تمام پروژه‌ها با برداشت دقیق و ترسیم پلان استاندارد است. در این مرحله تفکیک فضایی، سیرکولاسیون، ابعاد مبلمان و خطوط تاسیساتی با دقت میلی‌متری نهایی می‌شوند.',
    image: './images/cad-floorplan.jpg',
    imageFilter: 'none',
    highlights: ['پلان وضع موجود و پیشنهادی', 'چیدمان دقیق مبلمان', 'اندازه‌گذاری اجرایی', 'خطوط استاندارد لایه‌بندی'],
    icon: Layers,
  },
  {
    step: '02',
    software: '3ds Max',
    title: 'مدلسازی سه‌بعدی در 3ds Max',
    subtitle: 'وایرفریم، هندسه سه‌بعدی، مبلمان و جزئیات معماری',
    description:
      'پس از تایید پلان دوبعدی، تمام دیوارها، سقف کاذب، پنل‌های چوبی، سنگ‌ها و مبلمان در فضای سه‌بعدی مدلسازی می‌شوند تا تناسبات واقعی فضا پیش از رنگ‌آمیزی بررسی گردد.',
    image: './images/model-split-3d.jpg',
    imageFilter: 'grayscale(100%) brightness(1.1) contrast(1.08)',
    highlights: ['شبکه وایرفریم دقیق', 'هندسه سه‌بعدی سقف و دیوار', 'مدلسازی مبلمان معاصر', 'کنترل زاویه‌های دید دوربین'],
    icon: Box,
  },
  {
    step: '03',
    software: '3ds Max + V-Ray',
    title: 'متریال‌دهی و نورپردازی',
    subtitle: 'پیش‌نمایش بافت، انتخاب تکسچر، نورپردازی و جزئیات سطح',
    description:
      'شیدرهای واقعی برای سنگ‌های رگه‌دار، چوب گردو، پارچه بوکله و فلز برنز تنظیم می‌شوند و سناریوهای نور طبیعی و خطی در دمای رنگ دقیق چیدمان می‌گردند.',
    image: './images/project-living-modern.jpg',
    imageFilter: 'saturate(0.35) brightness(1.06) contrast(0.96)',
    highlights: ['پیش‌نمایش متریال‌های PBR', 'تنظیم بافت چوب و سنگ', 'جانمایی منابع نور مخفی', 'کنترل بازتاب و زبری سطوح'],
    icon: Sparkles,
  },
  {
    step: '04',
    software: 'V-Ray',
    title: 'رندرینگ نهایی با V-Ray',
    subtitle: 'تصویرسازی واقع‌گرایانه، نور طبیعی، بازتاب و سایه‌ها',
    description:
      'با محاسبه دقیق نورپردازی جهانی (GI) و بازتاب‌های فیزیکی، رندرهای نهایی روز و شب با کیفیتی نزدیک به عکاسی مجلات بین‌المللی معماری تولید می‌شوند.',
    image: './images/hero-living.jpg',
    imageFilter: 'none',
    highlights: ['رندر واقع‌گرایانه روز و شب', 'سایه‌های نرم و طبیعی', 'بازتاب واقعی شیشه و سنگ', 'تصحیح رنگ و کنتراست'],
    icon: Camera,
  },
  {
    step: '05',
    software: 'AutoCAD + Presentation',
    title: 'ارائه نهایی پروژه',
    subtitle: 'نقشه‌های CAD، نماهای سه‌بعدی، رندر نهایی و شیت پرزنتیشن',
    description:
      'تمام خروجی‌ها در قالب یک پکیج منظم و حرفه‌ای شامل دفترچه نقشه‌های اجرایی، تصاویر رندر نهایی، جدول متریال‌ها و شیت‌های ارائه برای کارفرما و مجری آماده تحویل است.',
    image: './images/villa-transform-banner.jpg',
    imageFilter: 'none',
    highlights: ['پکیج نقشه‌های اجرایی CAD', 'مجموعه رندرها و زوایای جایگزین', 'جدول متریال و کد رنگ', 'شیت‌های پرزنتیشن حرفه‌ای'],
    icon: FileCheck2,
  },
];

export const TransformationTimeline: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = STEPS[activeIndex];
  const Icon = current.icon;

  return (
    <section className="relative overflow-hidden border-y border-charcoal-border bg-[#141619] py-20 lg:py-28">
      <div className="arch-grid-dark pointer-events-none absolute inset-0 opacity-60" />

      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Heading */}
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3.5 py-1 text-xs font-medium text-gold">
              <Layers className="h-3.5 w-3.5" />
              روند تبدیل ایده به اجرا
            </div>
            <h2 className="text-3xl font-extrabold text-ivory sm:text-4xl lg:text-5xl">
              از نقشه دوبعدی تا <span className="text-gold">فضای واقعی</span>
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-concrete sm:text-base">
              هر پروژه در ۵ مرحله شفاف و کنترل‌شده از خطوط دقیق مهندسی به تصویرسازی سینمایی و
              دفترچه قابل اجرا تبدیل می‌شود.
            </p>
          </div>
          <div className="font-mono text-xs tracking-wider text-gold/80">
            STEP {current.step} / 05
          </div>
        </div>

        {/* Slim horizontal scrollable step selector bar */}
        <div className="no-scrollbar mb-8 flex gap-2.5 overflow-x-auto pb-1 md:grid md:grid-cols-5">
          {STEPS.map((s, idx) => {
            const active = idx === activeIndex;
            const StepIcon = s.icon;
            return (
              <button
                key={s.step}
                onClick={() => setActiveIndex(idx)}
                className={`group flex min-w-[200px] shrink-0 flex-col items-start rounded-lg border p-3.5 text-right transition-all duration-300 md:min-w-0 ${
                  active
                    ? 'border-gold bg-gold/12 shadow-goldGlow'
                    : 'border-charcoal-border bg-charcoal/70 hover:border-gold/40'
                }`}
              >
                <div className="mb-2 flex w-full items-center justify-between">
                  <span
                    className={`font-mono text-xs font-bold ${
                      active ? 'text-gold' : 'text-concrete'
                    }`}
                  >
                    STEP {s.step}
                  </span>
                  <StepIcon className={`h-4 w-4 ${active ? 'text-gold' : 'text-concrete/70'}`} />
                </div>
                <div
                  className={`text-xs font-bold leading-snug sm:text-[13px] ${
                    active ? 'text-ivory' : 'text-ivory/75'
                  }`}
                >
                  {s.title}
                </div>
                <div className="mt-1 font-mono text-[10px] text-taupe">{s.software}</div>
              </button>
            );
          })}
        </div>

        {/* Active Step Spotlight */}
        <div className="grid items-center gap-8 rounded-xl border border-charcoal-border bg-charcoal/85 p-5 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/9.6] overflow-hidden rounded-lg border border-charcoal-border bg-charcoal-deep">
              <img
                key={current.step}
                src={current.image}
                alt={current.title}
                className="h-full w-full object-cover transition-all duration-500 animate-fade-in-up"
                style={{ filter: current.imageFilter }}
              />
              <div className="absolute top-4 right-4 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-charcoal/85 px-3.5 py-1.5 text-xs font-semibold text-gold backdrop-blur-md">
                <Icon className="h-3.5 w-3.5" />
                <span>
                  مرحله {current.step} · {current.software}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div>
              <span className="font-mono text-xs text-gold">STAGE {current.step} — {current.software}</span>
              <h3 className="mt-2 text-2xl font-extrabold text-ivory sm:text-3xl">
                {current.title}
              </h3>
              <p className="mt-1 text-xs font-medium text-gold-light/90">{current.subtitle}</p>
            </div>
            <p className="text-sm leading-8 text-concrete">{current.description}</p>
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {current.highlights.map((h) => (
                <li
                  key={h}
                  className="flex items-center gap-2 rounded-md border border-charcoal-border bg-charcoal-deep/70 px-3 py-2 text-xs text-ivory/90"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                  {h}
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setActiveIndex((i) => (i + 1) % STEPS.length)}
                className="btn-gold text-xs"
              >
                <span>مشاهده مرحله بعدی</span>
                <ArrowLeft className="h-4 w-4" />
              </button>
              <span className="text-xs text-concrete">
                یا از نوار بالا هر مرحله را انتخاب کنید
              </span>
            </div>
          </div>
        </div>

        {/* Interactive Side-by-Side Comparison */}
        <div className="mt-14">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-ivory">
                مقایسه زنده قبل و بعد: از مدل وایرفریم تا رندر نهایی
              </h3>
              <p className="text-xs text-concrete">
                اسلایدر را حرکت دهید تا دقت تبدیل هندسه خام به رندر نهایی را ببینید.
              </p>
            </div>
            <span className="rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-[11px] text-gold">
              مقایسه تعاملی
            </span>
          </div>
          <BeforeAfterSlider
            beforeImage="./images/project-villa-lavasan.jpg"
            afterImage="./images/project-villa-lavasan.jpg"
            beforeLabel="مدل گلی و پیش‌نمایش نور (Clay Model)"
            afterLabel="رندر نهایی با V-Ray"
            beforeFilter="grayscale(100%) brightness(1.16) contrast(0.92)"
          />
        </div>
      </div>
    </section>
  );
};
