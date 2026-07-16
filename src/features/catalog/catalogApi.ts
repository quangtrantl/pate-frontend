import { apiRequest } from '../../shared/api/apiClient'

export interface ProductVariant { id: string; productId: string; sku: string; name: string; unit: string; price: number; isActive: boolean; createdAt: string }
export interface Product { id: string; name: string; isActive: boolean; variants: ProductVariant[]; createdAt: string }

export const catalogApi = {
  list: () => apiRequest<Product[]>('/catalog/products'),
  setProductActive: (id: string, active: boolean, reason: string) => apiRequest<Product>(`/catalog/products/${id}/${active ? 'activate' : 'deactivate'}`, { method: 'POST', body: { reason } }),
  updateVariant: (variant: ProductVariant, price: number, reason: string) => apiRequest<ProductVariant>(`/catalog/variants/${variant.id}`, { method: 'PUT', body: { name: variant.name, unit: variant.unit, price, reason } }),
  setVariantActive: (id: string, active: boolean, reason: string) => apiRequest<ProductVariant>(`/catalog/variants/${id}/${active ? 'activate' : 'deactivate'}`, { method: 'POST', body: { reason } }),
}
