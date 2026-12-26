import { assetUrl } from './assetUrl';
import { sanitizeSafeImageUrl } from './security';

/**
 * Resolves and sanitizes image URLs for safe rendering across
 * localhost, GitHub Pages subpaths, data URLs, and Supabase Storage.
 * Blocks unsafe schemes like javascript: or data:image/svg+xml.
 */
export function resolveSafeImage(raw: string | undefined | null, fallback = ''): string {
  const safe = sanitizeSafeImageUrl(raw || '');
  if (!safe) {
    return fallback ? assetUrl(fallback) : '';
  }
  if (safe.startsWith('data:') || safe.startsWith('http://') || safe.startsWith('https://')) {
    return safe;
  }
  return assetUrl(safe);
}
