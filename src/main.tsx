/**
 * ENTRY POINT: the first file that runs (index.html loads it).
 * ------------------------------------------------------------
 * 1. If mocks are enabled (VITE_ENABLE_MOCKS=true), start the fake API (MSW) first,
 *    so no request can reach the network before the fake API is ready.
 * 2. Then load the App and draw it inside <div id="root"> in index.html.
 *
 * The mock code is loaded with `import()` only when needed. In production builds
 * (VITE_ENABLE_MOCKS=false) the build tool sees this can never run and leaves it out entirely.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/index.css';

async function startMockApiIfEnabled(): Promise<void> {
  if (import.meta.env.VITE_ENABLE_MOCKS !== 'true') return;
  const { worker } = await import('./mocks/browser');
  // 'bypass' = requests we don't fake (fonts, images...) go to the real network.
  await worker.start({ onUnhandledRequest: 'bypass' });
}

async function start(): Promise<void> {
  await startMockApiIfEnabled();
  const { App } = await import('./app/App');

  const rootElement = document.getElementById('root');
  if (!rootElement) throw new Error('Could not find <div id="root"> in index.html');

  // StrictMode runs extra checks in development to catch common mistakes (no effect in production).
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void start();
