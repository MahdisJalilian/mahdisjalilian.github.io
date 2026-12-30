import { supabase } from '../lib/supabase';
import type {
  CmsSettings,
  CmsPage,
  CmsProject,
  CmsBlogCategory,
  CmsBlogPost,
  CmsMediaItem,
  CmsRevision,
  CmsActivityLog,
  CmsUserRoleRow,
} from '../types/cms';
import {
  DEFAULT_CMS_SETTINGS,
  DEFAULT_CMS_PAGES,
  DEFAULT_CMS_PROJECTS,
  DEFAULT_BLOG_CATEGORIES,
  DEFAULT_BLOG_POSTS,
  DEFAULT_MEDIA_LIBRARY,
} from '../data/cmsDefaults';

/* ============================================================
   ROW MAPPERS (snake_case DB <-> camelCase TS)
============================================================ */

function mapSettingsFromDb(row: Record<string, unknown>): CmsSettings {
  return {
    id: 'global',
    brand: { ...DEFAULT_CMS_SETTINGS.brand, ...((row.brand as object) ?? {}) },
    headerNav: Array.isArray(row.header_nav) && row.header_nav.length > 0 ? (row.header_nav as CmsSettings['headerNav']) : DEFAULT_CMS_SETTINGS.headerNav,
    footerNav: Array.isArray(row.footer_nav) && row.footer_nav.length > 0 ? (row.footer_nav as CmsSettings['footerNav']) : DEFAULT_CMS_SETTINGS.footerNav,
    theme: { ...DEFAULT_CMS_SETTINGS.theme, ...((row.theme as object) ?? {}) },
    seoDefaults: { ...DEFAULT_CMS_SETTINGS.seoDefaults, ...((row.seo_defaults as object) ?? {}) },
    analyticsConfig: ((row.analytics_config as CmsSettings['analyticsConfig']) ?? {}),
    robotsTxt: typeof row.robots_txt === 'string' && row.robots_txt ? row.robots_txt : DEFAULT_CMS_SETTINGS.robotsTxt,
    updatedBy: (row.updated_by as string) || undefined,
    updatedAt: (row.updated_at as string) || undefined,
  };
}

function mapPageFromDb(row: Record<string, unknown>): CmsPage {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    description: String(row.description ?? ''),
    seoTitle: String(row.seo_title ?? ''),
    seoDescription: String(row.seo_description ?? ''),
    seoCanonical: String(row.seo_canonical ?? ''),
    ogImage: String(row.og_image ?? ''),
    noIndex: Boolean(row.no_index),
    status: row.status === 'draft' ? 'draft' : 'published',
    sections: Array.isArray(row.sections) ? (row.sections as CmsPage['sections']) : [],
    updatedBy: (row.updated_by as string) || undefined,
    createdAt: (row.created_at as string) || undefined,
    updatedAt: (row.updated_at as string) || undefined,
  };
}

function mapPageToDb(p: CmsPage, actor: string) {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    description: p.description,
    seo_title: p.seoTitle,
    seo_description: p.seoDescription,
    seo_canonical: p.seoCanonical,
    og_image: p.ogImage,
    no_index: p.noIndex,
    status: p.status,
    sections: p.sections,
    updated_by: actor,
  };
}

function mapProjectFromDb(row: Record<string, unknown>): CmsProject {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    subtitle: String(row.subtitle ?? ''),
    category: String(row.category ?? ''),
    domain: String(row.domain ?? ''),
    style: String(row.style ?? ''),
    roomType: String(row.room_type ?? ''),
    location: String(row.location ?? ''),
    yearText: String(row.year_text ?? '1405'),
    areaText: String(row.area_text ?? ''),
    durationText: String(row.duration_text ?? ''),
    clientName: String(row.client_name ?? ''),
    shortDescription: String(row.short_description ?? ''),
    concept: String(row.concept ?? ''),
    spatialOrganization: String(row.spatial_organization ?? ''),
    materialSelection: String(row.material_selection ?? ''),
    lightingStrategy: String(row.lighting_strategy ?? ''),
    furnitureSelection: String(row.furniture_selection ?? ''),
    colorPsychology: String(row.color_psychology ?? ''),
    coverImage: String(row.cover_image ?? ''),
    coverAlt: String(row.cover_alt ?? ''),
    thumbnailImage: String(row.thumbnail_image ?? ''),
    galleryLayout: (row.gallery_layout as CmsProject['galleryLayout']) || 'grid',
    gallery: Array.isArray(row.gallery) ? (row.gallery as CmsProject['gallery']) : [],
    beforeAfter: Array.isArray(row.before_after) ? (row.before_after as CmsProject['beforeAfter']) : [],
    software: Array.isArray(row.software) ? (row.software as string[]) : [],
    stages: Array.isArray(row.stages) ? (row.stages as string[]) : [],
    palette: Array.isArray(row.palette) ? (row.palette as CmsProject['palette']) : [],
    materialBoard: Array.isArray(row.material_board) ? (row.material_board as CmsProject['materialBoard']) : [],
    featured: Boolean(row.featured),
    status: (row.status as CmsProject['status']) || 'published',
    sortOrder: Number(row.sort_order ?? 0),
    seoTitle: String(row.seo_title ?? ''),
    seoDescription: String(row.seo_description ?? ''),
    updatedBy: (row.updated_by as string) || undefined,
    createdAt: (row.created_at as string) || undefined,
    updatedAt: (row.updated_at as string) || undefined,
  };
}

function mapProjectToDb(p: CmsProject, actor: string) {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    subtitle: p.subtitle,
    category: p.category,
    domain: p.domain,
    style: p.style,
    room_type: p.roomType,
    location: p.location,
    year_text: p.yearText,
    area_text: p.areaText,
    duration_text: p.durationText,
    client_name: p.clientName,
    short_description: p.shortDescription,
    concept: p.concept,
    spatial_organization: p.spatialOrganization,
    material_selection: p.materialSelection,
    lighting_strategy: p.lightingStrategy,
    furniture_selection: p.furnitureSelection,
    color_psychology: p.colorPsychology,
    cover_image: p.coverImage,
    cover_alt: p.coverAlt,
    thumbnail_image: p.thumbnailImage || p.coverImage,
    gallery_layout: p.galleryLayout,
    gallery: p.gallery,
    before_after: p.beforeAfter,
    software: p.software,
    stages: p.stages,
    palette: p.palette,
    material_board: p.materialBoard,
    featured: p.featured,
    status: p.status,
    sort_order: p.sortOrder,
    seo_title: p.seoTitle,
    seo_description: p.seoDescription,
    updated_by: actor,
  };
}

function mapCategoryFromDb(row: Record<string, unknown>): CmsBlogCategory {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: String(row.description ?? ''),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

function mapPostFromDb(row: Record<string, unknown>): CmsBlogPost {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    excerpt: String(row.excerpt ?? ''),
    contentHtml: String(row.content_html ?? ''),
    featuredImage: String(row.featured_image ?? ''),
    featuredAlt: String(row.featured_alt ?? ''),
    authorName: String(row.author_name ?? 'مهدیس جلیلیان'),
    authorId: (row.author_id as string) || null,
    categoryId: (row.category_id as string) || null,
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    readingTimeMinutes: Number(row.reading_time_minutes ?? 3),
    status: (row.status as CmsBlogPost['status']) || 'draft',
    publishedAt: String(row.published_at ?? new Date().toISOString()),
    seoTitle: String(row.seo_title ?? ''),
    seoDescription: String(row.seo_description ?? ''),
    ogImage: String(row.og_image ?? ''),
    canonicalUrl: String(row.canonical_url ?? ''),
    updatedBy: (row.updated_by as string) || undefined,
    createdAt: (row.created_at as string) || undefined,
    updatedAt: (row.updated_at as string) || undefined,
  };
}

function mapPostToDb(p: CmsBlogPost, actor: string, userId?: string | null) {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    content_html: p.contentHtml,
    featured_image: p.featuredImage,
    featured_alt: p.featuredAlt,
    author_name: p.authorName,
    author_id: p.authorId ?? userId ?? null,
    category_id: p.categoryId || null,
    tags: p.tags,
    reading_time_minutes: p.readingTimeMinutes,
    status: p.status,
    published_at: p.publishedAt,
    seo_title: p.seoTitle,
    seo_description: p.seoDescription,
    og_image: p.ogImage || p.featuredImage,
    canonical_url: p.canonicalUrl,
    updated_by: actor,
  };
}

function mapMediaFromDb(row: Record<string, unknown>): CmsMediaItem {
  return {
    id: String(row.id),
    filename: String(row.filename),
    storagePath: String(row.storage_path ?? ''),
    publicUrl: String(row.public_url),
    mimeType: String(row.mime_type ?? 'image/webp'),
    sizeBytes: Number(row.size_bytes ?? 0),
    width: row.width !== null && row.width !== undefined ? Number(row.width) : null,
    height: row.height !== null && row.height !== undefined ? Number(row.height) : null,
    altText: String(row.alt_text ?? ''),
    caption: String(row.caption ?? ''),
    folder: String(row.folder ?? 'general'),
    uploadedBy: (row.uploaded_by as string) || undefined,
    createdAt: (row.created_at as string) || undefined,
  };
}

function mapRevisionFromDb(row: Record<string, unknown>): CmsRevision {
  return {
    id: String(row.id),
    entityType: row.entity_type as CmsRevision['entityType'],
    entityId: String(row.entity_id),
    entityTitle: String(row.entity_title ?? ''),
    snapshot: row.snapshot,
    summary: String(row.summary ?? ''),
    changedBy: String(row.changed_by ?? ''),
    createdAt: String(row.created_at),
  };
}

function mapActivityFromDb(row: Record<string, unknown>): CmsActivityLog {
  return {
    id: String(row.id),
    action: String(row.action),
    entityType: String(row.entity_type),
    entityId: String(row.entity_id ?? ''),
    entityTitle: String(row.entity_title ?? ''),
    actorEmail: String(row.actor_email ?? ''),
    createdAt: String(row.created_at),
  };
}

/* ============================================================
   PUBLIC + ADMIN READ / WRITE API
============================================================ */

export async function fetchAllCmsData() {
  if (!supabase) return null;
  const [settingsRes, pagesRes, projectsRes, catsRes, postsRes, mediaRes] = await Promise.all([
    supabase.from('cms_settings').select('*').eq('id', 'global').maybeSingle(),
    supabase.from('cms_pages').select('*').order('slug'),
    supabase.from('cms_projects').select('*').order('sort_order', { ascending: true }).order('updated_at', { ascending: false }),
    supabase.from('cms_blog_categories').select('*').order('sort_order', { ascending: true }),
    supabase.from('cms_blog_posts').select('*').order('published_at', { ascending: false }),
    supabase.from('cms_media').select('*').order('created_at', { ascending: false }).limit(200),
  ]);

  return {
    settings: settingsRes.data ? mapSettingsFromDb(settingsRes.data as Record<string, unknown>) : null,
    pages: pagesRes.data ? (pagesRes.data as Record<string, unknown>[]).map(mapPageFromDb) : [],
    projects: projectsRes.data ? (projectsRes.data as Record<string, unknown>[]).map(mapProjectFromDb) : [],
    categories: catsRes.data ? (catsRes.data as Record<string, unknown>[]).map(mapCategoryFromDb) : [],
    posts: postsRes.data ? (postsRes.data as Record<string, unknown>[]).map(mapPostFromDb) : [],
    media: mediaRes.data ? (mediaRes.data as Record<string, unknown>[]).map(mapMediaFromDb) : [],
    errors: [settingsRes.error, pagesRes.error, projectsRes.error, catsRes.error, postsRes.error, mediaRes.error].filter(Boolean),
  };
}

export async function fetchAdminExtras() {
  if (!supabase) return { revisions: [] as CmsRevision[], activity: [] as CmsActivityLog[], roles: [] as CmsUserRoleRow[] };
  const [revRes, actRes, roleRes] = await Promise.all([
    supabase.from('cms_revisions').select('*').order('created_at', { ascending: false }).limit(100),
    supabase.from('cms_activity_log').select('*').order('created_at', { ascending: false }).limit(80),
    supabase.from('cms_user_roles').select('*').order('created_at', { ascending: true }),
  ]);
  return {
    revisions: revRes.data ? (revRes.data as Record<string, unknown>[]).map(mapRevisionFromDb) : [],
    activity: actRes.data ? (actRes.data as Record<string, unknown>[]).map(mapActivityFromDb) : [],
    roles: roleRes.data
      ? (roleRes.data as Record<string, unknown>[]).map((r) => ({
          userId: String(r.user_id),
          email: String(r.email),
          displayName: String(r.display_name ?? ''),
          role: (r.role as CmsUserRoleRow['role']) || 'author',
          createdAt: (r.created_at as string) || undefined,
        }))
      : [],
  };
}

export async function logCmsActivity(action: string, entityType: string, entityId: string, entityTitle: string, actorEmail: string) {
  if (!supabase) return;
  await supabase.from('cms_activity_log').insert({
    action,
    entity_type: entityType,
    entity_id: entityId,
    entity_title: entityTitle,
    actor_email: actorEmail,
  });
}

export async function saveCmsRevision(entityType: CmsRevision['entityType'], entityId: string, entityTitle: string, snapshot: unknown, summary: string, changedBy: string) {
  if (!supabase) return;
  await supabase.from('cms_revisions').insert({
    entity_type: entityType,
    entity_id: entityId,
    entity_title: entityTitle,
    snapshot,
    summary,
    changed_by: changedBy,
  });
}

export async function upsertCmsSettings(settings: CmsSettings, actor: string) {
  if (!supabase) return { ok: false, error: 'Supabase متصل نیست.' };
  const { error } = await supabase.from('cms_settings').upsert({
    id: 'global',
    brand: settings.brand,
    header_nav: settings.headerNav,
    footer_nav: settings.footerNav,
    theme: settings.theme,
    seo_defaults: settings.seoDefaults,
    analytics_config: settings.analyticsConfig ?? {},
    robots_txt: settings.robotsTxt,
    updated_by: actor,
  });
  if (error) return { ok: false, error: error.message };
  await saveCmsRevision('settings', 'global', 'تنظیمات عمومی سایت', settings, 'ذخیره تنظیمات سایت', actor);
  await logCmsActivity('به‌روزرسانی تنظیمات', 'settings', 'global', 'تنظیمات عمومی سایت', actor);
  return { ok: true };
}

export async function upsertCmsPage(page: CmsPage, actor: string) {
  if (!supabase) return { ok: false, error: 'Supabase متصل نیست.' };
  const { error } = await supabase.from('cms_pages').upsert(mapPageToDb(page, actor));
  if (error) return { ok: false, error: error.message };
  await saveCmsRevision('page', page.id, page.title, page, page.status === 'published' ? 'انتشار صفحه' : 'ذخیره پیش‌نویس', actor);
  await logCmsActivity(page.status === 'published' ? 'انتشار صفحه' : 'ویرایش پیش‌نویس صفحه', 'page', page.id, page.title, actor);
  return { ok: true };
}

export async function upsertCmsProject(project: CmsProject, actor: string) {
  if (!supabase) return { ok: false, error: 'Supabase متصل نیست.' };
  const { error } = await supabase.from('cms_projects').upsert(mapProjectToDb(project, actor));
  if (error) return { ok: false, error: error.message };
  await saveCmsRevision('project', project.id, project.title, project, `ذخیره پروژه (${project.status})`, actor);
  await logCmsActivity('ذخیره پروژه', 'project', project.id, project.title, actor);
  return { ok: true };
}

export async function deleteCmsProjectById(projectId: string, title: string, actor: string) {
  if (!supabase) return { ok: false, error: 'Supabase متصل نیست.' };
  const { error } = await supabase.from('cms_projects').delete().eq('id', projectId);
  if (error) return { ok: false, error: error.message };
  await logCmsActivity('حذف پروژه', 'project', projectId, title, actor);
  return { ok: true };
}

export async function upsertBlogCategory(cat: CmsBlogCategory, actor: string) {
  if (!supabase) return { ok: false, error: 'Supabase متصل نیست.' };
  const { error } = await supabase.from('cms_blog_categories').upsert({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    description: cat.description,
    sort_order: cat.sortOrder,
  });
  if (error) return { ok: false, error: error.message };
  await logCmsActivity('ذخیره دسته‌بندی وبلاگ', 'category', cat.id, cat.name, actor);
  return { ok: true };
}

export async function deleteBlogCategoryById(id: string, name: string, actor: string) {
  if (!supabase) return { ok: false, error: 'Supabase متصل نیست.' };
  const { error } = await supabase.from('cms_blog_categories').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  await logCmsActivity('حذف دسته‌بندی وبلاگ', 'category', id, name, actor);
  return { ok: true };
}

export async function upsertBlogPost(post: CmsBlogPost, actor: string, userId?: string | null) {
  if (!supabase) return { ok: false, error: 'Supabase متصل نیست.' };
  const { error } = await supabase.from('cms_blog_posts').upsert(mapPostToDb(post, actor, userId));
  if (error) return { ok: false, error: error.message };
  const label =
    post.status === 'published'
      ? 'انتشار مقاله'
      : post.status === 'scheduled'
      ? 'زمان‌بندی مقاله'
      : post.status === 'archived'
      ? 'آرشیو مقاله'
      : 'ذخیره پیش‌نویس مقاله';
  await saveCmsRevision('post', post.id, post.title, post, label, actor);
  await logCmsActivity(label, 'post', post.id, post.title, actor);
  return { ok: true };
}

export async function deleteBlogPostById(id: string, title: string, actor: string) {
  if (!supabase) return { ok: false, error: 'Supabase متصل نیست.' };
  const { error } = await supabase.from('cms_blog_posts').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  await logCmsActivity('حذف مقاله', 'post', id, title, actor);
  return { ok: true };
}

export async function upsertMediaItem(item: CmsMediaItem, actor: string) {
  if (!supabase) return { ok: false, error: 'Supabase متصل نیست.' };
  const { error } = await supabase.from('cms_media').upsert({
    id: item.id,
    filename: item.filename,
    storage_path: item.storagePath,
    public_url: item.publicUrl,
    mime_type: item.mimeType,
    size_bytes: item.sizeBytes,
    width: item.width ?? null,
    height: item.height ?? null,
    alt_text: item.altText,
    caption: item.caption,
    folder: item.folder,
    uploaded_by: actor,
  });
  if (error) return { ok: false, error: error.message };
  await logCmsActivity('ذخیره رسانه', 'media', item.id, item.filename, actor);
  return { ok: true };
}

export async function deleteMediaItemById(item: CmsMediaItem, actor: string) {
  if (!supabase) return { ok: false, error: 'Supabase متصل نیست.' };
  if (item.storagePath && item.publicUrl.includes('supabase.co/storage')) {
    await supabase.storage.from('studio-media').remove([item.storagePath]);
  }
  const { error } = await supabase.from('cms_media').delete().eq('id', item.id);
  if (error) return { ok: false, error: error.message };
  await logCmsActivity('حذف رسانه', 'media', item.id, item.filename, actor);
  return { ok: true };
}

function mapCategoryToDb(c: CmsBlogCategory) {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    sort_order: c.sortOrder,
  };
}

function mapMediaToDb(m: CmsMediaItem, actor: string) {
  return {
    id: m.id,
    filename: m.filename,
    storage_path: m.storagePath,
    public_url: m.publicUrl,
    mime_type: m.mimeType,
    size_bytes: m.sizeBytes,
    width: m.width ?? null,
    height: m.height ?? null,
    alt_text: m.altText,
    caption: m.caption,
    folder: m.folder,
    uploaded_by: actor,
  };
}

export type CmsCollectionKind = 'pages' | 'projects' | 'categories' | 'posts' | 'media';

/**
 * Non-destructive backfill: inserts missing sibling records with ON CONFLICT (id) DO NOTHING
 * so saving a single item when a cloud table is empty never leaves a 1-row partial table
 * that hides the remaining pages/projects/posts/media.
 */
export async function backfillCmsCollection(
  kind: CmsCollectionKind,
  items: CmsPage[] | CmsProject[] | CmsBlogCategory[] | CmsBlogPost[] | CmsMediaItem[],
  actor: string
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase || items.length === 0) return { ok: true };
  let error: { message: string } | null = null;

  if (kind === 'pages') {
    const res = await supabase
      .from('cms_pages')
      .upsert((items as CmsPage[]).map((p) => mapPageToDb(p, actor)), {
        onConflict: 'id',
        ignoreDuplicates: true,
      });
    error = res.error;
  } else if (kind === 'projects') {
    const res = await supabase
      .from('cms_projects')
      .upsert((items as CmsProject[]).map((p) => mapProjectToDb(p, actor)), {
        onConflict: 'id',
        ignoreDuplicates: true,
      });
    error = res.error;
  } else if (kind === 'categories') {
    const res = await supabase
      .from('cms_blog_categories')
      .upsert((items as CmsBlogCategory[]).map(mapCategoryToDb), {
        onConflict: 'id',
        ignoreDuplicates: true,
      });
    error = res.error;
  } else if (kind === 'posts') {
    const res = await supabase
      .from('cms_blog_posts')
      .upsert((items as CmsBlogPost[]).map((p) => mapPostToDb(p, actor)), {
        onConflict: 'id',
        ignoreDuplicates: true,
      });
    error = res.error;
  } else if (kind === 'media') {
    const res = await supabase
      .from('cms_media')
      .upsert((items as CmsMediaItem[]).map((m) => mapMediaToDb(m, actor)), {
        onConflict: 'id',
        ignoreDuplicates: true,
      });
    error = res.error;
  }

  if (error) return { ok: false, error: `${kind}: ${error.message}` };
  return { ok: true };
}

export async function seedCmsDefaultsToSupabase(actor: string) {
  if (!supabase) return { ok: false, error: 'Supabase متصل نیست.' };
  const errors: string[] = [];

  const sRes = await supabase.from('cms_settings').upsert(
    {
      id: 'global',
      brand: DEFAULT_CMS_SETTINGS.brand,
      header_nav: DEFAULT_CMS_SETTINGS.headerNav,
      footer_nav: DEFAULT_CMS_SETTINGS.footerNav,
      theme: DEFAULT_CMS_SETTINGS.theme,
      seo_defaults: DEFAULT_CMS_SETTINGS.seoDefaults,
      analytics_config: DEFAULT_CMS_SETTINGS.analyticsConfig ?? {},
      robots_txt: DEFAULT_CMS_SETTINGS.robotsTxt,
      updated_by: actor,
    },
    { onConflict: 'id', ignoreDuplicates: true }
  );
  if (sRes.error) errors.push(`settings: ${sRes.error.message}`);

  const pRes = await supabase.from('cms_pages').upsert(
    DEFAULT_CMS_PAGES.map((p) => mapPageToDb(p, actor)),
    { onConflict: 'id', ignoreDuplicates: true }
  );
  if (pRes.error) errors.push(`pages: ${pRes.error.message}`);

  const prRes = await supabase.from('cms_projects').upsert(
    DEFAULT_CMS_PROJECTS.map((p) => mapProjectToDb(p, actor)),
    { onConflict: 'id', ignoreDuplicates: true }
  );
  if (prRes.error) errors.push(`projects: ${prRes.error.message}`);

  const cRes = await supabase.from('cms_blog_categories').upsert(
    DEFAULT_BLOG_CATEGORIES.map(mapCategoryToDb),
    { onConflict: 'id', ignoreDuplicates: true }
  );
  if (cRes.error) errors.push(`categories: ${cRes.error.message}`);

  const bpRes = await supabase.from('cms_blog_posts').upsert(
    DEFAULT_BLOG_POSTS.map((p) => mapPostToDb(p, actor)),
    { onConflict: 'id', ignoreDuplicates: true }
  );
  if (bpRes.error) errors.push(`posts: ${bpRes.error.message}`);

  const mRes = await supabase.from('cms_media').upsert(
    DEFAULT_MEDIA_LIBRARY.map((m) => mapMediaToDb(m, actor)),
    { onConflict: 'id', ignoreDuplicates: true }
  );
  if (mRes.error) errors.push(`media: ${mRes.error.message}`);

  if (errors.length > 0) return { ok: false, error: errors.join(' | ') };
  await logCmsActivity('تکمیل همگام‌سازی داده‌های CMS (بدون بازنویسی)', 'system', 'seed', 'افزودن رکوردهای مفقود بدون تغییر ویرایش‌های قبلی', actor);
  return { ok: true };
}
