import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Send,
  Menu,
  X,
  Phone,
  Mail,
  MapPin,
  Instagram,
  Linkedin,
  ArrowUpLeft,
  Compass,
  ArrowUp,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useCms } from '../context/CmsContext';
import { sanitizeSafeExternalUrl } from '../utils/security';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { settings } = useCms();
  const brand = settings.brand;
  const safeMapUrl = sanitizeSafeExternalUrl(brand.mapUrl);
  const headerLinks = settings.headerNav.filter((n) => n.enabled);
  const footerLinks = settings.footerNav.filter((n) => n.enabled);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const { pathname } = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 36);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isHome = pathname === '/';

  return (
    <div className="flex min-h-screen flex-col bg-charcoal text-ivory">
      {/* Skip to main content (WCAG 2.2 AA) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:right-3 focus:z-[100] focus:rounded-full focus:bg-gold focus:px-5 focus:py-2.5 focus:text-xs focus:font-bold focus:text-charcoal focus:shadow-lg"
      >
        پرش به محتوای اصلی
      </a>

      {/* Persistent RTL Navigation */}
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled || !isHome
            ? 'border-b border-charcoal-border bg-[#17191C]/95 shadow-lg backdrop-blur-md'
            : 'border-b border-white/10 bg-[#17191C]/85 backdrop-blur-sm'
        }`}
      >
        <div className="mx-auto flex h-[70px] max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-8 lg:h-[78px] lg:gap-4 lg:px-10">
          <Link to="/" className="shrink-0 transition-opacity hover:opacity-90" aria-label="صفحه اصلی">
            <BrandLogo size="sm" />
          </Link>

          <nav className="hidden items-center gap-5 xl:gap-7 lg:flex" aria-label="منوی اصلی">
            {headerLinks.map((item) => (
              <NavLink
                key={item.id}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative shrink-0 whitespace-nowrap py-2 text-[13px] xl:text-[14px] font-medium transition-colors ${
                    isActive ? 'text-gold-light' : 'text-ivory hover:text-gold'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-gold" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
            <Link
              to="/about-contact"
              className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-gold/70 bg-[#1F2227] px-5 py-2.5 text-[13px] font-semibold text-ivory transition-all duration-300 hover:border-gold hover:bg-gold hover:text-charcoal"
            >
              <span>درخواست مشاوره</span>
              <Send className="h-3.5 w-3.5 text-gold transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:text-charcoal" />
            </Link>
          </div>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-charcoal-border bg-[#1F2227] text-ivory transition hover:border-gold hover:text-gold lg:hidden"
            aria-label={mobileOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>

        {/* Ultra-thin Champagne Gold Scroll Progress Bar */}
        <div className="pointer-events-none h-[2px] w-full bg-transparent">
          <div
            className="h-full bg-gradient-to-l from-gold-light via-gold to-gold-dark transition-[width] duration-150 ease-out"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      </header>

      {/* Mobile Slide-out Sidebar Drawer (OUTSIDE header so fixed covers 100vh cleanly) */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="منوی ناوبری موبایل"
          className="fixed inset-0 z-50 flex justify-end lg:hidden"
        >
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-full max-w-[310px] flex-col border-r border-charcoal-border bg-[#14161A] shadow-2xl">
            <div className="flex items-center justify-between border-b border-charcoal-border px-5 py-4">
              <BrandLogo />
              <button
                onClick={() => setMobileOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-charcoal-border bg-[#1F2227] text-ivory hover:border-gold hover:text-gold"
                aria-label="بستن منو"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex flex-1 flex-col divide-y divide-charcoal-border/60 overflow-y-auto px-5 py-3">
              {headerLinks.map((item) => (
                <NavLink
                  key={item.id}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center justify-between py-3.5 text-sm font-medium ${
                      isActive ? 'text-gold' : 'text-ivory'
                    }`
                  }
                >
                  <span>{item.label}</span>
                  <ArrowUpLeft className="h-4 w-4 opacity-50" />
                </NavLink>
              ))}
              <NavLink
                to="/software"
                className="flex items-center justify-between py-3.5 text-sm font-medium text-ivory/85"
              >
                <span>نرم‌افزارها و تخصص‌ها</span>
                <ArrowUpLeft className="h-4 w-4 opacity-50" />
              </NavLink>
            </nav>
            <div className="border-t border-charcoal-border bg-[#111215] p-5">
              <Link to="/about-contact" className="btn-gold w-full text-xs">
                <span>درخواست مشاوره و برآورد هزینه</span>
                <Send className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      )}

      <main
        id="main-content"
        tabIndex={-1}
        className={isHome ? 'flex-1 outline-none animate-page-reveal' : 'flex-1 pt-[70px] outline-none animate-page-reveal lg:pt-[78px]'}
      >
        {children}
      </main>

      {/* Floating Scroll-to-Top Button */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="بازگشت به بالای صفحه"
        className={`fixed bottom-5 left-5 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-gold/55 bg-[#17191C]/95 text-gold shadow-lg backdrop-blur-md transition-all duration-300 hover:bg-gold hover:text-charcoal ${
          scrolled ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
        }`}
      >
        <ArrowUp className="h-4 w-4" />
      </button>

      {/* Luxury Architectural Footer */}
      <footer className="border-t border-charcoal-border bg-[#121417] text-ivory">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <BrandLogo />
              <p className="mt-5 max-w-sm text-sm leading-7 text-concrete">
                {brand.footerBio}
              </p>
              <div className="mt-6 flex items-center gap-3">
                <a
                  href={brand.instagramUrl || '#instagram'}
                  target={brand.instagramUrl ? '_blank' : undefined}
                  rel={brand.instagramUrl ? 'noopener noreferrer' : undefined}
                  onClick={brand.instagramUrl ? undefined : (e) => e.preventDefault()}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-charcoal-border text-concrete transition hover:border-gold hover:text-gold"
                  aria-label="اینستاگرام"
                >
                  <Instagram className="h-4 w-4" />
                </a>
                <a
                  href={brand.linkedinUrl || '#linkedin'}
                  target={brand.linkedinUrl ? '_blank' : undefined}
                  rel={brand.linkedinUrl ? 'noopener noreferrer' : undefined}
                  onClick={brand.linkedinUrl ? undefined : (e) => e.preventDefault()}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-charcoal-border text-concrete transition hover:border-gold hover:text-gold"
                  aria-label="لینکدین"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
                <Link
                  to="/about-contact"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-charcoal-border text-concrete transition hover:border-gold hover:text-gold"
                  aria-label="تماس و مشاوره"
                >
                  <Send className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-3">
              <h3 className="mb-5 flex items-center gap-2 text-xs font-bold tracking-wider text-gold">
                <Compass className="h-3.5 w-3.5" />
                دسترسی سریع به صفحات
              </h3>
              <ul className="space-y-3 text-sm text-concrete">
                {footerLinks.map((lnk) => (
                  <li key={lnk.id}>
                    <Link to={lnk.to} className="transition hover:text-ivory">
                      {lnk.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h3 className="mb-5 text-xs font-bold tracking-wider text-gold">تخصص‌های کلیدی</h3>
              <ul className="space-y-3 text-sm text-concrete">
                <li>طراحی داخلی مسکونی</li>
                <li>طراحی ویلای لوکس</li>
                <li>آشپزخانه و کلوزت</li>
                <li>فضاهای اداری و تجاری</li>
                <li>رندرینگ واقع‌گرایانه</li>
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h3 className="mb-5 text-xs font-bold tracking-wider text-gold">ارتباط و ثبت سفارش</h3>
              <ul className="space-y-4 text-sm text-concrete">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-1 h-4 w-4 shrink-0 text-gold" />
                  {safeMapUrl ? (
                    <a
                      href={safeMapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition hover:text-gold"
                    >
                      {brand.address}
                    </a>
                  ) : (
                    <span>{brand.address}</span>
                  )}
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-gold" />
                  <span dir="ltr" className="tabular-nums">
                    {brand.phone}
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-gold" />
                  <span dir="ltr">{brand.email}</span>
                </li>
              </ul>
              <Link to="/about-contact" className="btn-outline-gold mt-6 w-full text-xs">
                شروع مشاوره با {brand.designerFullName}
              </Link>
            </div>
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-charcoal-border/70 pt-6 text-xs text-concrete/80">
            <p>
              © {new Date().getFullYear()} {brand.copyrightNote}
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tracking-wider text-gold/80">
              <span>MAHDIS JALILIAN</span>
              <span>·</span>
              <span>AUTOCAD</span>
              <span>·</span>
              <span>3DS MAX</span>
              <span>·</span>
              <span>V-RAY</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
