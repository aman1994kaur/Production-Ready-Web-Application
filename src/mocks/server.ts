/** Starts the same mock API inside NODE for automated tests (see src/test/setup.ts). */
import { setupServer } from 'msw/node';
import { handlers } from './handlers';

export const server = setupServer(...handlers);
