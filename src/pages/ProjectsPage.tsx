import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  SlidersHorizontal,
  ArrowUpLeft,
  Maximize2,
  Calendar,
  RotateCcw,
  Layers,
  Search,
  X,
} from 'lucide-react';
import {
  ALL_CATEGORIES,
  ALL_STYLES,
  ALL_ROOMS,
  ALL_DOMAINS,
} from '../data/projects';
import { useCms } from '../context/CmsContext';
import { ProjectCardSkeleton, SmartImage } from '../components/Skeleton';
import { usePageSeo } from '../utils/usePageSeo';
import { trackEvent } from '../utils/analytics';

export const ProjectsPage: React.FC = () => {
  const { publishedProjects, getPageBySlug } = useCms();
  const pageData = getPageBySlug('projects');
  const hero = pageData?.sections.find((s) => s.type === 'hero' && s.enabled);

  usePageSeo({
    title: pageData?.seoTitle || 'نمونه‌کارها | استودیو معماری داخلی مهدیس جلیلیان',
    description: pageData?.seoDescription,
    ogImage: pageData?.ogImage,
    noIndex: pageData?.noIndex,
  });

  const PROJECTS = publishedProjects.map((p) => ({
    ...p,
    areaSqm: p.areaText,
    year: p.yearText,
    durationWeeks: p.durationText,
  }));
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('همه');
  const [style, setStyle] = useState<string>('همه');
  const [room, setRoom] = useState<string>('همه');
  const [domain, setDomain] = useState<string>('همه');
  const [year, setYear] = useState<string>('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);
  const filterTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!sidebarOpen) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSidebarOpen(false);
        filterTriggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen]);

  const closeSidebar = () => {
    setSidebarOpen(false);
    filterTriggerRef.current?.focus();
  };

  const triggerFilter = (fn: () => void) => {
    setIsFiltering(true);
    fn();
    setTimeout(() => setIsFiltering(false), 260);
  };

  useEffect(() => {
    const q = search.trim();
    if (q.length < 2) return;
    const t = window.setTimeout(() => trackEvent('search', q), 800);
    return () => window.clearTimeout(t);
  }, [search]);

  const filtered = useMemo(() => {
    return PROJECTS.filter((p) => {
      if (
        search.trim() &&
        !`${p.title} ${p.subtitle} ${p.category} ${p.style}`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      ) {
        return false;
      }
      if (category !== 'همه' && p.category !== category) return false;
      if (style !== 'همه' && p.style !== style) return false;
      if (room !== 'همه' && p.roomType !== room) return false;
      if (domain !== 'همه' && p.domain !== domain) return false;
      if (year.trim() && !String(p.year).toLowerCase().includes(year.trim().toLowerCase())) return false;
      return true;
    });
  }, [PROJECTS, search, category, style, room, domain, year]);

  const activeFilterCount =
    [category, style, room, domain].filter((v) => v !== 'همه').length + (year.trim() ? 1 : 0);

  const resetFilters = () =>
    triggerFilter(() => {
      setSearch('');
      setCategory('همه');
      setStyle('همه');
      setRoom('همه');
      setDomain('همه');
      setYear('');
    });

  return (
    <div className="min-h-screen bg-charcoal text-ivory">
      {/* Dark Editorial Header */}
      <section className="relative overflow-hidden border-b border-charcoal-border bg-[#141619] py-12 lg:py-20">
        <div className="arch-grid-dark pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1 text-[11px] font-medium text-gold">
                <Layers className="h-3.5 w-3.5" />
                {hero?.eyebrow || 'آرشیو پروژه‌های استودیو'}
              </span>
              <h1 className="mt-3 text-3xl font-black text-ivory sm:text-5xl">
                {hero?.heading || 'گالری'}{' '}
                <span className="text-gold">{hero?.headingHighlight || 'نمونه‌کارها'}</span>
              </h1>
            </div>
            <div className="font-mono text-xs text-gold tabular-nums">
              {String(filtered.length).padStart(2, '0')} / {String(PROJECTS.length).padStart(2, '0')} پروژه
            </div>
          </div>
        </div>
      </section>

      {/* Clean Minimal Toolbar + Slidebar Trigger */}
      <section className="sticky top-[70px] z-30 border-b border-charcoal/10 bg-ivory/95 text-charcoal backdrop-blur-md lg:top-[78px]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-8 sm:py-3.5 lg:px-12">
          {/* Search Input */}
          <div className="relative w-full sm:min-w-[200px] sm:flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-taupe" />
            <input
              id="project-search"
              type="search"
              aria-label="جستجوی پروژه، سبک یا سال"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجوی پروژه، سبک یا سال..."
              className="w-full rounded-full border border-charcoal/15 bg-white py-2 pr-10 pl-4 text-xs font-medium text-charcoal outline-none transition focus:border-gold-dark"
            />
          </div>

          <div className="flex w-full items-center gap-2 sm:w-auto">
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex shrink-0 items-center justify-center gap-1 rounded-full border border-charcoal/20 bg-white px-3.5 py-2.5 text-xs font-medium text-charcoal hover:border-gold-dark sm:py-2"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>حذف فیلتر</span>
              </button>
            )}
            <button
              ref={filterTriggerRef}
              type="button"
              aria-expanded={sidebarOpen}
              aria-controls="projects-filter-drawer"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-charcoal px-4 py-2.5 text-xs font-bold text-ivory shadow-sm transition hover:bg-gold hover:text-charcoal sm:flex-initial sm:py-2"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>اسلایدبار فیلترها</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-gold font-mono text-[10px] font-bold text-charcoal">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Gallery Grid with Skeleton Shimmer */}
      <section className="bg-ivory-soft py-12 text-charcoal lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          {isFiltering ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4].map((i) => (
                <ProjectCardSkeleton key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-xl border border-charcoal/12 bg-white p-12 text-center">
              <p className="text-lg font-bold text-charcoal">پروژه‌ای با این فیلترها یافت نشد.</p>
              <button onClick={resetFilters} className="btn-gold mt-5 text-xs">
                نمایش همه پروژه‌ها
              </button>
            </div>
          ) : (
            <div className="grid gap-7 lg:grid-cols-12">
              {filtered.map((proj, index) => {
                const pattern = index % 4;
                const colSpan =
                  pattern === 0 || pattern === 3 ? 'lg:col-span-7' : 'lg:col-span-5';
                const aspect =
                  pattern === 0 || pattern === 3
                    ? 'aspect-[16/10]'
                    : 'aspect-[16/10] lg:aspect-[4/3.6]';

                return (
                  <article
                    key={proj.id}
                    className={`group flex flex-col overflow-hidden rounded-xl border border-charcoal/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-editorial ${colSpan}`}
                  >
                    <Link
                      to={`/projects/${proj.slug}`}
                      className={`relative block ${aspect} overflow-hidden bg-charcoal`}
                    >
                      <SmartImage
                        src={proj.coverImage}
                        alt={proj.title}
                        loading={index < 2 ? 'eager' : 'lazy'}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/65 via-transparent to-transparent" />
                      <div className="absolute top-3 right-3 flex flex-wrap items-center gap-1.5 sm:top-4 sm:right-4">
                        <span className="rounded-full bg-charcoal/85 px-3 py-1 text-[10px] font-medium text-gold backdrop-blur-sm">
                          {proj.category}
                        </span>
                        <span className="rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-charcoal">
                          {proj.style}
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-gold/60 bg-charcoal/85 text-gold backdrop-blur-sm transition group-hover:bg-gold group-hover:text-charcoal">
                        <Maximize2 className="h-4 w-4" />
                      </div>
                    </Link>

                    <div className="flex flex-1 flex-col justify-between p-5 sm:p-7">
                      <div>
                        <div className="mb-2 flex flex-wrap items-center gap-3 text-[11px] text-taupe">
                          <span className="tabular-nums">
                            {/^\d+([.,]\d+)?$/.test(String(proj.areaSqm).trim())
                              ? `${proj.areaSqm} مترمربع`
                              : proj.areaSqm}
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Calendar className="h-3.5 w-3.5 text-gold-dark" /> سال {proj.year}
                          </span>
                        </div>
                        <Link to={`/projects/${proj.slug}`}>
                          <h2 className="text-lg font-extrabold text-charcoal transition group-hover:text-gold-dark sm:text-2xl">
                            {proj.title}
                          </h2>
                        </Link>
                        <p className="mt-2 text-xs leading-6 text-charcoal/70 sm:text-sm sm:leading-7">
                          {proj.shortDescription}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-3 border-t border-charcoal/10 pt-4">
                        <div className="flex items-center -space-x-1.5 space-x-reverse">
                          {proj.palette.slice(0, 4).map((sw) => (
                            <span
                              key={sw.hex}
                              className="h-5 w-5 rounded-full border-2 border-white shadow-sm"
                              style={{ backgroundColor: sw.hex }}
                              title={`${sw.name} (${sw.hex})`}
                            />
                          ))}
                        </div>
                        <Link
                          to={`/projects/${proj.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-charcoal transition hover:text-gold-dark"
                        >
                          <span>مطالعه موردی پروژه</span>
                          <ArrowUpLeft className="h-4 w-4 text-gold-dark" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* === SLIDE-OUT FILTER SIDEBAR === */}
      {sidebarOpen && (
        <div
          id="projects-filter-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="فیلتر پیشرفته پروژه‌ها"
          className="fixed inset-0 z-50 flex justify-end"
        >
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={closeSidebar}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-full max-w-[360px] flex-col border-r border-charcoal-border bg-charcoal text-ivory shadow-2xl">
            <div className="flex items-center justify-between border-b border-charcoal-border px-5 py-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-gold" aria-hidden="true" />
                <h2 className="text-sm font-extrabold">فیلتر پیشرفته پروژه‌ها</h2>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                aria-label="بستن پنل فیلترها"
                onClick={closeSidebar}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-charcoal-border text-concrete hover:border-gold hover:text-gold"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
              {[
                { id: 'filter-category', label: 'نوع پروژه / دسته‌بندی', value: category, setter: setCategory, options: ALL_CATEGORIES },
                { id: 'filter-style', label: 'سبک طراحی', value: style, setter: setStyle, options: ALL_STYLES },
                { id: 'filter-room', label: 'نوع فضا', value: room, setter: setRoom, options: ALL_ROOMS },
                { id: 'filter-domain', label: 'کاربری (مسکونی / تجاری)', value: domain, setter: setDomain, options: ALL_DOMAINS },
              ].map((group) => (
                <div key={group.id}>
                  <label htmlFor={group.id} className="mb-2 block text-xs font-bold text-gold">
                    {group.label}
                  </label>
                  <select
                    id={group.id}
                    value={group.value}
                    onChange={(e) => triggerFilter(() => group.setter(e.target.value))}
                    className="w-full rounded-lg border border-charcoal-border bg-charcoal-deep px-3.5 py-2.5 text-xs font-medium text-ivory outline-none focus:border-gold"
                  >
                    {group.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
              <div>
                <label htmlFor="filter-year" className="mb-2 block text-xs font-bold text-gold">
                  سال طراحی
                </label>
                <input
                  id="filter-year"
                  type="text"
                  value={year}
                  onChange={(e) => triggerFilter(() => setYear(e.target.value))}
                  placeholder="مثلاً 1404 یا ۱۴۰۵..."
                  className="w-full rounded-lg border border-charcoal-border bg-charcoal-deep px-3.5 py-2.5 text-xs font-medium text-ivory outline-none focus:border-gold"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 border-t border-charcoal-border bg-[#141619] p-4">
              <button
                type="button"
                onClick={resetFilters}
                className="btn-outline-light flex-1 py-2.5 text-xs"
              >
                پاک‌کردن همه
              </button>
              <button
                type="button"
                onClick={closeSidebar}
                className="btn-gold flex-1 py-2.5 text-xs"
              >
                مشاهده {filtered.length} پروژه
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
