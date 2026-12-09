import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { initAuth, resetAuthForTests } from '@/features/auth';
import { resetDb } from '@/mocks/db';
import { server } from '@/mocks/server';

// jsdom doesn't implement <dialog> modality yet.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
}

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
  resetDb();
  resetAuthForTests();
  initAuth();
  localStorage.clear();
});
afterAll(() => server.close());

// Same wiring App.tsx does at startup: lets the HTTP client refresh tokens on 401.
initAuth();
