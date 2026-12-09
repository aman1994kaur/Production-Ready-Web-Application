// Public API of the products feature. Other modules import only from here.
export { ProductsPage } from './pages/ProductsPage';
export { ProductDetailPage } from './pages/ProductDetailPage';
export { ProductCreatePage } from './pages/ProductCreatePage';
export { ProductEditPage } from './pages/ProductEditPage';
export { StockBadge, StatusBadge } from './components/ProductBadges';
export { productSchema, type Product } from './model/types';
export type { Category, ProductInput, ProductListParams, ProductStatus } from './model/types';
