//TODO: Match all the values with the backend values

export type SortDirection = "ASC" | "DESC";

export interface SortOption {
  label: string;
  field: string;
  direction: SortDirection;
}

export const ORDER_SORT_OPTIONS: SortOption[] = [
  { label: "Order ID (Ascending)", field: "orderId", direction: "ASC" },
  { label: "Order ID (Descending)", field: "orderId", direction: "DESC" },
  { label: "Date (Newest First)", field: "orderDate", direction: "DESC" },
  { label: "Date (Oldest First)", field: "orderDate", direction: "ASC" },
  {
    label: "Amount (Highest First)",
    field: "totalAmount",
    direction: "DESC",
  },
  { label: "Amount (Lowest First)", field: "totalAmount", direction: "ASC" },
  // Add more sort options as needed
];

export type OrderSortField = (typeof ORDER_SORT_OPTIONS)[number]["field"];

// Helper function to get sort parameters

export const getSortParams = (
  option: SortOption
): { field: string; direction: SortDirection } => {
  return { field: option.field, direction: option.direction };
};

export interface SelectOption {
  label: string;
  value: string;
}
export interface ShippingServiceWeightLimit {
  name: string;
  maxWeight: number;
}
export const ORDER_STATUSES: SelectOption[] = [
  { label: "All", value: "ALL" },
  { label: "Store Order", value: "PENDING" },
  { label: "Ready To Dispatch", value: "READY_TO_DISPATCH" },
  { label: "Manifest", value: "MANIFEST" },
  { label: "Intransit", value: "IN_TRANSIT" },
  { label: "Delivered", value: "DELIVERED" },
  { label: "Undelivered", value: "NOT_DELIVERED" },
  { label: "Generated", value: "ORDER_GENERATED" },
  { label: "Returned", value: "RETURNED" },
  { label: "Ready To Pickup", value: "READY_TO_PICKUP" },
  { label: "Cancelled", value: "CANCELLED" },
];

export type OrderStatus = (typeof ORDER_STATUSES)[number]["value"];

export const SHIPPING_SERVICES: SelectOption[] = [
  { label: "Easy Post", value: "EASYPOST" },
  { label: "Shippo", value: "SHIPPO" },
  { label: "Aramex", value: "ARAMEX" },
];

export type ShippingService = (typeof SHIPPING_SERVICES)[number]["value"];

export const PAYMENT_STATUSES: SelectOption[] = [
  { label: "Paid", value: "paid" },
  { label: "Unpaid", value: "unpaid" },
  { label: "Refunded", value: "refunded" },
  { label: "Partially Refunded", value: "partially_refunded" },
];

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number]["value"];

export const CATEGORIES = [
  { label: "Fashion Accessories", value: "FASHION ACCESSORIES" },
  {
    label: "Mechanical Movement Wrist Watch",
    value: "MECHANICAL MOVEMENT WRIST WATCH",
  },
  {
    label: "Fashion Accessories Assorted Jewelry",
    value: "FASHION ACCESSORIES ASSORTED JEWELRY",
  },
];


export const ITEMS_BY_CATEGORY: SelectOption[] = [
  { label: "Ring", value: "Ring" },
  { label: "Pendant", value: "Pendant" },
  { label: "Bracelet", value: "Bracelet" },
  { label: "Earring", value: "Earring" },
  { label: "Chain", value: "Chain" },
  { label: "Necklace", value: "Necklace" },
];

// src/constants/orderTypes.ts

export const ORDER_TYPES = {
  ADVANCE: "Advanced",
  SYSTEM: "System",
  MANUAL: "Manual",
} as const;

// Type for the order types
export type OrderType = keyof typeof ORDER_TYPES;

export const ORDER_TYPE_OPTIONS: SelectOption[] = [
  { label: ORDER_TYPES.ADVANCE, value: "ADVANCED" },
  { label: ORDER_TYPES.SYSTEM, value: "SYSTEM" },
  { label: ORDER_TYPES.MANUAL, value: "MANUAL" },
];

export const DISCREPANCY_STATUS = {
  NO_DISCREPANCY: "No Discrepancy",
  PENDING: "Pending",
  RESOLVED: "Resolved",
} as const;

export const DISCREPANCY_STATUS_OPTIONS: SelectOption[] = [
  { label: DISCREPANCY_STATUS.NO_DISCREPANCY, value: "NO_DISCREPANCY" },
  { label: DISCREPANCY_STATUS.PENDING, value: "PENDING" },
  { label: DISCREPANCY_STATUS.RESOLVED, value: "RESOLVED" },
]

export const SHIPPING_SERVICE_WEIGHT_LIMITS: ShippingServiceWeightLimit[] = [
  { name: "USPS", maxWeight: 100 },
  { name: "ARAMEX ECO", maxWeight: 100 },
  { name: "UPS", maxWeight: 500 },
  { name: "ARAMEX EXPRESS", maxWeight: 500 },
];