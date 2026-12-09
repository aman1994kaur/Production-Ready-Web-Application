/**
 * TEST SETUP: runs before every test file.
 *  - adds extra matchers such as expect(el).toBeInTheDocument()
 *  - starts the mock API in Node, so tests use the same fake backend as the browser
 *  - after each test: resets the fake database, the login state and localStorage,
 *    so every test starts from the same clean state
 */
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { initAuth, resetAuthForTests } from '@/features/auth';
import { resetDb } from '@/mocks/db';
import { server } from '@/mocks/server';

// The fake browser used by tests (jsdom) doesn't support <dialog>.showModal(), so we add a simple version.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
}

// jsdom has no <canvas> drawing; axe-core probes it, so return null quietly instead of logging an error.
HTMLCanvasElement.prototype.getContext = () => null;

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
