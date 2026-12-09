/**
 * PUBLIC API OF THE PRODUCTS FEATURE
 * Other parts of the app (routes, dashboard, mocks) import only what's listed here.
 */
export { ProductsPage } from './pages/ProductsPage';
export { ProductDetailPage } from './pages/ProductDetailPage';
export { ProductCreatePage } from './pages/ProductCreatePage';
export { ProductEditPage } from './pages/ProductEditPage';
export { StockBadge, StatusBadge } from './components/ProductBadges';
export { productSchema } from './model/types';
export type {
  Category,
  Product,
  ProductInput,
  ProductListParams,
  ProductStatus,
} from './model/types';
