import React from 'react';
import { Link } from 'react-router-dom';
import { Box, ArrowLeft, Sparkles } from 'lucide-react';
import { TransformationTimeline } from '../components/TransformationTimeline';
import { RenderVariationSelector } from '../components/RenderVariationSelector';
import { ColorPaletteCustomizer } from '../components/ColorPaletteCustomizer';
import { PROJECTS } from '../data/projects';

export const Modeling3DPage: React.FC = () => {
  const flagship = PROJECTS[0];

  return (
    <div className="min-h-screen bg-charcoal text-ivory">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-charcoal-border bg-[#141619] py-16 lg:py-24">
        <div className="arch-grid-dark pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1 text-xs font-medium text-gold">
                <Box className="h-3.5 w-3.5" />
                تجربه سه‌بعدی و تصویرسازی معماری
              </span>
              <h1 className="mt-4 text-4xl font-black text-ivory sm:text-5xl">
                مدلسازی سه‌بعدی و <span className="text-gold">رندرینگ واقع‌گرایانه</span>
              </h1>
              <p className="mt-4 text-sm leading-8 text-concrete sm:text-base">
                پیش از شروع عملیات اجرایی، فضای خود را با نور واقعی، بافت متریال‌ها و چندین پالت
                جایگزین ببینید، مقایسه کنید و با اطمینان کامل تصمیم بگیرید.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/contact" className="btn-gold">
                  <span>سفارش مدلسازی و رندرینگ</span>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <a href="#variations-demo" className="btn-outline-gold">
                  <Sparkles className="h-4 w-4" />
                  <span>مقایسه نسخه‌های A تا E</span>
                </a>
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-gold/35 bg-charcoal-deep shadow-editorial">
                <img
                  src="./images/model-split-3d.jpg"
                  alt="تبدیل مدل وایرفریم به رندر نهایی"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2D to 3D Transformation Timeline */}
      <TransformationTimeline />

      {/* Render Variation Interactive Lab */}
      <section id="variations-demo" className="border-b border-charcoal-border bg-charcoal py-20 lg:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="mb-10">
            <span className="font-mono text-xs tracking-widest text-gold">
              INTERACTIVE VARIATION LAB
            </span>
            <h2 className="mt-2 text-3xl font-extrabold text-ivory sm:text-4xl">
              مقایسه زنده نسخه‌های رندر (A تا E)
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-concrete">
              بژ گرم، طوسی معاصر، دارک لوکس، چوب طبیعی و سفید مدرن — با قابلیت مقایسه قبل/بعد و
              تغییر نورپردازی روز و شب.
            </p>
          </div>
          <RenderVariationSelector
            variations={flagship.renderVariations}
            projectTitle={flagship.title}
          />
        </div>
      </section>

      {/* Color Palette Customizer */}
      <ColorPaletteCustomizer />
    </div>
  );
};
