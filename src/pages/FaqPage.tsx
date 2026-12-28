import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { DEFAULT_FAQ_ITEMS, buildFaqJsonLd, type FaqItem } from '../data/faq';
import { FaqProcessSection } from '../components/FaqProcessSection';
import { usePageSeo } from '../utils/usePageSeo';

export const FaqPage: React.FC = () => {
  const { settings, getPageBySlug } = useCms();
  const brand = settings.brand;
  const pageData = getPageBySlug('faq');
  const faqSection = pageData?.sections.find((s) => s.id === 'faq-list');

  // Connect seamlessly to CMS edits when present, falling back to DEFAULT_FAQ_ITEMS
  const items: FaqItem[] =
    faqSection?.items && faqSection.items.length > 0
      ? faqSection.items.map((it) => ({
          id: it.id,
          category: (it.category as FaqItem['category']) || 'فرآیند و زمان',
          question: it.title,
          answer: it.description || '',
        }))
      : DEFAULT_FAQ_ITEMS;

  const faqSchema = [
    buildFaqJsonLd(items),
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'خانه', item: 'https://mahdisjalilian.github.io/' },
        { '@type': 'ListItem', position: 2, name: 'سوالات متداول و فرآیند همکاری', item: 'https://mahdisjalilian.github.io/faq.html' },
      ],
    },
  ];

  usePageSeo({
    title:
      pageData?.seoTitle ||
      `سوالات متداول، هزینه و فرآیند همکاری | استودیو ${brand.designerFullName}`,
    description:
      pageData?.seoDescription ||
      `پاسخ به سوالات متداول درباره هزینه طراحی داخلی، پرداخت مرحله‌ای، زمان تحویل، طراحی آنلاین و حضوری در استودیو معماری داخلی ${brand.designerFullName} (کرمانشاه).`,
    canonical: pageData?.seoCanonical || 'https://mahdisjalilian.github.io/faq.html',
    ogImage: pageData?.ogImage || 'https://mahdisjalilian.github.io/my-projects/real-02/view-1.webp',
    noIndex: pageData?.noIndex,
    jsonLd: faqSchema,
  });

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      {/* Editorial Hero */}
      <section className="relative overflow-hidden border-b border-charcoal-border bg-charcoal py-14 text-ivory lg:py-20">
        <div className="arch-grid-dark pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <Link
            to="/"
            className="mb-5 inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/15 bg-charcoal-soft px-4 py-2 text-xs text-ivory/85 transition hover:border-gold hover:text-gold"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            بازگشت به خانه
          </Link>
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-gold">
              <Sparkles className="h-3.5 w-3.5" />
              FAQ · PROCESS · PAYMENT TRANSPARENCY
            </span>
            <h1 className="mt-3 text-3xl font-black leading-tight text-ivory sm:text-5xl">
              سوالات متداول، <span className="text-gold">فرآیند همکاری</span> و شرایط پرداخت
            </h1>
            <p className="mt-4 text-sm leading-8 text-concrete sm:text-base">
              همه آنچه پیش از ارسال پیام برای طراحی داخلی در استودیو {brand.designerFullName} نیاز
              دارید بدانید؛ شفاف، مرحله‌به‌مرحله و بدون ابهام.
            </p>
          </div>
        </div>
      </section>

      <FaqProcessSection
        items={items}
        designerName={brand.designerFullName}
        whatsapp={brand.whatsapp}
      />
    </div>
  );
};
