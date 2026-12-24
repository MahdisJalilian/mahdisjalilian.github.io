import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Ruler, Layers, FileCheck2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { PROJECTS } from '../data/projects';
import { CadBlueprintViewer } from '../components/CadBlueprintViewer';

export const CadDrawingsPage: React.FC = () => {
  const sampleSheets = PROJECTS[0].cadImages;
  const [activeId, setActiveId] = useState(sampleSheets[1].id);
  const activeSheet = sampleSheets.find((s) => s.id === activeId) ?? sampleSheets[0];

  return (
    <div className="min-h-screen bg-charcoal text-ivory">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-charcoal-border bg-[#141619] py-16 lg:py-24">
        <div className="arch-grid-dark pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1 text-xs font-medium text-gold">
                <Ruler className="h-3.5 w-3.5" />
                طراحی دوبعدی و مهندسی اجرایی
              </span>
              <h1 className="mt-4 text-4xl font-black text-ivory sm:text-5xl">
                نقشه‌های اجرایی و <span className="text-gold">AutoCAD</span>
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-8 text-concrete sm:text-base">
                زیبایی بدون دقت اجرایی ناکامل است. تمام پلان‌های معماری، چیدمان مبلمان،
                نورپردازی، سقف کاذب و بزرگ‌نمایی جزئیات با استاندارد مهندسی آماده تحویل به
                تیم‌های اجرایی می‌شوند.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/contact" className="btn-gold">
                  <span>سفارش نقشه‌کشی اجرایی</span>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <Link to="/3d-modeling" className="btn-outline-gold">
                  <span>مشاهده تبدیل ۲D به ۳D</span>
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-gold/30 bg-charcoal-deep shadow-editorial">
                <img
                  src="./images/cad-floorplan.jpg"
                  alt="نمونه نقشه اتوکد دوبعدی"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive CAD Sheet Explorer */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-ivory sm:text-3xl">
                بررسی تعاملی ۷ شیت استاندارد اجرایی
              </h2>
              <p className="mt-2 text-sm text-concrete">
                روی شیت دلخواه کلیک کنید، لایه‌های فنی را فعال/غیرفعال نمایید و با اسکرول زوم کنید.
              </p>
            </div>
            <span className="font-mono text-xs text-gold">DWG / PDF · SCALE 1:50 & 1:25</span>
          </div>

          <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
            {sampleSheets.map((sheet) => (
              <button
                key={sheet.id}
                onClick={() => setActiveId(sheet.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition ${
                  sheet.id === activeSheet.id
                    ? 'border-gold bg-gold font-bold text-charcoal'
                    : 'border-charcoal-border bg-charcoal-soft text-ivory/80 hover:border-gold/45'
                }`}
              >
                <span className="font-mono text-[10px]">{sheet.sheetCode}</span>
                <span>{sheet.title}</span>
              </button>
            ))}
          </div>

          <CadBlueprintViewer
            drawing={activeSheet}
            areaSqm={310}
            projectTitle="پنت‌هاوس نمونه فرشته"
          />
        </div>
      </section>

      {/* Deliverables Grid */}
      <section className="border-t border-charcoal/10 bg-ivory py-16 text-charcoal lg:py-20">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <h2 className="mb-10 text-2xl font-extrabold text-charcoal sm:text-3xl">
            اقلام تحویلی در پکیج نقشه‌های اجرایی
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                title: 'پلان‌های معماری و چیدمان',
                icon: Layers,
                items: ['پلان وضع موجود و تخریب', 'پلان دیوارچینی و نازک‌کاری', 'پلان چیدمان نهایی مبلمان', 'کد ارتفاعی کف و ترازها'],
              },
              {
                title: 'پلان‌های سقف و نورپردازی',
                icon: Ruler,
                items: ['پلان سقف کاذب و دتایل باکس', 'جانمایی لاین‌های نوری و مگنت', 'نقشه کلیدبندی و سناریو نور', 'هماهنگی با دریچه‌های تاسیسات'],
              },
              {
                title: 'بزرگ‌نمایی و جزئیات نجاری',
                icon: FileCheck2,
                items: ['مقاطع و نماهای داخلی چهارطرفه', 'جزئیات کابینت آشپزخانه و جزیره', 'دتایل ترمووال و اسلب سنگ', 'جدول بازشوها و متراژ سطوح'],
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-xl border border-charcoal/10 bg-white p-7 shadow-sm"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-gold/15 text-gold-dark">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mb-4 text-lg font-extrabold text-charcoal">{card.title}</h3>
                  <ul className="space-y-2.5 text-sm text-charcoal/75">
                    {card.items.map((i) => (
                      <li key={i} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-dark" />
                        {i}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
