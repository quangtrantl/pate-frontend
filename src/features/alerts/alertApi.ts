import { apiRequest } from '../../shared/api/apiClient'

export type AlertStatus = 'Open' | 'Verified' | 'Dismissed' | 'Resolved'
export type AlertSeverity = 'Info' | 'Attention' | 'Medium' | 'High' | 'Blocked'
export interface AlertItem { id: string; customerId?: string; orderId?: string; type: string; severity: AlertSeverity; status: AlertStatus; reason: string; resolution?: string; createdAt: string; resolvedAt?: string }

export const alertApi = {
  list: (status?: AlertStatus) => apiRequest<AlertItem[]>(`/alerts?page=1&pageSize=100${status ? `&status=${status}` : ''}`),
  verify: (id: string) => apiRequest<AlertItem>(`/alerts/${id}/verify`, { method: 'POST' }),
  dismiss: (id: string, resolution: string) => apiRequest<AlertItem>(`/alerts/${id}/dismiss`, { method: 'POST', body: { resolution } }),
  resolve: (id: string, resolution: string) => apiRequest<AlertItem>(`/alerts/${id}/resolve`, { method: 'POST', body: { resolution } }),
}
