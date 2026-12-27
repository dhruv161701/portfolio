const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').trim();

/**
 * Base URL for backend API requests.
 * - Local development: leave VITE_API_BASE_URL empty so Vite proxies `/api` to localhost:5000.
 * - Production: set VITE_API_BASE_URL to the deployed backend origin (e.g. https://your-api.onrender.com).
 */
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}
