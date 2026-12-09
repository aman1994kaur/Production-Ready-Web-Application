/** All mock handlers in one list, used by both the browser (browser.ts) and tests (server.ts). */
import { authHandlers } from './authHandlers';
import { dashboardHandlers } from './dashboardHandlers';
import { productHandlers } from './productHandlers';

export const handlers = [...authHandlers, ...productHandlers, ...dashboardHandlers];
