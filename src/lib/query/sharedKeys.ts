/**
 * React Query stores every response in a cache under a "query key" (an array like ['products', 'list']).
 * Most keys are private to one feature. This file holds the few keys that more than one feature uses:
 * e.g. when a product is saved, the products feature tells React Query
 * "the dashboard numbers are out of date", using the key below.
 */
export const sharedQueryKeys = {
  dashboard: ['dashboard'],
};
