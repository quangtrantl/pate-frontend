import { apiRequest } from '../../shared/api/apiClient'

export type ReconciliationDecision = 'Unpaid' | 'CustomerReportedPaid' | 'CourierReportedCollected' | 'PendingReconciliation' | 'PartiallyPaid' | 'Paid' | 'Refunded' | 'Disputed' | 'WrittenOff' | 'NotRequired'

export interface ReconciliationItem {
  id: string
  paymentReportId: string
  orderId: string
  expectedAmount: number
  reportedAmount: number
  confirmedAmount: number
  decision: ReconciliationDecision
  reason: string
  createdAt: string
}

interface ReconcileRequest { reconcilerId: string; amount: number; reason: string }

export const reconciliationApi = {
  list: () => apiRequest<ReconciliationItem[]>('/reconciliations'),
  confirm: (paymentReportId: string, request: ReconcileRequest) =>
    apiRequest<ReconciliationItem>(`/reconciliations/${paymentReportId}/confirm`, { method: 'POST', body: request }),
  markPartial: (paymentReportId: string, request: ReconcileRequest) =>
    apiRequest<ReconciliationItem>(`/reconciliations/${paymentReportId}/mark-partial`, { method: 'POST', body: request }),
  dispute: (paymentReportId: string, request: ReconcileRequest) =>
    apiRequest<ReconciliationItem>(`/reconciliations/${paymentReportId}/dispute`, { method: 'POST', body: request }),
}
