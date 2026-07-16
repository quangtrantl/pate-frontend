export type OrderStatus = 'Draft' | 'Confirmed' | 'Preparing' | 'ReadyForDelivery' | 'Closed' | 'Cancelled'

export interface CreateOrderItemRequest {
  productVariantId: string
  sku: string
  productName: string
  quantity: number
  unitPrice: number
}

export interface CreateOrderRequest {
  customerName: string
  phone: string
  deliveryAddress: string
  items: CreateOrderItemRequest[]
}

export interface OrderItemResponse extends CreateOrderItemRequest { id: string; lineTotal: number }

export interface OrderDetailResponse {
  id: string
  code: string
  customerId: string
  customerName: string
  phone: string
  deliveryAddress: string
  status: OrderStatus
  deliveryStatus: string
  paymentStatus: string
  totalAmount: number
  amountToCollect: number
  currency: 'VND'
  version: number
  items: OrderItemResponse[]
}

export interface OrderListItemResponse {
  id: string; code: string; customerId: string; customerName: string; phone: string; status: OrderStatus
  deliveryStatus: string; paymentStatus: string; totalAmount: number; createdAt: string; version: number
}
export interface OrderListResponse { items: OrderListItemResponse[]; page: number; pageSize: number; totalItems: number; totalPages: number }
