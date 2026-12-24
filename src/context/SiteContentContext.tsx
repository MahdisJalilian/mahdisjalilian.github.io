import React, { createContext, useContext, useState, useEffect } from 'react';
import { ProjectItem, PalettePreset } from '../types/studio';
import { PROJECTS as DEFAULT_PROJECTS } from '../data/projects';
import { PALETTE_PRESETS as DEFAULT_PALETTES } from '../data/palettes';

export interface HeroSlide {
  id: string;
  image: string;
  projectSlug: string;
  tag: string;
}

export interface SiteTheme {
  charcoal: string;
  ivory: string;
  gold: string;
}

export interface BrandContent {
  nameFirst: string;
  nameSecond: string;
  subtitle: string;
  designerFullName: string;
  phone: string;
  email: string;
  address: string;
  whatsapp: string;
  workingHours: string;
  footerBio: string;
  copyrightNote: string;
}

export interface HomeContent {
  heroEyebrow: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroDescription: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  toolsLabel: string;
  toolsBannerCaption1: string;
  toolsBannerCaption2: string;
  bannerImage: string;
  featuredEyebrow: string;
  featuredTitle: string;
  featuredDescription: string;
  featuredCta: string;
  triptychContactTitle: string;
  triptychContactDesc: string;
  triptych3dTitle: string;
  triptych3dDesc: string;
  triptych3dImage: string;
  triptychPaletteTitle: string;
  triptychPaletteDesc: string;
  finalCtaTitle: string;
  finalCtaDesc: string;
  finalCtaButton: string;
  heroSlides: HeroSlide[];
}

export interface AboutContent {
  eyebrow: string;
  titleLine1: string;
  titleHighlight: string;
  introParagraph: string;
  studioImage: string;
}

export interface SiteContentData {
  brand: BrandContent;
  theme: SiteTheme;
  home: HomeContent;
  about: AboutContent;
  projects: ProjectItem[];
  palettes: PalettePreset[];
}

export const DEFAULT_SITE_CONTENT: SiteContentData = {
  brand: {
    nameFirst: 'مهدیس',
    nameSecond: 'جلیلیان',
    subtitle: 'استودیو معماری داخلی',
    designerFullName: 'مهدیس جلیلیان',
    phone: '+98 21 0000 0000',
    email: 'studio@mahdisjalilian.example',
    address: 'تهران، منطقه ۱ — استودیو معماری داخلی مهدیس جلیلیان (قابل ویرایش)',
    whatsapp: '989000000000',
    workingHours: 'شنبه تا چهارشنبه: ۹:۳۰ تا ۱۸:۳۰',
    footerBio:
      'استودیو معماری داخلی مهدیس جلیلیان؛ متخصص طراحی داخلی معاصر، نقشه‌کشی اجرایی AutoCAD، مدلسازی سه‌بعدی و رندرینگ واقع‌گرایانه V-Ray با رویکردی دقیق، هنری و قابل اجرا.',
    copyrightNote: 'تمامی حقوق برای استودیو طراحی داخلی مهدیس جلیلیان محفوظ است. (داده‌ها قابل ویرایش در پنل ادمین)',
  },
  theme: {
    charcoal: '#17191C',
    ivory: '#F3F0E9',
    gold: '#C5A16B',
  },
  home: {
    heroEyebrow: 'استودیو معماری داخلی مهدیس جلیلیان',
    heroTitleLine1: 'از ایده تا واقعیت؛',
    heroTitleLine2: 'فضاهایی با امضای مهدیس جلیلیان',
    heroDescription:
      'طراحی داخلی لوکس، نقشه‌کشی تخصصی اجرایی، مدلسازی سه‌بعدی و رندرینگ واقع‌گرایانه در استودیو مهدیس جلیلیان.',
    heroPrimaryCta: 'مشاهده نمونه‌کارها',
    heroSecondaryCta: 'ثبت سفارش پروژه',
    toolsLabel: 'ابزارهای تخصصی ما:',
    toolsBannerCaption1: 'از نقشه تا رندر نهایی',
    toolsBannerCaption2: 'توسط استودیو مهدیس جلیلیان',
    bannerImage: './images/villa-transform-banner.jpg',
    featuredEyebrow: 'PORTFOLIO · MAHDIS JALILIAN',
    featuredTitle: 'پروژه‌های منتخب مهدیس جلیلیان',
    featuredDescription:
      'گزیده‌ای از پروژه‌های طراحی داخلی مسکونی، ویلایی، آشپزخانه و اداری با جزئیات اجرایی.',
    featuredCta: 'مشاهده همه پروژه‌ها',
    triptychContactTitle: 'بیایید با هم خلق کنیم...',
    triptychContactDesc: 'برای مشاوره مستقیم با طراح و برآورد هزینه با استودیو مهدیس جلیلیان در تماس باشید.',
    triptych3dTitle: 'تجربه طراحی سه‌بعدی و واقع‌گرایانه',
    triptych3dDesc: 'مشاهده دقیق متریال‌ها، نور روز و شب و مدل سه‌بعدی پیش از اجرا.',
    triptych3dImage: './images/model-split-3d.jpg',
    triptychPaletteTitle: 'رندرهای جایگزین رنگ و متریال',
    triptychPaletteDesc: 'انتخاب و مقایسه زنده سبک‌های واقعی برای پروژه شما',
    finalCtaTitle: 'فضای خود را به استودیو مهدیس جلیلیان بسپارید',
    finalCtaDesc:
      'نقشه یا تصویر فضای فعلی خود را ارسال کنید تا مشاوره اولیه، پیشنهاد سبک اختصاصی و برآورد شفاف هزینه را دریافت نمایید.',
    finalCtaButton: 'درخواست مشاوره و برآورد هزینه',
    heroSlides: [
      {
        id: '01',
        image: './images/hero-living-night.jpg',
        projectSlug: 'tehran-penthouse-fereshteh',
        tag: 'مهدیس جلیلیان · پنت‌هاوس فرشته (نورپردازی شب با ماه)',
      },
      {
        id: '02',
        image: './images/hero-living.jpg',
        projectSlug: 'tehran-penthouse-fereshteh',
        tag: 'مهدیس جلیلیان · پنت‌هاوس فرشته (غروب ۳۱۰ م²)',
      },
      {
        id: '03',
        image: './images/project-villa-lavasan.jpg',
        projectSlug: 'lavasan-mountain-villa',
        tag: 'مهدیس جلیلیان · ویلای کوهستانی لواسان',
      },
      {
        id: '04',
        image: './images/project-kitchen-luxury.jpg',
        projectSlug: 'fereshteh-luxury-kitchen',
        tag: 'مهدیس جلیلیان · آشپزخانه مدرن زعفرانیه',
      },
      {
        id: '05',
        image: './images/project-bedroom-suite.jpg',
        projectSlug: 'elahieh-master-suite',
        tag: 'مهدیس جلیلیان · سوئیت مستر الهیه',
      },
    ],
  },
  about: {
    eyebrow: 'ABOUT MAHDIS JALILIAN STUDIO',
    titleLine1: 'استودیو معماری داخلی',
    titleHighlight: 'مهدیس جلیلیان',
    introParagraph:
      'استودیو معماری داخلی مهدیس جلیلیان با تمرکز بر زیبایی‌شناسی معاصر، نقشه‌کشی دقیق اجرایی و تصویرسازی واقع‌گرایانه فعالیت می‌کند. هدف طراح در تمام پروژه‌ها، خلق فضاهایی آرامش‌بخش، کارآمد، منطبق با سبک زندگی کارفرما و کاملاً قابل اجرا در کارگاه است.',
    studioImage: './images/project-office-exec.jpg',
  },
  projects: DEFAULT_PROJECTS,
  palettes: DEFAULT_PALETTES,
};

const STORAGE_KEY = 'mahdis_jalilian_studio_cms_v1';

interface SiteContentContextValue {
  content: SiteContentData;
  updateContent: (updater: (prev: SiteContentData) => SiteContentData) => void;
  resetContent: () => void;
  exportJson: () => void;
  importJson: (raw: string) => boolean;
  lastSavedAt: string | null;
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

export const SiteContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<SiteContentData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<SiteContentData>;
        return {
          ...DEFAULT_SITE_CONTENT,
          ...parsed,
          brand: { ...DEFAULT_SITE_CONTENT.brand, ...(parsed.brand ?? {}) },
          theme: { ...DEFAULT_SITE_CONTENT.theme, ...(parsed.theme ?? {}) },
          home: { ...DEFAULT_SITE_CONTENT.home, ...(parsed.home ?? {}) },
          about: { ...DEFAULT_SITE_CONTENT.about, ...(parsed.about ?? {}) },
          projects: Array.isArray(parsed.projects) && parsed.projects.length > 0 ? parsed.projects : DEFAULT_PROJECTS,
          palettes: Array.isArray(parsed.palettes) && parsed.palettes.length > 0 ? parsed.palettes : DEFAULT_PALETTES,
        };
      }
    } catch {
      // Fallback safely to defaults if localStorage is corrupt
    }
    return DEFAULT_SITE_CONTENT;
  });

  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
      setLastSavedAt(
        new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    } catch {
      // Ignore quota errors gracefully
    }
  }, [content]);

  // Apply live theme CSS variables so admin panel changes colors site-wide
  useEffect(() => {
    document.documentElement.style.setProperty('--studio-charcoal', content.theme.charcoal);
    document.documentElement.style.setProperty('--studio-ivory', content.theme.ivory);
    document.documentElement.style.setProperty('--studio-gold', content.theme.gold);
  }, [content.theme]);

  const updateContent = (updater: (prev: SiteContentData) => SiteContentData) => {
    setContent((prev) => updater(prev));
  };

  const resetContent = () => {
    localStorage.removeItem(STORAGE_KEY);
    setContent(DEFAULT_SITE_CONTENT);
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mahdis-jalilian-studio-content.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = (raw: string): boolean => {
    try {
      const parsed = JSON.parse(raw) as Partial<SiteContentData>;
      if (!parsed.brand || !parsed.home) return false;
      setContent({
        ...DEFAULT_SITE_CONTENT,
        ...parsed,
        brand: { ...DEFAULT_SITE_CONTENT.brand, ...parsed.brand },
        theme: { ...DEFAULT_SITE_CONTENT.theme, ...(parsed.theme ?? {}) },
        home: { ...DEFAULT_SITE_CONTENT.home, ...parsed.home },
        about: { ...DEFAULT_SITE_CONTENT.about, ...(parsed.about ?? {}) },
        projects: Array.isArray(parsed.projects) ? parsed.projects : DEFAULT_PROJECTS,
        palettes: Array.isArray(parsed.palettes) ? parsed.palettes : DEFAULT_PALETTES,
      });
      return true;
    } catch {
      return false;
    }
  };

  return (
    <SiteContentContext.Provider
      value={{ content, updateContent, resetContent, exportJson, importJson, lastSavedAt }}
    >
      {children}
    </SiteContentContext.Provider>
  );
};

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    throw new Error('useSiteContent must be used inside SiteContentProvider');
  }
  return ctx;
}
