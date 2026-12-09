/**
 * ENVIRONMENT CONFIGURATION
 * -------------------------
 * Settings that change between environments (your laptop, tests, production) live in
 * `.env.*` files at the project root, NOT in the code. For example the API address:
 *   .env.development  → VITE_API_BASE_URL=/api/v1                      (fake mock API)
 *   .env.production   → VITE_API_BASE_URL=https://api.example.com/v1    (real backend)
 *
 * Vite reads the right file for the current "mode" and puts the values on `import.meta.env`.
 * Only variables starting with `VITE_` are made available to browser code.
 *
 * This file checks those values once at startup (using the Zod library) and exports a
 * clean, typed `env` object. Every other file imports `env` from here instead of reading
 * `import.meta.env` directly.
 */
import { z } from 'zod';

// Describe what each variable must look like. `z.coerce.number()` turns the text "15000" into 15000.
const envSchema = z.object({
  VITE_APP_NAME: z.string().min(1).default('StockPilot'),
  VITE_API_BASE_URL: z.string().min(1),
  VITE_API_TIMEOUT_MS: z.coerce.number().int().positive().default(15000),
  VITE_ENABLE_MOCKS: z.enum(['true', 'false']).default('false'),
});

const result = envSchema.safeParse(import.meta.env);

// Stop immediately with a clear message if something is missing or wrong.
if (!result.success) {
  throw new Error(`Invalid environment configuration:\n${z.prettifyError(result.error)}`);
}

const values = result.data;

export const env = {
  appName: values.VITE_APP_NAME,
  // Remove any trailing "/" so we can safely write `${apiBaseUrl}/products`.
  apiBaseUrl: values.VITE_API_BASE_URL.replace(/\/+$/, ''),
  apiTimeoutMs: values.VITE_API_TIMEOUT_MS,
  enableMocks: values.VITE_ENABLE_MOCKS === 'true',
};
