import { sanitizeSafeImageUrl } from './security';

export function sanitizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9\u0600-\u06FF-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || `item-${Date.now()}`;
}

export function sanitizeSafeHref(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('#') || trimmed.startsWith('/') || trimmed.startsWith('./')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:' ||
      parsed.protocol === 'tel:'
    ) {
      return parsed.href;
    }
  } catch {
    return '#';
  }
  return '#';
}

export function sanitizeEmbedVideoUrl(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (
      parsed.protocol === 'https:' &&
      (host === 'www.youtube.com' ||
        host === 'youtube.com' ||
        host === 'www.youtube-nocookie.com' ||
        host === 'player.vimeo.com' ||
        host === 'www.aparat.com')
    ) {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}

export function stripHtmlToText(html: string): string {
  if (!html) return '';
  if (typeof DOMParser === 'undefined') {
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
}

export function estimateReadingTime(html: string): number {
  const text = stripHtmlToText(html);
  const words = text ? text.split(/\s+/).length : 0;
  return Math.max(1, Math.ceil(words / 180));
}

export function sanitizeSafeMediaUrl(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (/^(images|my-projects)\//.test(trimmed) && !trimmed.includes('..')) {
    return `./${trimmed}`;
  }
  return sanitizeSafeImageUrl(trimmed);
}
