import { z } from 'zod';

/**
 * Validated, typed view of the build-time environment.
 * The app fails fast at startup if a required variable is missing or malformed,
 * instead of failing later with a confusing network error.
 */
const envSchema = z.object({
  VITE_APP_NAME: z.string().min(1).default('StockPilot'),
  VITE_API_BASE_URL: z.string().min(1),
  VITE_API_TIMEOUT_MS: z.coerce.number().int().positive().default(15000),
  VITE_ENABLE_MOCKS: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
});

const parsed = envSchema.safeParse(import.meta.env);

if (!parsed.success) {
  throw new Error(`Invalid environment configuration:\n${z.prettifyError(parsed.error)}`);
}

export const env = {
  appName: parsed.data.VITE_APP_NAME,
  apiBaseUrl: parsed.data.VITE_API_BASE_URL.replace(/\/+$/, ''),
  apiTimeoutMs: parsed.data.VITE_API_TIMEOUT_MS,
  enableMocks: parsed.data.VITE_ENABLE_MOCKS,
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
  mode: import.meta.env.MODE,
} as const;
