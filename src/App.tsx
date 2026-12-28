import React, { Suspense, lazy, useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { SiteContentProvider } from './context/SiteContentContext';
import { CmsProvider, useCms } from './context/CmsContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { PageSkeleton } from './components/Skeleton';
import { AnalyticsConsentBanner } from './components/AnalyticsConsentBanner';
import {
  initAnalyticsListeners,
  trackRouteChange,
  loadOptionalExternalAnalytics,
  setAnalyticsConsentRequired,
} from './utils/analytics';

// Route-level code splitting keeps the initial homepage bundle lean and fast
const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const ProjectsPage = lazy(() =>
  import('./pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage }))
);
const ProjectDetailPage = lazy(() =>
  import('./pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage }))
);
const ServicesPage = lazy(() =>
  import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage }))
);
const SoftwarePage = lazy(() =>
  import('./pages/SoftwarePage').then((m) => ({ default: m.SoftwarePage }))
);
const AboutContactPage = lazy(() =>
  import('./pages/AboutContactPage').then((m) => ({ default: m.AboutContactPage }))
);
const BlogPage = lazy(() => import('./pages/BlogPage').then((m) => ({ default: m.BlogPage })));
const BlogPostPage = lazy(() =>
  import('./pages/BlogPostPage').then((m) => ({ default: m.BlogPostPage }))
);
const FaqPage = lazy(() => import('./pages/FaqPage').then((m) => ({ default: m.FaqPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));

const RouteContent: React.FC = () => {
  const { pathname } = useLocation();
  const { settings } = useCms();

  // Support BOTH direct /admin URL and hash #/admin URL (hidden from public nav)
  const windowPath = typeof window !== 'undefined' ? window.location.pathname : '';
  const isDirectAdminPath = /\/admin\/?$/i.test(windowPath);
  const isAdmin = pathname.startsWith('/admin') || isDirectAdminPath;

  useEffect(() => {
    if (isAdmin) return;
    initAnalyticsListeners();
    trackRouteChange(pathname);
  }, [pathname, isAdmin]);

  useEffect(() => {
    setAnalyticsConsentRequired(Boolean(settings.analyticsConfig?.consentRequired));
    if (isAdmin) return;
    loadOptionalExternalAnalytics(
      settings.analyticsConfig?.ga4MeasurementId || settings.seoDefaults.ga4MeasurementId,
      settings.analyticsConfig?.clarityProjectId || settings.seoDefaults.clarityProjectId,
      settings.analyticsConfig?.posthogKey,
      settings.analyticsConfig?.posthogHost
    );
  }, [
    isAdmin,
    settings.analyticsConfig?.consentRequired,
    settings.analyticsConfig?.ga4MeasurementId,
    settings.analyticsConfig?.clarityProjectId,
    settings.analyticsConfig?.posthogKey,
    settings.analyticsConfig?.posthogHost,
    settings.seoDefaults.ga4MeasurementId,
    settings.seoDefaults.clarityProjectId,
  ]);

  if (isAdmin) {
    return (
      <Suspense fallback={<PageSkeleton />}>
        <AdminPage />
      </Suspense>
    );
  }

  return (
    <Layout>
      <Suspense fallback={<PageSkeleton />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:slug" element={<ProjectDetailPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/software" element={<SoftwarePage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/about-contact" element={<AboutContactPage />} />
          <Route path="/about" element={<AboutContactPage />} />
          <Route path="/contact" element={<AboutContactPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </Suspense>
      <AnalyticsConsentBanner />
    </Layout>
  );
};

export function App() {
  return (
    <ErrorBoundary>
      <CmsProvider>
        <SiteContentProvider>
          <HashRouter>
            <RouteContent />
          </HashRouter>
        </SiteContentProvider>
      </CmsProvider>
    </ErrorBoundary>
  );
}

export default App;
