/**
 * BUILDING REQUEST URLS
 * ---------------------
 * Turns a short path such as "/products" into a full address such as
 * "https://api.example.com/v1/products", using the base URL from the environment.
 */
import { env } from '@/config/env';
import type { QueryParams } from './types';

export function apiUrl(path: string): string {
  const base = env.apiBaseUrl;
  // A relative base like "/api/v1" is completed with the current site's address,
  // e.g. "http://localhost:5173" + "/api/v1".
  const fullBase = base.startsWith('http') ? base : window.location.origin + base;
  return fullBase + path;
}

/**
 * Turns { page: 2, search: '' } into "page=2".
 * Empty values are skipped so URLs stay short and tidy.
 */
export function toQueryString(params: QueryParams = {}): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '') continue;
    search.set(key, String(value));
  }
  return search.toString();
}
