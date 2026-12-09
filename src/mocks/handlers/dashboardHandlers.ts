/** MOCK DASHBOARD ENDPOINT: calculates the summary numbers from the fake database. */
import { delay, http } from 'msw';
import { userFromRequest } from '../auth';
import { db } from '../db';
import { api, fail, ok } from '../utils';

export const dashboardHandlers = [
  http.get(api('/dashboard/summary'), async ({ request }) => {
    await delay();
    if (!userFromRequest(request)) return fail(401, 'UNAUTHORIZED', 'Authentication required.');

    const live = db.products.filter((p) => p.status !== 'archived');
    const value = (list: typeof live) =>
      Math.round(list.reduce((sum, p) => sum + p.price * p.quantity, 0) * 100) / 100;
    const low = live.filter((p) => p.quantity > 0 && p.quantity <= p.reorderLevel);
    const out = live.filter((p) => p.quantity <= 0);

    return ok({
      totalProducts: live.length,
      activeProducts: live.filter((p) => p.status === 'active').length,
      totalInventoryValue: value(live),
      lowStockCount: low.length,
      outOfStockCount: out.length,
      categoryBreakdown: db.categories
        .map((c) => {
          const inCat = live.filter((p) => p.categoryId === c.id);
          return {
            categoryId: c.id,
            categoryName: c.name,
            productCount: inCat.length,
            inventoryValue: value(inCat),
          };
        })
        .sort((a, b) => b.inventoryValue - a.inventoryValue),
      lowStockProducts: [...out, ...low].sort((a, b) => a.quantity - b.quantity).slice(0, 6),
    });
  }),
];
