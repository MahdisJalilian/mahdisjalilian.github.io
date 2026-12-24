import React, { useEffect, useState } from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { SiteContentProvider } from './context/SiteContentContext';
import { Layout } from './components/Layout';
import { PageSkeleton } from './components/Skeleton';
import { HomePage } from './pages/HomePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ServicesPage } from './pages/ServicesPage';
import { CadDrawingsPage } from './pages/CadDrawingsPage';
import { Modeling3DPage } from './pages/Modeling3DPage';
import { SoftwarePage } from './pages/SoftwarePage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

const RouteContent: React.FC = () => {
  const { pathname } = useLocation();
  const [transitioning, setTransitioning] = useState(false);

  // Support BOTH direct /admin URL and hash #/admin URL
  const windowPath = typeof window !== 'undefined' ? window.location.pathname : '';
  const isDirectAdminPath = /\/admin\/?$/i.test(windowPath);
  const isAdmin = pathname.startsWith('/admin') || isDirectAdminPath;

  useEffect(() => {
    if (isAdmin) return;
    setTransitioning(true);
    const t = setTimeout(() => setTransitioning(false), 160);
    return () => clearTimeout(t);
  }, [pathname, isAdmin]);

  if (isAdmin) {
    return <AdminPage />;
  }

  return (
    <Layout>
      {transitioning ? (
        <PageSkeleton />
      ) : (
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:slug" element={<ProjectDetailPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/cad-drawings" element={<CadDrawingsPage />} />
          <Route path="/3d-modeling" element={<Modeling3DPage />} />
          <Route path="/software" element={<SoftwarePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      )}
    </Layout>
  );
};

export function App() {
  return (
    <SiteContentProvider>
      <HashRouter>
        <RouteContent />
      </HashRouter>
    </SiteContentProvider>
  );
}

export default App;
