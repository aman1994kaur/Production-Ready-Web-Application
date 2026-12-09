import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/index.css';

async function enableMocking(): Promise<void> {
  // Compared against the raw string so Vite can drop the whole mocks chunk from builds that disable it.
  if (import.meta.env.VITE_ENABLE_MOCKS !== 'true') return;
  const { worker } = await import('./mocks/browser');
  await worker.start({ onUnhandledRequest: 'bypass', quiet: import.meta.env.PROD });
}

async function bootstrap(): Promise<void> {
  await enableMocking();
  // App is imported after mocks start so no request can slip past the service worker.
  const { App } = await import('./app/App');
  const root = document.getElementById('root');
  if (!root) throw new Error('Root element #root not found');
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void bootstrap();
