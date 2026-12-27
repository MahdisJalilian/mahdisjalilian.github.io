import type { ColorSwatch, MaterialItem, RenderGalleryItem } from './studio';
import type { AnalyticsIntegrationConfig } from './analytics';

export type CmsRole = 'super_admin' | 'editor' | 'author' | 'public';

export interface NavItem {
  id: string;
  label: string;
  to: string;
  enabled: boolean;
  isExternal?: boolean;
}

export interface CmsBrandSettings {
  nameFirst: string;
  nameSecond: string;
  subtitle: string;
  designerFullName: string;
  phone: string;
  email: string;
  address: string;
  mapUrl?: string;
  whatsapp: string;
  workingHours: string;
  instagramUrl: string;
  linkedinUrl: string;
  footerBio: string;
  copyrightNote: string;
  logoUrl: string;
  faviconUrl: string;
  defaultLang: 'fa' | 'en';
}

export interface CmsThemeSettings {
  charcoal: string;
  ivory: string;
  gold: string;
  maxWidth: string;
  headerStyle: 'dark-glass' | 'solid-dark' | 'ivory-editorial';
}

export interface CmsSeoDefaults {
  siteTitle: string;
  metaDescription: string;
  defaultOgImage: string;
  twitterHandle: string;
  ga4MeasurementId?: string;
  clarityProjectId?: string;
}

export interface CmsSettings {
  id: 'global';
  brand: CmsBrandSettings;
  headerNav: NavItem[];
  footerNav: NavItem[];
  theme: CmsThemeSettings;
  seoDefaults: CmsSeoDefaults;
  analyticsConfig?: Partial<AnalyticsIntegrationConfig>;
  robotsTxt: string;
  updatedBy?: string;
  updatedAt?: string;
}

export type CmsSectionType =
  | 'hero'
  | 'image_text'
  | 'full_image'
  | 'gallery'
  | 'project_grid'
  | 'text'
  | 'stats'
  | 'services'
  | 'testimonials'
  | 'cta'
  | 'contact'
  | 'video';

export interface CmsSectionItem {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  value?: string;
  image?: string;
  alt?: string;
  link?: string;
  meta?: string[];
  category?: string;
  iconName?: string;
}

export interface CmsSection {
  id: string;
  type: CmsSectionType;
  label: string;
  enabled: boolean;
  background: 'dark' | 'deep' | 'ivory' | 'ivory-warm';
  eyebrow?: string;
  heading: string;
  headingHighlight?: string;
  subheading?: string;
  body?: string;
  image?: string;
  imageMobile?: string;
  imageAlt?: string;
  focalPoint?: string;
  ctaLabel?: string;
  ctaLink?: string;
  secondaryCtaLabel?: string;
  secondaryCtaLink?: string;
  videoUrl?: string;
  items?: CmsSectionItem[];
}

export interface CmsPage {
  id: string;
  slug: string;
  title: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  seoCanonical: string;
  ogImage: string;
  noIndex: boolean;
  status: 'draft' | 'published';
  sections: CmsSection[];
  updatedBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type GalleryLayout = 'grid' | 'masonry' | 'editorial' | 'two-column';
export type ProjectStatus = 'draft' | 'published' | 'archived';

export interface BeforeAfterItem {
  id: string;
  label: string;
  beforeImage: string;
  afterImage: string;
}

export interface CmsProject {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  domain: string;
  style: string;
  roomType: string;
  location: string;
  yearText: string;
  areaText: string;
  durationText: string;
  clientName: string;
  shortDescription: string;
  concept: string;
  spatialOrganization: string;
  materialSelection: string;
  lightingStrategy: string;
  furnitureSelection: string;
  colorPsychology: string;
  coverImage: string;
  coverAlt: string;
  thumbnailImage: string;
  galleryLayout: GalleryLayout;
  gallery: RenderGalleryItem[];
  beforeAfter: BeforeAfterItem[];
  software: string[];
  stages: string[];
  palette: ColorSwatch[];
  materialBoard: MaterialItem[];
  featured: boolean;
  status: ProjectStatus;
  sortOrder: number;
  seoTitle: string;
  seoDescription: string;
  updatedBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CmsBlogCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
}

export type PostStatus = 'draft' | 'published' | 'scheduled' | 'archived';

export interface CmsBlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  featuredImage: string;
  featuredAlt: string;
  authorName: string;
  authorId?: string | null;
  categoryId?: string | null;
  tags: string[];
  readingTimeMinutes: number;
  status: PostStatus;
  publishedAt: string;
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
  canonicalUrl: string;
  updatedBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CmsMediaItem {
  id: string;
  filename: string;
  storagePath: string;
  publicUrl: string;
  mimeType: string;
  sizeBytes: number;
  width?: number | null;
  height?: number | null;
  altText: string;
  caption: string;
  folder: string;
  uploadedBy?: string;
  createdAt?: string;
}

export interface CmsRevision {
  id: string;
  entityType: 'page' | 'project' | 'post' | 'settings';
  entityId: string;
  entityTitle: string;
  snapshot: unknown;
  summary: string;
  changedBy: string;
  createdAt: string;
}

export interface CmsActivityLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  entityTitle: string;
  actorEmail: string;
  createdAt: string;
}

export interface CmsUserRoleRow {
  userId: string;
  email: string;
  displayName: string;
  role: 'super_admin' | 'editor' | 'author';
  createdAt?: string;
}

export const SECTION_TYPE_LABELS: Record<CmsSectionType, string> = {
  hero: 'هیرو اصلی',
  image_text: 'تصویر و متن',
  full_image: 'تصویر تمام‌عرض',
  gallery: 'گالری تصاویر',
  project_grid: 'شبکه پروژه‌ها',
  text: 'بلوک متنی',
  stats: 'آمار و ارقام',
  services: 'بخش خدمات',
  testimonials: 'نظرات کارفرمایان',
  cta: 'دعوت به اقدام (CTA)',
  contact: 'اطلاعات تماس و واتساپ',
  video: 'بخش ویدیو',
};
