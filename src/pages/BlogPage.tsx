import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Clock, ArrowLeft, BookOpen } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { resolveSafeImage } from '../utils/resolveImage';
import { usePageSeo } from '../utils/usePageSeo';

const PAGE_SIZE = 6;

export const BlogPage: React.FC = () => {
  const { publishedPosts, categories, getPageBySlug } = useCms();
  const pageData = getPageBySlug('blog');
  const hero = pageData?.sections.find((s) => s.type === 'hero' && s.enabled);

  usePageSeo({
    title: pageData?.seoTitle || 'مجله معماری داخلی | استودیو مهدیس جلیلیان',
    description: pageData?.seoDescription || 'مقالات و تحلیل‌های طراحی داخلی، نورپردازی و متریال.',
    ogImage: pageData?.ogImage,
    noIndex: pageData?.noIndex,
  });

  const [activeCat, setActiveCat] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publishedPosts.filter((p) => {
      if (activeCat !== 'all' && p.categoryId !== activeCat) return false;
      if (q && !`${p.title} ${p.excerpt} ${p.tags.join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [publishedPosts, activeCat, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const featured = page === 1 && activeCat === 'all' && !search.trim() ? filtered[0] : null;
  const listSource = featured ? filtered.slice(1) : filtered;
  const paginated = listSource.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="min-h-screen bg-charcoal text-ivory">
      {/* Dark Editorial Header */}
      <section className="relative overflow-hidden border-b border-charcoal-border bg-[#141619] py-14 lg:py-20">
        <div className="arch-grid-dark pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1 text-[11px] font-medium text-gold">
            <BookOpen className="h-3.5 w-3.5" />
            {hero?.eyebrow || 'ARCHITECTURAL JOURNAL'}
          </span>
          <h1 className="mt-4 text-3xl font-black text-ivory sm:text-5xl">
            {hero?.heading || 'مجله'}{' '}
            <span className="text-gold">{hero?.headingHighlight || 'معماری داخلی'}</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-8 text-concrete sm:text-base">
            {hero?.subheading ||
              'یادداشت‌های تخصصی درباره تناسبات فضا، انتخاب متریال‌های ماندگار، نورپردازی لایه‌ای و سبک‌های معاصر.'}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveCat('all');
                  setPage(1);
                }}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  activeCat === 'all'
                    ? 'border-gold bg-gold text-charcoal'
                    : 'border-charcoal-border bg-charcoal-soft text-ivory/80 hover:border-gold/50'
                }`}
              >
                همه مقالات
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setActiveCat(c.id);
                    setPage(1);
                  }}
                  className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                    activeCat === c.id
                      ? 'border-gold bg-gold text-charcoal'
                      : 'border-charcoal-border bg-charcoal-soft text-ivory/80 hover:border-gold/50'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-concrete" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="جستجو در مقالات..."
                className="w-full rounded-full border border-charcoal-border bg-charcoal-soft py-2 pr-9 pl-4 text-xs text-ivory outline-none focus:border-gold"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Content Area */}
      <section className="bg-ivory py-14 text-charcoal lg:py-20">
        <div className="mx-auto max-w-[1440px] space-y-10 px-5 sm:px-8 lg:px-12">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-charcoal/10 bg-white p-12 text-center">
              <p className="text-base font-bold text-charcoal">مقاله‌ای با این جستجو یافت نشد.</p>
            </div>
          ) : (
            <>
              {/* Featured Article */}
              {featured && (
                <Link
                  to={`/blog/${featured.slug}`}
                  className="group grid overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm transition hover:shadow-editorial lg:grid-cols-12"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-charcoal lg:col-span-7 lg:aspect-auto">
                    <img
                      src={resolveSafeImage(featured.featuredImage)}
                      alt={featured.featuredAlt || featured.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="rounded-full bg-gold/20 px-3 py-1 font-bold text-gold-dark">
                        مقاله ویژه
                      </span>
                      <span className="inline-flex items-center gap-1 text-taupe">
                        <Clock className="h-3.5 w-3.5" /> {featured.readingTimeMinutes} دقیقه مطالعه
                      </span>
                    </div>
                    <h2 className="mt-4 text-2xl font-black leading-snug text-charcoal transition group-hover:text-gold-dark sm:text-3xl">
                      {featured.title}
                    </h2>
                    <p className="mt-3 text-sm leading-7 text-charcoal/75">{featured.excerpt}</p>
                    <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-charcoal group-hover:text-gold-dark">
                      <span>مطالعه مقاله</span>
                      <ArrowLeft className="h-4 w-4 text-gold-dark" />
                    </div>
                  </div>
                </Link>
              )}

              {/* Grid */}
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {paginated.map((post) => {
                  const cat = categories.find((c) => c.id === post.categoryId);
                  return (
                    <Link
                      key={post.id}
                      to={`/blog/${post.slug}`}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-editorial"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden bg-charcoal">
                        <img
                          src={resolveSafeImage(post.featuredImage)}
                          alt={post.featuredAlt || post.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        {cat && (
                          <span className="absolute top-3 right-3 rounded-full bg-charcoal/85 px-3 py-1 text-[10px] font-semibold text-gold backdrop-blur-sm">
                            {cat.name}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <div className="mb-2 flex items-center gap-3 text-[11px] text-taupe">
                          <span>{post.authorName}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {post.readingTimeMinutes} دقیقه
                          </span>
                        </div>
                        <h3 className="text-base font-extrabold leading-snug text-charcoal transition group-hover:text-gold-dark">
                          {post.title}
                        </h3>
                        <p className="mt-2 line-clamp-2 flex-1 text-xs leading-6 text-charcoal/70">
                          {post.excerpt}
                        </p>
                        <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-charcoal group-hover:text-gold-dark">
                          <span>ادامه مطلب</span>
                          <ArrowLeft className="h-3.5 w-3.5 text-gold-dark" />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setPage(num)}
                      className={`h-9 w-9 rounded-full text-xs font-bold transition ${
                        num === page
                          ? 'bg-charcoal text-gold'
                          : 'border border-charcoal/20 bg-white text-charcoal hover:border-gold-dark'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
};
