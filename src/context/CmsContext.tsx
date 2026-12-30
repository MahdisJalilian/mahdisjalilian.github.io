import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type {
  CmsRole,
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
import {
  fetchAllCmsData,
  fetchAdminExtras,
  upsertCmsSettings,
  upsertCmsPage,
  upsertCmsProject,
  deleteCmsProjectById,
  upsertBlogCategory,
  deleteBlogCategoryById,
  upsertBlogPost,
  deleteBlogPostById,
  upsertMediaItem,
  deleteMediaItemById,
  backfillCmsCollection,
  seedCmsDefaultsToSupabase,
} from '../services/cmsApi';
import { isAdminSessionExpired, clearAdminLogin } from '../utils/adminSession';

const CACHE_KEY = 'mahdis_jalilian_cms_cache_v5';

interface CachedCmsState {
  settings: CmsSettings;
  pages: CmsPage[];
  projects: CmsProject[];
  categories: CmsBlogCategory[];
  posts: CmsBlogPost[];
  media: CmsMediaItem[];
}

function readCache(): CachedCmsState {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CachedCmsState>;
      return {
        settings: parsed.settings
          ? {
              ...DEFAULT_CMS_SETTINGS,
              ...parsed.settings,
              brand: { ...DEFAULT_CMS_SETTINGS.brand, ...(parsed.settings.brand ?? {}) },
              theme: { ...DEFAULT_CMS_SETTINGS.theme, ...(parsed.settings.theme ?? {}) },
              seoDefaults: { ...DEFAULT_CMS_SETTINGS.seoDefaults, ...(parsed.settings.seoDefaults ?? {}) },
            }
          : DEFAULT_CMS_SETTINGS,
        pages: Array.isArray(parsed.pages) && parsed.pages.length > 0 ? parsed.pages : DEFAULT_CMS_PAGES,
        projects: Array.isArray(parsed.projects) && parsed.projects.length > 0 ? parsed.projects : DEFAULT_CMS_PROJECTS,
        categories: Array.isArray(parsed.categories) && parsed.categories.length > 0 ? parsed.categories : DEFAULT_BLOG_CATEGORIES,
        posts: Array.isArray(parsed.posts) && parsed.posts.length > 0 ? parsed.posts : DEFAULT_BLOG_POSTS,
        media: Array.isArray(parsed.media) && parsed.media.length > 0 ? parsed.media : DEFAULT_MEDIA_LIBRARY,
      };
    }
  } catch (err) {
    console.warn('Could not read CMS cache; using defaults.', err);
  }
  return {
    settings: DEFAULT_CMS_SETTINGS,
    pages: DEFAULT_CMS_PAGES,
    projects: DEFAULT_CMS_PROJECTS,
    categories: DEFAULT_BLOG_CATEGORIES,
    posts: DEFAULT_BLOG_POSTS,
    media: DEFAULT_MEDIA_LIBRARY,
  };
}

function resolveRole(appMetadata?: Record<string, unknown> | null): CmsRole {
  const r = String(appMetadata?.role || '').toLowerCase();
  if (r === 'admin' || r === 'super_admin') return 'super_admin';
  if (r === 'editor') return 'editor';
  if (r === 'author') return 'author';
  return 'public';
}

export interface CmsContextValue {
  settings: CmsSettings;
  pages: CmsPage[];
  projects: CmsProject[];
  categories: CmsBlogCategory[];
  posts: CmsBlogPost[];
  media: CmsMediaItem[];
  revisions: CmsRevision[];
  activity: CmsActivityLog[];
  roles: CmsUserRoleRow[];
  isLoading: boolean;
  isCloudSeeded: boolean;
  isCloudConnected: boolean;
  userEmail: string | null;
  userId: string | null;
  userRole: CmsRole;
  authChecked: boolean;

  // Derived published selectors for public pages
  publishedProjects: CmsProject[];
  publishedPosts: CmsBlogPost[];
  getPageBySlug: (slug: string) => CmsPage | undefined;
  findMediaUsages: (url: string) => { type: string; title: string }[];

  // Actions
  refreshAll: () => Promise<void>;
  refreshAdminExtras: () => Promise<void>;
  seedDatabase: () => Promise<{ ok: boolean; error?: string }>;
  saveSettings: (next: CmsSettings) => Promise<{ ok: boolean; error?: string }>;
  savePage: (page: CmsPage) => Promise<{ ok: boolean; error?: string }>;
  saveProject: (project: CmsProject) => Promise<{ ok: boolean; error?: string }>;
  removeProject: (id: string, title: string) => Promise<{ ok: boolean; error?: string }>;
  saveCategory: (cat: CmsBlogCategory) => Promise<{ ok: boolean; error?: string }>;
  removeCategory: (id: string, name: string) => Promise<{ ok: boolean; error?: string }>;
  savePost: (post: CmsBlogPost) => Promise<{ ok: boolean; error?: string }>;
  removePost: (id: string, title: string) => Promise<{ ok: boolean; error?: string }>;
  saveMedia: (item: CmsMediaItem) => Promise<{ ok: boolean; error?: string }>;
  removeMedia: (item: CmsMediaItem) => Promise<{ ok: boolean; error?: string }>;
  restoreRevision: (rev: CmsRevision) => Promise<{ ok: boolean; error?: string }>;
  exportBackupJson: () => void;
  importBackupJson: (raw: string) => boolean;
}

const CmsContext = createContext<CmsContextValue | null>(null);

export const CmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => readCache(), []);
  const [settings, setSettings] = useState<CmsSettings>(initial.settings);
  const [pages, setPages] = useState<CmsPage[]>(initial.pages);
  const [projects, setProjects] = useState<CmsProject[]>(initial.projects);
  const [categories, setCategories] = useState<CmsBlogCategory[]>(initial.categories);
  const [posts, setPosts] = useState<CmsBlogPost[]>(initial.posts);
  const [media, setMedia] = useState<CmsMediaItem[]>(initial.media);
  const [revisions, setRevisions] = useState<CmsRevision[]>([]);
  const [activity, setActivity] = useState<CmsActivityLog[]>([]);
  const [roles, setRoles] = useState<CmsUserRoleRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCloudSeeded, setIsCloudSeeded] = useState(false);

  const cloudCountsRef = useRef({
    pages: 0,
    projects: 0,
    categories: 0,
    posts: 0,
    media: 0,
  });
  const pagesRef = useRef<CmsPage[]>(initial.pages);
  const projectsRef = useRef<CmsProject[]>(initial.projects);
  const categoriesRef = useRef<CmsBlogCategory[]>(initial.categories);
  const postsRef = useRef<CmsBlogPost[]>(initial.posts);
  const mediaRef = useRef<CmsMediaItem[]>(initial.media);

  pagesRef.current = pages;
  projectsRef.current = projects;
  categoriesRef.current = categories;
  postsRef.current = posts;
  mediaRef.current = media;

  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<CmsRole>('public');
  const [authChecked, setAuthChecked] = useState(false);

  // Persist local cache cleanly
  useEffect(() => {
    try {
      const payload: CachedCmsState = { settings, pages, projects, categories, posts, media };
      localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
    } catch (err) {
      console.warn('Could not save CMS cache locally.', err);
    }
  }, [settings, pages, projects, categories, posts, media]);

  // Apply live theme CSS vars site-wide
  useEffect(() => {
    document.documentElement.style.setProperty('--studio-charcoal', settings.theme.charcoal);
    document.documentElement.style.setProperty('--studio-ivory', settings.theme.ivory);
    document.documentElement.style.setProperty('--studio-gold', settings.theme.gold);
  }, [settings.theme]);

  // Auth listener with strict 30-hour maximum cached session duration
  useEffect(() => {
    if (!supabase) {
      setAuthChecked(true);
      return;
    }
    const client = supabase;
    const expireSession = async () => {
      clearAdminLogin();
      setUserEmail(null);
      setUserId(null);
      setUserRole('public');
      try {
        await client.auth.signOut();
      } catch {
        // local session state is already cleared
      }
    };

    client.auth.getUser().then(async ({ data }) => {
      const u = data.user;
      if (u && isAdminSessionExpired()) {
        await expireSession();
      } else {
        setUserEmail(u?.email ?? null);
        setUserId(u?.id ?? null);
        setUserRole(u ? resolveRole(u.app_metadata as Record<string, unknown>) : 'public');
      }
      setAuthChecked(true);
    });

    const { data: sub } = client.auth.onAuthStateChange((ev, session) => {
      if (ev === 'SIGNED_OUT') {
        clearAdminLogin();
        setUserEmail(null);
        setUserId(null);
        setUserRole('public');
        return;
      }
      const u = session?.user;
      // Check expiry on restored/refreshed sessions, never racing a brand-new SIGNED_IN call
      if (u && (ev === 'INITIAL_SESSION' || ev === 'TOKEN_REFRESHED') && isAdminSessionExpired()) {
        void expireSession();
        return;
      }
      setUserEmail(u?.email ?? null);
      setUserId(u?.id ?? null);
      setUserRole(u ? resolveRole(u.app_metadata as Record<string, unknown>) : 'public');
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // Periodic expiry check so an idle open admin tab signs out right at 30 hours
  useEffect(() => {
    if (!supabase || !userEmail) return;
    const client = supabase;
    const timer = window.setInterval(async () => {
      if (isAdminSessionExpired()) {
        clearAdminLogin();
        setUserEmail(null);
        setUserId(null);
        setUserRole('public');
        try {
          await client.auth.signOut();
        } catch {
          // ignore sign-out network error
        }
      }
    }, 60 * 1000);
    return () => window.clearInterval(timer);
  }, [userEmail]);

  const refreshAll = useCallback(async () => {
    if (!supabase) return;
    setIsLoading(true);
    try {
      const res = await fetchAllCmsData();
      if (!res) return;
      cloudCountsRef.current = {
        pages: res.pages.length,
        projects: res.projects.length,
        categories: res.categories.length,
        posts: res.posts.length,
        media: res.media.length,
      };
      const allSeeded =
        Boolean(res.settings) &&
        res.pages.length > 0 &&
        res.projects.length > 0 &&
        res.categories.length > 0 &&
        res.posts.length > 0 &&
        res.media.length > 0;
      setIsCloudSeeded(allSeeded);
      if (res.settings) setSettings(res.settings);
      if (res.pages.length > 0) setPages(res.pages);
      if (res.projects.length > 0) setProjects(res.projects);
      if (res.categories.length > 0) setCategories(res.categories);
      if (res.posts.length > 0) setPosts(res.posts);
      if (res.media.length > 0) setMedia(res.media);
    } catch (err) {
      console.warn('CMS fetch failed; staying on cached content.', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshAdminExtras = useCallback(async () => {
    if (!supabase || !userEmail) return;
    const extras = await fetchAdminExtras();
    setRevisions(extras.revisions);
    setActivity(extras.activity);
    setRoles(extras.roles);
  }, [userEmail]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll, userEmail]);

  useEffect(() => {
    if (userEmail) {
      refreshAdminExtras();
    } else {
      setRevisions([]);
      setActivity([]);
      setRoles([]);
    }
  }, [userEmail, refreshAdminExtras]);

  const actor = userEmail || 'local-editor';

  const seedDatabase = async () => {
    const res = await seedCmsDefaultsToSupabase(actor);
    if (res.ok) {
      await refreshAll();
      await refreshAdminExtras();
    }
    return res;
  };

  const saveSettings = async (next: CmsSettings) => {
    setSettings(next);
    if (!supabase || !userEmail) return { ok: true };
    const res = await upsertCmsSettings(next, actor);
    if (res.ok) await refreshAdminExtras();
    return res;
  };

  const savePage = async (page: CmsPage) => {
    const nextPage = { ...page, updatedAt: new Date().toISOString(), updatedBy: actor };
    const siblings = pagesRef.current.filter((p) => p.id !== page.id);
    setPages((prev) => {
      const idx = prev.findIndex((p) => p.id === page.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = nextPage;
        return copy;
      }
      return [...prev, nextPage];
    });
    if (!supabase || !userEmail) return { ok: true };
    if (cloudCountsRef.current.pages === 0 && siblings.length > 0) {
      const bf = await backfillCmsCollection('pages', siblings, actor);
      if (!bf.ok) return bf;
      cloudCountsRef.current.pages = siblings.length;
    }
    const res = await upsertCmsPage(nextPage, actor);
    if (res.ok) {
      cloudCountsRef.current.pages = Math.max(cloudCountsRef.current.pages, siblings.length + 1);
      await refreshAdminExtras();
    }
    return res;
  };

  const saveProject = async (project: CmsProject) => {
    const nextProj = { ...project, updatedAt: new Date().toISOString(), updatedBy: actor };
    const siblings = projectsRef.current.filter((p) => p.id !== project.id);
    setProjects((prev) => {
      const idx = prev.findIndex((p) => p.id === project.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = nextProj;
        return copy;
      }
      return [nextProj, ...prev];
    });
    if (!supabase || !userEmail) return { ok: true };
    if (cloudCountsRef.current.projects === 0 && siblings.length > 0) {
      const bf = await backfillCmsCollection('projects', siblings, actor);
      if (!bf.ok) return bf;
      cloudCountsRef.current.projects = siblings.length;
    }
    const res = await upsertCmsProject(nextProj, actor);
    if (res.ok) {
      cloudCountsRef.current.projects = Math.max(cloudCountsRef.current.projects, siblings.length + 1);
      await refreshAdminExtras();
    }
    return res;
  };

  const removeProject = async (id: string, title: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    if (!supabase || !userEmail) return { ok: true };
    const res = await deleteCmsProjectById(id, title, actor);
    if (res.ok) {
      cloudCountsRef.current.projects = Math.max(0, cloudCountsRef.current.projects - 1);
      await refreshAdminExtras();
    }
    return res;
  };

  const saveCategory = async (cat: CmsBlogCategory) => {
    const siblings = categoriesRef.current.filter((c) => c.id !== cat.id);
    setCategories((prev) => {
      const idx = prev.findIndex((c) => c.id === cat.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = cat;
        return copy;
      }
      return [...prev, cat];
    });
    if (!supabase || !userEmail) return { ok: true };
    if (cloudCountsRef.current.categories === 0 && siblings.length > 0) {
      const bf = await backfillCmsCollection('categories', siblings, actor);
      if (!bf.ok) return bf;
      cloudCountsRef.current.categories = siblings.length;
    }
    const res = await upsertBlogCategory(cat, actor);
    if (res.ok) {
      cloudCountsRef.current.categories = Math.max(cloudCountsRef.current.categories, siblings.length + 1);
      await refreshAdminExtras();
    }
    return res;
  };

  const removeCategory = async (id: string, name: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setPosts((prev) => prev.map((p) => (p.categoryId === id ? { ...p, categoryId: null } : p)));
    if (!supabase || !userEmail) return { ok: true };
    const res = await deleteBlogCategoryById(id, name, actor);
    if (res.ok) {
      cloudCountsRef.current.categories = Math.max(0, cloudCountsRef.current.categories - 1);
      await refreshAdminExtras();
    }
    return res;
  };

  const savePost = async (post: CmsBlogPost) => {
    const nextPost = { ...post, updatedAt: new Date().toISOString(), updatedBy: actor };
    const siblings = postsRef.current.filter((p) => p.id !== post.id);
    setPosts((prev) => {
      const idx = prev.findIndex((p) => p.id === post.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = nextPost;
        return copy;
      }
      return [nextPost, ...prev];
    });
    if (!supabase || !userEmail) return { ok: true };
    if (cloudCountsRef.current.posts === 0 && siblings.length > 0) {
      const bf = await backfillCmsCollection('posts', siblings, actor);
      if (!bf.ok) return bf;
      cloudCountsRef.current.posts = siblings.length;
    }
    const res = await upsertBlogPost(nextPost, actor, userId);
    if (res.ok) {
      cloudCountsRef.current.posts = Math.max(cloudCountsRef.current.posts, siblings.length + 1);
      await refreshAdminExtras();
    }
    return res;
  };

  const removePost = async (id: string, title: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== id));
    if (!supabase || !userEmail) return { ok: true };
    const res = await deleteBlogPostById(id, title, actor);
    if (res.ok) {
      cloudCountsRef.current.posts = Math.max(0, cloudCountsRef.current.posts - 1);
      await refreshAdminExtras();
    }
    return res;
  };

  const saveMedia = async (item: CmsMediaItem) => {
    const siblings = mediaRef.current.filter((m) => m.id !== item.id);
    setMedia((prev) => {
      const idx = prev.findIndex((m) => m.id === item.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = item;
        return copy;
      }
      return [item, ...prev];
    });
    if (!supabase || !userEmail) return { ok: true };
    if (cloudCountsRef.current.media === 0 && siblings.length > 0) {
      const bf = await backfillCmsCollection('media', siblings, actor);
      if (!bf.ok) return bf;
      cloudCountsRef.current.media = siblings.length;
    }
    const res = await upsertMediaItem(item, actor);
    if (res.ok) {
      cloudCountsRef.current.media = Math.max(cloudCountsRef.current.media, siblings.length + 1);
      await refreshAdminExtras();
    }
    return res;
  };

  const removeMedia = async (item: CmsMediaItem) => {
    setMedia((prev) => prev.filter((m) => m.id !== item.id));
    if (!supabase || !userEmail) return { ok: true };
    const res = await deleteMediaItemById(item, actor);
    if (res.ok) {
      cloudCountsRef.current.media = Math.max(0, cloudCountsRef.current.media - 1);
      await refreshAdminExtras();
    }
    return res;
  };

  const restoreRevision = async (rev: CmsRevision) => {
    if (!rev.snapshot || typeof rev.snapshot !== 'object') {
      return { ok: false, error: 'نسخه پشتیبان نامعتبر است.' };
    }
    if (rev.entityType === 'page') return savePage(rev.snapshot as CmsPage);
    if (rev.entityType === 'project') return saveProject(rev.snapshot as CmsProject);
    if (rev.entityType === 'post') return savePost(rev.snapshot as CmsBlogPost);
    if (rev.entityType === 'settings') return saveSettings(rev.snapshot as CmsSettings);
    return { ok: false, error: 'نوع محتوا پشتیبانی نمی‌شود.' };
  };

  const exportBackupJson = () => {
    const payload = { exportedAt: new Date().toISOString(), settings, pages, projects, categories, posts, media };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mahdis-jalilian-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackupJson = (raw: string) => {
    try {
      const parsed = JSON.parse(raw) as Partial<CachedCmsState>;
      if (!parsed.settings && !parsed.pages && !parsed.projects) return false;
      if (parsed.settings) setSettings(parsed.settings);
      if (Array.isArray(parsed.pages)) setPages(parsed.pages);
      if (Array.isArray(parsed.projects)) setProjects(parsed.projects);
      if (Array.isArray(parsed.categories)) setCategories(parsed.categories);
      if (Array.isArray(parsed.posts)) setPosts(parsed.posts);
      if (Array.isArray(parsed.media)) setMedia(parsed.media);
      return true;
    } catch {
      return false;
    }
  };

  const publishedProjects = useMemo(
    () =>
      projects
        .filter((p) => p.status === 'published')
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [projects]
  );

  const publishedPosts = useMemo(() => {
    const now = Date.now();
    return posts
      .filter(
        (p) =>
          p.status === 'published' ||
          (p.status === 'scheduled' && new Date(p.publishedAt).getTime() <= now)
      )
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  }, [posts]);

  const getPageBySlug = useCallback(
    (slug: string) => pages.find((p) => p.slug === slug),
    [pages]
  );

  const findMediaUsages = useCallback(
    (url: string) => {
      const needle = (url || '').replace(/^\.\//, '').trim();
      if (!needle) return [];
      const hits: { type: string; title: string }[] = [];
      for (const p of pages) {
        if (JSON.stringify(p).includes(needle)) hits.push({ type: 'صفحه', title: p.title });
      }
      for (const pr of projects) {
        if (JSON.stringify(pr).includes(needle)) hits.push({ type: 'پروژه', title: pr.title });
      }
      for (const po of posts) {
        if (JSON.stringify(po).includes(needle)) hits.push({ type: 'مقاله', title: po.title });
      }
      return hits;
    },
    [pages, projects, posts]
  );

  return (
    <CmsContext.Provider
      value={{
        settings,
        pages,
        projects,
        categories,
        posts,
        media,
        revisions,
        activity,
        roles,
        isLoading,
        isCloudSeeded,
        isCloudConnected: isSupabaseConfigured,
        userEmail,
        userId,
        userRole,
        authChecked,
        publishedProjects,
        publishedPosts,
        getPageBySlug,
        findMediaUsages,
        refreshAll,
        refreshAdminExtras,
        seedDatabase,
        saveSettings,
        savePage,
        saveProject,
        removeProject,
        saveCategory,
        removeCategory,
        savePost,
        removePost,
        saveMedia,
        removeMedia,
        restoreRevision,
        exportBackupJson,
        importBackupJson,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
};

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) throw new Error('useCms must be used within CmsProvider');
  return ctx;
}
