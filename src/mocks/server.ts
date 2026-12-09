import { setupServer } from 'msw/node';
import { handlers } from './handlers';

/** Node-side MSW server used by Vitest. Same handlers as the browser worker. */
export const server = setupServer(...handlers);
