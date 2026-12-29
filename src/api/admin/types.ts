/* eslint-disable @typescript-eslint/no-explicit-any */
import { ID, UserRole } from "../common/shared-types";
import { BaseQueryFilters } from "../common/types";
import { ShippingRate } from "../orders/shipment/types";

export interface ApproveUserRequestPayload {
    isApproved: boolean;
}

export interface AdminUserQueryFilters extends BaseQueryFilters {
    userType?: UserRole;
    search?: string;
}

export interface AdminOrderQueryFilters extends BaseQueryFilters {
    orderId?: ID;
    startDate?: string;
    endDate?: string;
    orderType?: string;
    pickupType?: string;
    service?: string;
    search?: string;
    searchText?: string;
    sort?: "asc" | "desc" | string;
}


export interface AdminWeightDescripancyQueryFilters extends BaseQueryFilters {
    status?: string;
    page?: number;
    limit?: number;
    orderId?: ID;
    startDate?: string;
    endDate?: string;
    pickupType?: string;
    orderType?: string;
    searchText?: string;
}
export interface Address {
    id: ID;
    serviceId: ID;
    name: string;
    street1: string;
    street2?: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    phone: string;
    email: string;
}

export interface Parcel {
    id: ID;
    object: string;
    created_at: string;
    updated_at: string;
    length: number;
    width: number;
    height: number;
    predefined_package?: string | null;
    weight: number;
    mode: string;
}

export interface PostageLabel {
    id: ID;
    labelUrl: string;
}

export interface SelectedRate {
    id: ID;
    object: string;
    createdAt: string;
    updatedAt: string;         // changed from updated_at
    mode: string;
    service: string;
    carrier: string;
    rate: string;
    currency: string;
    retailRate: string;        // changed from retail_rate
    retailCurrency: string;    // changed from retail_currency
    listRate: string;         // changed from list_rate
    listCurrency: string;     // changed from list_currency
    billingType: string;      // changed from billing_type
    deliveryDays: number;     // changed from delivery_days
    deliveryDate: string | null;
    deliveryDateGuaranteed: boolean;  // changed from delivery_date_guaranteed
    estimatedDays: number;  // changed from est_delivery_days
    shipmentId: ID;           // changed from shipment_id
    carrierAccountId: string; // changed from carrier_account_id
}

export interface Tracker {
    id: ID;
    trackingCode: string;
    status: string;
    statusDetail: string;
    estimatedDeliveryDate: string | null;
    publicUrl: string;
}

export interface Shipment {
    shipmentId: ID;
    trackingCode: string;
    status: string;
    parcel: Parcel;
    postageLabel: PostageLabel;
    // selectedRate: SelectedRate;
    tracker: Tracker;
}

export interface OrderData {
    orderId: ID;
    status: string;
    createdAt: string;
    updatedAt: string;
    shipments: Shipment[];
    events: [],
    rates: []
}

export interface PackageDimension {
    length: number;
    width: number;
    height: number;
    weight: number;
}

export interface OrderDetails {
    userOrderId: ID;
    userOrderPrice: number;
    serviceName: string;
    orderDate: string;
    shippingDate: string;
    price: number;
    shipmentStatus: string;
    pickupStatus: string;
    orderType: string;
    invoiced: boolean;
    orderData: OrderData;
    shipments: {
        items: string[];
        category: string;
        quantity: number;
        price: number;
        SKU: string;
        HSNCode: string;
        weight: number;
    };
    trackingNumber?: string;
    freightCharge?: number;
    discrepancyStatus?: string,
    discrepancyCharge?: number;
    billableWeight?: number;
    packageDimension: PackageDimension;
    selectedService: any;
    labelUrl?: string;
    consignee?: string;
}

export interface ReceiverDetails extends Address {
    id: ID;
}

export interface SenderDetails {
    id: ID;
    userName: string;
    email: string;
    phoneNumber: string;
    address?: Address;
}

export interface Order {
    orderId?: ID;
    id?: string | undefined;
    orderDetails: OrderDetails;
    receiverDetails?: ReceiverDetails;
    senderDetails: SenderDetails;
}

export interface OrderStatistics {
    totalOrders: number;
    pendingOrders: number;
    approvedOrders: number;
}


export interface DescrepancyStatistics {
    totalDiscrepancy: number;
    pendingDiscrepancy: number;
    resolvedDiscrepancy: number;
}

export interface PaginatedOrderResponse {
    orders: Order[];
    pageInfo: {
        total: number;
        currentPage: number;
        size: number;
    };
}
export interface PaginatedWeightDescrepencyResponse {
    discrepancies: Order[] | undefined;
    pageInfo: {
        total: number;
        currentPage: number;
        size: number;
    };
}



export interface CreateUserOrderPayload {
    toAddress: Address;
    fromAddressId: string;
    shipments: shipments;
    packageDimension: {
        length: number;
        width: number;
        height: number;
        weight: number;
    };
}

export interface UpdateOrderPayload {
    // Define fields that can be updated
    orderId: string;
    status?: string;
    // Add other fields as necessary
}

export interface GenerateBillingResponse {
    // Define the expected response structure
    billingId: string;
    status: string;
    // Add other fields as necessary
}

export interface WeightOrderDetails {
    serviceName: string;
    orderDate: string;
    shipmentStatus: string;
    pickupStatus: string;
    trackingNumber: string;
    shipments: shipments;
    packageDimension: PackageDimension;
    discrepancyStatus: string;
    discrepancyCharge: string;
}
export interface shipments {
    items: string[];
    category: string;
    quantity: number;
    price: number;
    SKU: string;
    HSNCode: string;
    weight: number;
};

export interface WeightDiscrepancyResponse {
    discrepancies: Discrepancy[];
    pageInfo: {
        total: number;
        currentPage: number;
        size: number;
    };
}

export interface Discrepancy {
    orderId: string;                           // Unique identifier for the order
    expectedWeight: number;                    // Expected weight of the package
    actualWeight: number;                      // Actual weight of the package
    status: string;                            // Current status of the discrepancy
    discrepancy: number;                       // Discrepancy amount between expected and actual weight
    createdAt: string;                         // Date when the discrepancy was created
    updatedAt: string;                         // Date of the last update
    resolutionDate: string;
    billableWeight: string;                // Date when the discrepancy was resolved
    orderDetails: OrderDetails;                // Details of the order associated with the discrepancy
    senderDetails: SenderDetails;              // Information about the sender
    id: string;                                // Unique identifier for the discrepancy record
}

export interface Shipment {
    items: string[];                           // List of items in the shipment
    category: string;                          // Category of the items
    quantity: number;                          // Quantity of items
    price: number;                             // Price of the shipment
    SKU: string;                               // Stock Keeping Unit code for the items
    HSNCode: string;                           // Harmonized System Nomenclature code
    selectedRate?: any;
    weight: number;                            // Weight of the shipment
}

export interface CreateWeightDiscrepancyPayload {
    appliedWeight: number;
    dimension: {
        length: number;
        width: number;
        height: number;
    };
}
export interface VerifyAddressPayload {
    serviceId: string;
    orderId: string;
    address: {
        name: string;
        company: string;
        phone: string;
        email: string;
        street1: string;
        street2?: string;
        city: string;
        state: string;
        zip: string;
        country: string;
    };
}

interface ServiceData {
    id: string;
    object: string;
    created_at: string;
    updated_at: string;
    name: string;
    company: string;
    street1: string;
    street2: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    phone: string;
    email: string | null;
    mode: string;
    carrier_facility: string | null;
    residential: boolean;
    federal_tax_id: string | null;
    state_tax_id: string | null;
    verifications: {
        zip4: {
            success: boolean;
            errors: any[];
            details: any | null;
        };
        delivery: {
            success: boolean;
            errors: any[];
            details: {
                latitude: number;
                longitude: number;
                time_zone: string;
            };
        };
    };
}

export interface VerifiedAddress {
    id: string;
    userId: string;
    isDeleted: boolean;
    isPrimary: boolean;
    addressType: string;
    serviceName: string;
    serviceId: string;
    serviceData: ServiceData;
    createdAt: string;
    updatedAt: string;
    __v: number;
    orderUpdated: boolean;
    newOrderToAddress: string;
}

export interface VerifyAddressResponse {
    success: boolean;
    message: string;
    data: VerifiedAddress;
}

export interface ResolveWeightDiscrepancyPayload {
    price: string;
}

export interface DetailedUser {
    id: ID;
    userName: string;
    email: string;
    phoneNumber: string;
    role: UserRole; // Assuming UserRole is defined in shared-types
    isDeleted: boolean;
    isVerified: boolean;
    isAdminApproved: boolean;
    isActive: boolean;
    shipmentPerDay: number;
    tokenVersion: number;
    createdAt: string; // ISO date string
    updatedAt: string; // ISO date string
    pickupAddress: any;
}

export interface GetAllUsersPayload {
    [x: string]: any;

    users: DetailedUser[];
    pageInfo: {
        total: number;
        currentPage: number;
        size: number;
    };
}

export interface ShippingServicesResponse {
    shippingRateId: string;
    rates: {
        easypost: ShippingRate[];
        shippo: ShippingRate[];
    };
}


export interface CreateUserResponse {
    data: {
        id: string;
        userName: string;
        email: string;
        phoneNumber: string;
        password: string;
        role: string;
    };
}

export interface CreateUser {
    userName: string;
    email: string;
    phoneNumber: string;
    password: string;
    role: string;
}

export interface UpdateUserPayload {
    userName: string;
    email: string;
    phoneNumber: string;
    role: string;
    isDeleted?: boolean,
    isActive?: boolean,
    isVerified?: boolean,
    openingBalanceType?: "CREDIT" | "DEBIT",
    openingBalanceAmount?: number,
    credit?: number,
    debit?: number
}

export interface DeactivateUserResponse {
    userId: string;
    email: string;
    userName: string;
    phoneNumber: string;
    role: string;
    isActive: boolean
}
export interface DeactivateUser {
    userId: string,
    isActive: string
}

export interface ApproveUser {
    userId: string
}

export interface ApproveUserPayload {
    isApproved: string
}

export interface CreateShipmentPayload {
    orderIds: string[];
}

export interface AdjustBillPaymentPayload {
    userId: string;
    amountReceived: number;
    billId: string;
    amountReceivedDate?: Date;
    // amountReceivedDate?: Date | Date[];
    paymentMode?: string;
}

export interface UpdateTrackingIdPayload {
    trackingNumber: string;
    address: {
        name: string;
        phone: string;
        email: string;
        street1: string;
        street2?: string;
        city: string;
        state: string;
        zip: string;
        country: string;
    };
}

export interface TrackingResponse {
    id: string;
    shipments: shipments;
    packageDimension: PackageDimension;
    userId: string;
    toAddress: string;
    fromAddress: string;
    note: string | null;
    price: number;
    shipmentId: string;
    shipmentStatus: string;
    discrepancyCharge: number;
    pickupStatus: string;
    trackingNumber: string;
    isDeleted: boolean;
    serviceName: string;
    labelUrl: string;
    invoiced: boolean;
    isSignature: boolean;
    signatureCharge: number;
    discrepancyStatus: string;
    billableWeight: number;
    orderDate: string; // ISO date string
    createdAt: string; // ISO date string
    updatedAt: string; // ISO date string
    __v: number;
}

export interface RateResponse {
    id: string;
    service: string;
    carrier: string;
    rate: number;
    currency: string;
    signatureRate: number;
    estimatedDays: string;
    rateDetails: RateDetail[];
    status: boolean;
    country: string[];
    category: string[];
    createdAt: string;
    updatedAt: string;
    __v: number;
}

export interface CategoryResponse {
    id: string;
    category: string;
    HSNCode: string;
    items: string[];
    createdAt: string;
    updatedAt: string;
    __v: number;
}

export interface deleteRatePayload {
    ids: string[]
}

export interface RateDetail {
    rate: number;
    signatureRate: number;
    estimatedDays: string;
    status: boolean;
    country: string[];
    category: string[];
    currency: string;
}

export interface CreateRate {
    id?: string;
    service: string;
    carrier: string;
    rateDetails?: RateDetail[];
    rate?: number;
    currency?: string;
    signatureRate?: number;
    estimatedDays?: string;
    status?: boolean;
    country?: string[];
    category?: string[];
    imageUrl?: string;
}


export interface UpdateRatePayload {
    rateId: string;
    service: string;
    carrier: string;
    rateDetails: RateDetail[];
}

export interface outBoundOrderResponse {
    updatedCount: number;
    totalOrdersRequested: number;
    eligibleOrdersUpdated: number;
    updatedOrders: UpdatedOrder[];
}

export interface UpdatedOrder {
    userId: string;
    orderCreatorId: string;
    orderId: string;
    toAddress: string;
    fromAddress: string;
    price: number;
    orderType: string;
    shipmentStatus: string;
    isDeleted: boolean;
    serviceName: string;
    orderData: OrderData;
    invoiced: boolean;
    orderDate: string; // ISO 8601 date string
    __v: number;
    createdAt: string; // ISO 8601 date string
    updatedAt: string; // ISO 8601 date string
}

export interface MergeLabelsPayload {
    urls: string[];
}

export interface MergeLabelsResponse {
    mergedPdfUrl: string;
}

export interface UpdateStatusPayload {
    orderIds: string[];
    status: string;
}

export interface UpdateStoreOrderPayload {
    orderId: string;
    price?: number
    packageDimension?: {
        length?: number;
        width?: number;
        height?: number;
        weight?: number;
    };
    shipments?: {
        items?: string[];
        category?: string
    };
}

export interface ImportOrderAddress {
    toAddress: string;
    fromAddress: string;
}

export interface ImportOrderParcel {
    length: number;
    width: number;
    height: number;
    weight: number;
}

export interface ImportOrderMetadata {
    orderId: string;
    userId: string;
}

export interface ImportOrderPayload {
    toAddress: string;
    fromAddress: string;
    parcel: ImportOrderParcel;
    carrier: string;
    service: string;
    rate?: string;
    trackingNumber: string;
    metadata: ImportOrderMetadata;
}

export interface BulkImportOrdersPayload {
    orders: ImportOrderPayload[];
}

// Interface for the order data structure
interface BulkOrderData {
    shipments: any[];  // You can define specific types if needed
    events: any[];     // You can define specific types if needed
    rates: any[];      // You can define specific types if needed
}

// Interface for individual order in the response
interface BulkImportedOrder {
    userId: string;
    orderCreatorId: string;
    orderId: string;
    orderDate: string;
    toAddress: string;
    fromAddress: string;
    price: number;
    orderType: string;
    shipmentStatus: string;
    isDeleted: boolean;
    serviceName: string | null;
    invoiced: boolean;
    orderData: BulkOrderData;
    createdAt: string;
    updatedAt: string;
    __v: number;
    id: string;
}

// Interface for the complete API response
export interface BulkImportOrdersResponse {
    success: boolean;
    message: string;
    data: BulkImportedOrder[];
}



export interface CreateCategory {
    category: string;
    HSNCode: string;
    items: string[];
    id?: string;
}


export interface UpdateCategory {
    categoryId: string;
    category: string;
    HSNCode: string;
    items: string[];
}

export interface CategoryResponse {
    id: string;
    category: string;
    HSNCode: string;
    items: string[];
    createdAt: string;
    updatedAt: string;
    __v: number;
}

export interface deleteCategoryPayload {
    ids: string[];
}

export interface DeleteCategoryResponse {
    success: boolean;
    message: string;
    data: [];
}

export interface countResponsePayload {
    pendingWeightDiscrepancies: number;
    nonApprovedUsers: number;
}

export interface CancelOrderPayload {
    orderId: string;
}

export interface CancelOrderResponse {
    success: boolean;
    message: string;
    data: [];
}


