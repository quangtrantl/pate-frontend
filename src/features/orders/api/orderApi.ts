import { apiRequest } from '../../../shared/api/apiClient'
import type { CreateOrderRequest, OrderDetailResponse, OrderListResponse, OrderStatus } from './orderTypes'

export const orderApi = {
  list: (search = '', status?: OrderStatus, page = 1) => apiRequest<OrderListResponse>(`/orders?search=${encodeURIComponent(search)}&page=${page}&pageSize=20${status ? `&status=${status}` : ''}`),
  create: (request: CreateOrderRequest) => apiRequest<OrderDetailResponse>('/orders', { method: 'POST', body: request }),
  getById: (orderId: string) => apiRequest<OrderDetailResponse>(`/orders/${orderId}`),
  confirm: (orderId: string, version: number) => apiRequest<OrderDetailResponse>(`/orders/${orderId}/confirm`, { method: 'POST', body: { version } }),
  startPreparing: (orderId: string, version: number) => apiRequest<OrderDetailResponse>(`/orders/${orderId}/start-preparing`, { method: 'POST', body: { version } }),
  markReady: (orderId: string, version: number) => apiRequest<OrderDetailResponse>(`/orders/${orderId}/mark-ready`, { method: 'POST', body: { version } }),
  cancel: (orderId: string, version: number, reason: string) => apiRequest<OrderDetailResponse>(`/orders/${orderId}/cancel`, { method: 'POST', body: { version, reason } }),
  close: (orderId: string, version: number) => apiRequest<OrderDetailResponse>(`/orders/${orderId}/close`, { method: 'POST', body: { version } }),
}
