import { authHandlers } from './authHandlers';
import { dashboardHandlers } from './dashboardHandlers';
import { productHandlers } from './productHandlers';

export const handlers = [...authHandlers, ...productHandlers, ...dashboardHandlers];
