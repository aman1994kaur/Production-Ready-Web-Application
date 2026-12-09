import type { Product } from '@/features/products';
import { createSeedProducts, seedCategories, seedUsers } from './data/seed';

/**
 * In-memory stand-in for the backend database.
 * In the browser it is persisted to localStorage (see enablePersistence) so that
 * created products and issued refresh tokens survive a page reload, like a real server.
 */
export const db = {
  users: seedUsers,
  categories: seedCategories,
  products: createSeedProducts(),
  /** refreshToken → userId. Rotated on every refresh, like a real backend should. */
  refreshTokens: new Map<string, string>(),
};

const STORAGE_KEY = 'stockpilot.mockDb.v1';
let persist = false;

interface Snapshot {
  products: Product[];
  refreshTokens: [string, string][];
}

export function enablePersistence(): void {
  persist = true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const snapshot = JSON.parse(raw) as Snapshot;
    db.products = snapshot.products;
    db.refreshTokens = new Map(snapshot.refreshTokens);
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
}

/** Call after every write. No-op unless persistence is enabled. */
export function saveDb(): void {
  if (!persist) return;
  const snapshot: Snapshot = { products: db.products, refreshTokens: [...db.refreshTokens] };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
}

export function resetDb(): void {
  db.products = createSeedProducts();
  db.refreshTokens.clear();
  if (persist) localStorage.removeItem(STORAGE_KEY);
}

let counter = 0;
export const nextId = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}${(counter++).toString(36)}`;

export function findProduct(id: string): Product | undefined {
  return db.products.find((p) => p.id === id);
}
