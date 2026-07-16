import { apiRequest } from '../../shared/api/apiClient'

export interface CustomerListItem { id: string; name: string; phone: string; isBlocked: boolean; blockReason?: string; createdAt: string }
export interface CustomerDetail extends CustomerListItem { addresses: { id: string; addressLine: string; isDefault: boolean }[] }

export const customerApi = {
  list: (search = '') => apiRequest<CustomerListItem[]>(`/customers?search=${encodeURIComponent(search)}&page=1&pageSize=100`),
  get: (id: string) => apiRequest<CustomerDetail>(`/customers/${id}`),
  block: (id: string, reason: string) => apiRequest<CustomerDetail>(`/customers/${id}/block`, { method: 'POST', body: { reason } }),
  unblock: (id: string, reason: string) => apiRequest<CustomerDetail>(`/customers/${id}/unblock`, { method: 'POST', body: { reason } }),
}
