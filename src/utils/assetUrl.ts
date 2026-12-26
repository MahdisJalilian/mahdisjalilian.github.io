/**
 * Resolves public asset paths cleanly on both local dev (/)
 * and GitHub Pages subpaths (/repo-name/).
 */
export function assetUrl(path: string): string {
  const clean = path.replace(/^(\.\/|\/)+/, '');
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${clean}`;
}
