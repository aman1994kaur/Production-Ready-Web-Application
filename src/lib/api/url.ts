import { env } from '@/config/env';
import type { QueryParams } from './types';

/** Resolves an API path (e.g. "/products") to an absolute URL using the configured base URL. */
export function apiUrl(path: string, base: string = env.apiBaseUrl): string {
  const normalisedPath = path.startsWith('/') ? path : `/${path}`;
  const absoluteBase = /^https?:\/\//i.test(base) ? base : `${window.location.origin}${base}`;
  return `${absoluteBase}${normalisedPath}`;
}

/** Serialises params, dropping empty values so URLs stay clean and cache keys stable. */
export function toSearchParams(params: QueryParams = {}): URLSearchParams {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, String(value));
  }
  return search;
}
