/**
 * PRODUCT DATA HOOKS (React Query)
 * --------------------------------
 * Components never call the API directly. They call these hooks, which give back:
 *   data       the result (undefined until it arrives)
 *   isPending  true during the first load → show skeletons
 *   error      set if it failed → show <ErrorState>
 *   refetch()  try again
 *
 * React Query also caches results: visiting the same product twice doesn't fetch it twice,
 * and two components asking for the same data share one request.
 *
 * useQuery    = READ data (GET)
 * useMutation = CHANGE data (POST/PUT/DELETE). After a change we "invalidate" related
 *               queries so React Query re-fetches fresh data.
 */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/components/ui';
import { getErrorMessage } from '@/lib/api';
import { sharedQueryKeys } from '@/lib/query/sharedKeys';
import { productsApi } from '../api/productsApi';
import { productKeys } from '../api/queryKeys';
import type { ProductInput, ProductListParams } from '../model/types';

// ---------- Reading ----------

export function useProducts(params: ProductListParams) {
  return useQuery({
    queryKey: productKeys.list(params), // a new key whenever params change → new request
    queryFn: ({ signal }) => productsApi.list(params, signal),
    // While page 2 loads, keep showing page 1 (faded) instead of flashing skeletons.
    placeholderData: keepPreviousData,
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: ({ signal }) => productsApi.get(id, signal),
  });
}

export function useCategories() {
  return useQuery({
    queryKey: productKeys.categories,
    queryFn: ({ signal }) => productsApi.categories(signal),
    staleTime: 10 * 60 * 1000, // categories rarely change: treat them as fresh for 10 minutes
  });
}

/** Starts loading a product BEFORE the user clicks (on hover), so the page opens instantly. */
export function usePrefetchProduct() {
  const queryClient = useQueryClient();
  return (id: string) => {
    void queryClient.prefetchQuery({
      queryKey: productKeys.detail(id),
      queryFn: ({ signal }) => productsApi.get(id, signal),
    });
  };
}

// ---------- Changing ----------

/** After any change, the product lists and dashboard numbers may be out of date. */
function useRefreshAfterChange() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    void queryClient.invalidateQueries({ queryKey: sharedQueryKeys.dashboard });
  };
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  const refreshAfterChange = useRefreshAfterChange();
  return useMutation({
    mutationFn: (input: ProductInput) => productsApi.create(input),
    onSuccess: (product) => {
      // Put the new product straight into the cache, so its detail page needs no request.
      queryClient.setQueryData(productKeys.detail(product.id), product);
      refreshAfterChange();
      toast.success(`“${product.name}” was created.`);
    },
  });
}

export function useUpdateProduct(id: string) {
  const queryClient = useQueryClient();
  const refreshAfterChange = useRefreshAfterChange();
  return useMutation({
    mutationFn: (input: ProductInput) => productsApi.update(id, input),
    onSuccess: (product) => {
      queryClient.setQueryData(productKeys.detail(id), product);
      refreshAfterChange();
      toast.success('Changes saved.');
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  const refreshAfterChange = useRefreshAfterChange();
  return useMutation({
    mutationFn: (id: string) => productsApi.remove(id),
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: productKeys.detail(id) });
      refreshAfterChange();
      toast.success('Product deleted.');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
