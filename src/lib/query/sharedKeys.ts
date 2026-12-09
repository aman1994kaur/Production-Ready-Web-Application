/**
 * Query keys that more than one feature needs to know about (e.g. a product mutation
 * invalidates dashboard aggregates). Feature-private keys stay inside the feature.
 */
export const sharedQueryKeys = {
  dashboard: ['dashboard'] as const,
};
