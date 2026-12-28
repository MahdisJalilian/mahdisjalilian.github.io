import { useEffect } from 'react';

interface SeoMetaOptions {
  title?: string;
  description?: string;
  canonical?: string;
  ogImage?: string;
  ogType?: string;
  noIndex?: boolean;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  if (!content) return;
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function usePageSeo({
  title,
  description,
  canonical,
  ogImage,
  ogType,
  noIndex,
  jsonLd,
}: SeoMetaOptions) {
  const jsonLdStr = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    if (title) {
      document.title = title;
      setMetaTag('property', 'og:title', title);
      setMetaTag('name', 'twitter:title', title);
    }
    if (description) {
      setMetaTag('name', 'description', description);
      setMetaTag('property', 'og:description', description);
      setMetaTag('name', 'twitter:description', description);
    }
    if (ogType) {
      setMetaTag('property', 'og:type', ogType);
    }
    if (ogImage) {
      const absImg = ogImage.startsWith('http')
        ? ogImage
        : `https://mahdisjalilian.github.io/${ogImage.replace(/^\.?\//, '')}`;
      setMetaTag('property', 'og:image', absImg);
      setMetaTag('name', 'twitter:image', absImg);
    }
    if (canonical) {
      let link = document.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', canonical);
      setMetaTag('property', 'og:url', canonical);
    }
    setMetaTag('name', 'robots', noIndex ? 'noindex,nofollow' : 'index,follow');

    // Dynamic JSON-LD structured data injection & cleanup
    const existing = document.querySelector('script[data-seo-ld="dynamic"]');
    if (existing) existing.remove();
    if (jsonLdStr) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo-ld', 'dynamic');
      script.textContent = jsonLdStr;
      document.head.appendChild(script);
    }

    return () => {
      const cur = document.querySelector('script[data-seo-ld="dynamic"]');
      if (cur) cur.remove();
    };
  }, [title, description, canonical, ogImage, ogType, noIndex, jsonLdStr]);
}
