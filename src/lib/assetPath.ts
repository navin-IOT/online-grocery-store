/**
 * Resolves a local asset path (e.g. "/images/store/foo.jpg") against Vite's BASE_URL
 * so images load reliably both at root ("/") and under subpaths like GitHub Pages ("/online-grocery-store/").
 * External URLs (http/https/data/blob) are returned unchanged.
 */
export function withBaseUrl(path: string): string;
export function withBaseUrl(path: string | undefined | null): string | undefined;
export function withBaseUrl(path: string | undefined | null): string | undefined {
  if (!path) return path ?? undefined;
  const trimmed = path.trim();
  if (!trimmed) return trimmed;
  if (/^(https?:|data:|blob:|\/\/)/i.test(trimmed)) return trimmed;

  const base = import.meta.env.BASE_URL || './';
  const cleanRelative = trimmed.replace(/^\.?\//, '');

  if (base === './') {
    return `./${cleanRelative}`;
  }
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${cleanRelative}`;
}
