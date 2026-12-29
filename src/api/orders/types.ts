import { OrderData } from "../admin/types";
import { ID } from "../common/shared-types";
import { BaseQueryFilters } from "../common/types";

export interface Address {
  id: ID;
  serviceId: ID;
  name: string;
  street1: string;
  street2: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
  company: string;
  email: string;
}

export interface Shipment {
  items: string[];
  category: string;
  quantity: number;
  price: number;
  SKU: string;
  HSNCode: string;

}

export interface PackageDimension {
  length: number;
  width: number;
  height: number;
  weight: number;
}

export interface CreateOrderPayload {
  toAddress: Address;
  fromAddress: ID;
  shipments: Shipment;
  packageDimension?: PackageDimension;
}

export interface UpdateOrderPayload {
  toAddress: string | {
    name: string;
    street1: string;
    street2: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    phone: string;
    email: string;
  };
  fromAddressId: ID;
  fromAddress?: ID;
  shipments?: Shipment;
  packageDimension?: PackageDimension;
  note?: string;
  userId?:string;
}

export interface OrderQueryFilters extends BaseQueryFilters {
  sort?: "asc" | "desc";
  orderId?: ID;
  startDate?: string;
  endDate?: string;
  orderType?: string;
  pickupType?: string;
  service?: string;
}

export interface ShippingRate {
  selectedRate: {
    service?: string;
    estimatedDays?: number;
    rateId?: ID;
    rate?: {
      id?: ID;
      provider?: string;
      mode?: string;
      service?: string;
      rate?: string;
      currency?: string;
      retailRate?: string;
      retailCurrency?: string;
      listRate?: string;
      listCurrency?: string;
      estimatedDays?: number;
      deliveryDate?: string | null;
      shipmentId?: ID;
      carrierAccountId?: ID;
    } | null;
  };
}

export interface OrderDetails {
  orderId: ID;
  userOrderId: ID;
  serviceName: string | null;
  orderDate: string;
  price: number;
  shipmentStatus: string;
  pickupStatus: string;
  trackingNumber: string | null;
  shipments: Shipment;
  packageDimension: PackageDimension;
  discrepancyStatus: string;
  isSettled: boolean;
  shippingRate: ShippingRate;
  billableWeight: number;
  freightCharge?: string;
  orderType?: string;
  orderData: OrderData
  note: string;
  labelUrl?: string;
}

export interface ReceiverDetails extends Address {
  id: ID;
}

export interface SenderDetails {
  id: ID;
  userName: string;
  email: string;
  phoneNumber: string;
  address: Address;
}

export interface Order {
  id: ID;
  orderDetails: OrderDetails;
  receiverDetails: ReceiverDetails;
  senderDetails: SenderDetails;
}

export interface OrderStats {
  totalOrders: number;
  pendingOrders: number;
  approvedOrders: number;
}

export interface PaginatedUserListOrderResponse {
  orders: Order[];
  pageInfo: {
    total: number;
    currentPage: number;
    size: number;
  };
}


export interface CreateWeightDiscrepancyPayload {
  appliedWeight: number;
  dimension: {
    length: number;
    width: number;
    height: number;
  };
}


export interface CreateWeightDiscrepancyResponse {
  orderId: string;
  expectedWeight: number;
  actualWeight: number;
  discrepancyStatus: 'PENDING' | 'RESOLVED';
}

// Example of the response type
export type OrdersResponse = Order[];
