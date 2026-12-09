/**
 * Starts the mock API inside the BROWSER using a Service Worker (public/mockServiceWorker.js).
 * Only loaded when VITE_ENABLE_MOCKS=true (see main.tsx).
 */
import { setupWorker } from 'msw/browser';
import { enablePersistence, resetDb } from './db';
import { handlers } from './handlers';

enablePersistence();

export const worker = setupWorker(...handlers);

// Handy during demos: run `__resetMockDb()` in the console to restore seed data.
(window as unknown as { __resetMockDb: () => void }).__resetMockDb = resetDb;
