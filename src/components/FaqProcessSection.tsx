import React, { useState, useMemo } from 'react';
import {
  ChevronDown,
  MessageCircle,
  Search,
  CheckCircle2,
  CreditCard,
  Compass,
  HelpCircle,
} from 'lucide-react';
import {
  COLLABORATION_STEPS,
  DEFAULT_FAQ_ITEMS,
  FAQ_CATEGORIES,
  PAYMENT_STAGES,
  type FaqCategory,
  type FaqItem,
} from '../data/faq';
import { normalizeDigitsForPhone } from '../utils/security';

interface FaqProcessSectionProps {
  items?: FaqItem[];
  designerName?: string;
  whatsapp?: string;
  compact?: boolean;
  showProcess?: boolean;
  showPayment?: boolean;
}

export const FaqProcessSection: React.FC<FaqProcessSectionProps> = ({
  items = DEFAULT_FAQ_ITEMS,
  designerName = 'مهدیس جلیلیان',
  whatsapp = '989000000000',
  compact = false,
  showProcess = true,
  showPayment = true,
}) => {
  const [activeCat, setActiveCat] = useState<FaqCategory>('همه');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  const waDigits = normalizeDigitsForPhone(whatsapp) || '989000000000';
  const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(
    `سلام وقت بخیر، پس از مطالعه سوالات متداول برای مشاوره و استعلام هزینه طراحی داخلی در استودیو ${designerName} پیام می‌دهم.`
  )}`;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      if (activeCat !== 'همه' && it.category !== activeCat) return false;
      if (q && !`${it.question} ${it.answer} ${it.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, activeCat, query]);

  return (
    <div className="space-y-16 lg:space-y-20">
      {/* 1. Collaboration Process */}
      {showProcess && (
        <section id="collaboration-process" data-analytics-section="collaboration-process" className="bg-ivory py-14 text-charcoal lg:py-20">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className="mb-10 max-w-2xl">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-widest text-gold-dark">
                <Compass className="h-3.5 w-3.5" />
                WORKFLOW · STEP BY STEP
              </span>
              <h2 className="mt-2 text-3xl font-black text-charcoal sm:text-4xl">
                فرآیند شفاف همکاری در ۵ مرحله
              </h2>
              <p className="mt-3 text-sm leading-7 text-charcoal/70">
                از اولین پیام در واتساپ تا تحویل نهایی رندرها و لیست متریال‌ها، دقیقاً می‌دانید در
                هر مرحله چه اتفاقی می‌افتد و چه خروجی‌ای دریافت می‌کنید.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              {COLLABORATION_STEPS.map((st) => (
                <article
                  key={st.step}
                  className="flex flex-col justify-between rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm transition hover:border-gold/60"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <span className="font-mono text-2xl font-black text-gold">{st.step}</span>
                      <CheckCircle2 className="h-4 w-4 text-gold-dark/70" aria-hidden="true" />
                    </div>
                    <h3 className="text-sm font-extrabold leading-6 text-charcoal">{st.title}</h3>
                    <p className="mt-2 text-xs leading-6 text-charcoal/70">{st.description}</p>
                  </div>
                  <div className="mt-4 border-t border-charcoal/10 pt-3 text-[11px] font-semibold text-gold-dark">
                    خروجی: {st.deliverable}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 2. Transparent Payment Structure */}
      {showPayment && (
        <section id="payment-structure" data-analytics-section="payment-structure" className="border-y border-charcoal-border bg-[#141619] py-14 text-ivory lg:py-20">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className="mb-10 max-w-2xl">
              <span className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-gold">
                <CreditCard className="h-3.5 w-3.5" />
                TRANSPARENT PAYMENT STAGES
              </span>
              <h2 className="mt-2 text-3xl font-black text-ivory sm:text-4xl">
                ساختار شفاف <span className="text-gold">پرداخت مرحله‌ای</span>
              </h2>
              <p className="mt-3 text-sm leading-7 text-concrete">
                برای اطمینان خاطر کارفرما، پرداخت‌ها به‌صورت یک‌جا دریافت نمی‌شوند و دقیقاً منطبق بر
                پیشرفت واقعی و تأیید هر فاز طراحی برنامه‌ریزی می‌گردند.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {PAYMENT_STAGES.map((ps, idx) => (
                <div
                  key={ps.stage}
                  className="relative rounded-2xl border border-gold/25 bg-charcoal-soft p-6 transition hover:border-gold/60"
                >
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-gold/15 px-3 py-1 text-[11px] font-bold text-gold">
                      {ps.stage} · {ps.percentLabel}
                    </span>
                    <span className="font-mono text-sm font-bold text-ivory/35">0{idx + 1}</span>
                  </div>
                  <h3 className="text-base font-extrabold text-ivory">{ps.title}</h3>
                  <p className="mt-2.5 text-xs leading-7 text-concrete">{ps.description}</p>
                </div>
              ))}
            </div>

            <p className="mt-6 text-center text-[11px] text-concrete/80">
              هزینه و درصد دقیق هر مرحله بر اساس متراژ، نوع فضا و سطح جزئیات، پیش از شروع کار در
              پیش‌فاکتور اختصاصی توافق می‌شود.
            </p>
          </div>
        </section>
      )}

      {/* 3. FAQ Accordion */}
      <section id="faq-section" data-analytics-section="faq-section" className={compact ? 'bg-charcoal py-14 text-ivory' : 'bg-ivory py-14 text-charcoal lg:py-20'}>
        <div className="mx-auto max-w-[1040px] px-5 sm:px-8">
          <div className="mb-8 text-center">
            <span className={`inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-widest ${compact ? 'text-gold' : 'text-gold-dark'}`}>
              <HelpCircle className="h-3.5 w-3.5" />
              FAQ · FREQUENTLY ASKED QUESTIONS
            </span>
            <h2 className={`mt-2 text-3xl font-black sm:text-4xl ${compact ? 'text-ivory' : 'text-charcoal'}`}>
              سوالات متداول پیش از شروع پروژه
            </h2>
            <p className={`mx-auto mt-3 max-w-xl text-sm leading-7 ${compact ? 'text-concrete' : 'text-charcoal/70'}`}>
              پاسخ شفاف به رایج‌ترین دغدغه‌ها درباره هزینه، پرداخت، زمان تحویل، اصلاحات و طراحی
              آنلاین یا حضوری.
            </p>
          </div>

          {/* Search + Category filter */}
          {!compact && (
            <div className="mb-7 space-y-3">
              <div className="relative">
                <Search className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/45" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="جستجو در سوالات متداول (مثلاً پرداخت، زمان تحویل، بازسازی)..."
                  className="w-full rounded-xl border border-charcoal/15 bg-white py-3 pr-11 pl-4 text-xs text-charcoal outline-none transition focus:border-gold"
                />
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                {FAQ_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCat(cat)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      activeCat === cat
                        ? 'bg-charcoal text-ivory'
                        : 'border border-charcoal/15 bg-white text-charcoal/75 hover:border-gold'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Accordion List */}
          <div className="space-y-3">
            {filtered.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div
                  key={item.id}
                  className={`overflow-hidden rounded-2xl border transition ${
                    compact
                      ? isOpen
                        ? 'border-gold/55 bg-charcoal-soft'
                        : 'border-charcoal-border bg-charcoal-soft/60'
                      : isOpen
                      ? 'border-gold bg-white shadow-sm'
                      : 'border-charcoal/10 bg-white'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${item.id}`}
                    data-analytics-id={`faq:${item.id}`}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-right sm:px-6 sm:py-5"
                  >
                    <div className="min-w-0">
                      <span className={`mb-1 inline-block text-[10px] font-bold ${compact ? 'text-gold/85' : 'text-gold-dark'}`}>
                        {item.category}
                      </span>
                      <h3 className={`text-sm font-extrabold leading-6 sm:text-base ${compact ? 'text-ivory' : 'text-charcoal'}`}>
                        {item.question}
                      </h3>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-gold' : compact ? 'text-concrete' : 'text-charcoal/45'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div
                      id={`faq-panel-${item.id}`}
                      role="region"
                      className={`border-t px-5 pb-5 pt-3.5 text-xs leading-8 sm:px-6 sm:text-sm ${
                        compact
                          ? 'border-charcoal-border text-concrete'
                          : 'border-charcoal/10 text-charcoal/80'
                      }`}
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
            {filtered.length === 0 && (
              <div className="rounded-xl border border-dashed border-charcoal/20 bg-white p-8 text-center text-xs text-charcoal/60">
                سوالی مطابق عبارت جستجو پیدا نشد؛ می‌توانید مستقیم در واتساپ بپرسید.
              </div>
            )}
          </div>

          {/* Direct WhatsApp CTA */}
          <div className={`mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border p-6 text-center sm:flex-row sm:text-right ${compact ? 'border-gold/35 bg-[#1C1F24]' : 'border-gold/40 bg-charcoal text-ivory'}`}>
            <div>
              <h3 className="text-base font-extrabold text-ivory">
                هنوز سوالی در ذهن دارید؟
              </h3>
              <p className="mt-1 text-xs text-concrete">
                کافی است متراژ و عکس فضای خود را در واتساپ ارسال کنید تا رایگان راهنمایی شوید.
              </p>
            </div>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              data-analytics-id="cta:faq_whatsapp"
              className="btn-gold shrink-0 px-7 py-3 text-xs"
            >
              <MessageCircle className="h-4 w-4" />
              <span>پرسش و مشاوره در واتساپ</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
