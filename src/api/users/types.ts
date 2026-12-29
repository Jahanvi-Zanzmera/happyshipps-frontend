import { OrderDetails, SenderDetails } from "../admin/types";
import { Email, ID, UserRole } from "../common/shared-types";
import { BaseQueryFilters } from "../common/types";

export interface UpdateUserPayload {
    userName?: string;
    phoneNumber?: string;
    shipmentPerDay?: number;
}

export interface ChangePasswordPayload {
    oldPassword: string;
    newPassword: string;
}

export interface ForgotPasswordPayload {
    email: Email;
}

export interface ResetPasswordPayload {
    password: string;
    token: string;
}

export interface UserQueryFilters extends BaseQueryFilters {
    role?: UserRole;
    isVerified?: boolean;
}


export interface Address {
    id: ID;
    street1: string;
    street2?: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    name: string;
    email: string;
    phone: string;
    isDefault?: boolean;
}

export interface CreateAddressPayload {
    street1: string;
    street2?: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    name: string;
    email: string;
    phone: string;
    company?: string;
    isDefault?: boolean;
}

export interface UpdateAddressPayload extends Partial<CreateAddressPayload> { }

export interface AddressQueryFilters extends BaseQueryFilters {
    // Add any specific filters for addresses if needed
}

export interface GenerateOrderLabelPayload {
    orderIds: string[]; // Array of order IDs for which labels are to be generated
}

export interface OrderLabelResponse {
    orderId: string; // The ID of the order
    labelUrl: string; // The URL of the generated label
}

export interface ShippingFilterType extends BaseQueryFilters {
    startDate?: string;
    endDate?: string;

}

export interface ShippingResponse {
    orders: Shipping[];
    pageInfo: {
        total: number;
        currentPage: number;
        size: number;
    };
}
export interface BillingResponse {
    bills: BillingData[];
    pageInfo: {
        total: number;
        currentPage: number;
        size: number;
    };
}

// type User = {
//     userId: string;
//     userName: string;
//     email: string;
//     phoneNumber: string;
// };

type BillingPeriod = {
    from: string;
    to: string;
};

type Service = {
    serviceName: string;
    carrier: string;
    totalAmount: number;
    count: number;
};

type Order = {
    consignee: string;
    country: string;
    orderId: string;
    orderDate: string;
    trackingNumber: string;
    discrepancyCharge: number;
    signatureCharge: number;
    category: string;
    quantity: number;
    billableWeight: number;
    serviceName: string;
    carrier: string;
    amount: number;
    totalFreightCharge: number;
};

type BilledParty = {
    userId: string;
    userName: string;
    email: string;
    phoneNumber: string;
    address?: Address;
};

type BilledFrom = BilledParty & Address;

type PaymentEntry = {
    date: Date; 
    amount: number;
    paymentMode:  string; 
  };

export type BillingData = {
    billingPeriod: BillingPeriod;
    billId: string;
    billedTo: BilledParty;
    billedFrom: BilledFrom;
    orders: Order[];
    billingDate: string;
    dueDate: string;
    services: Service[];
    totalAmount: number;
    status: "UNPAID" | "PAID" | "PARTIALLY_PAID";
    amountReceived: number;
    payableAmount: number;
    totalFreightCharge: number;
    paidAmount: number;
    pendingAmount: number;
    paymentHistory: PaymentEntry[];
};

export interface Shipping {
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



export interface BillsOrder {
    orderId: string;
    orderDate: string;
    trackingNumber: string;
    category: string;
    quantity: number;
    serviceName: string;
    consignee: string;
    country: string;
    carrier: string;
    billableWeight: number;
    discrepancyCharge: number;
    signatureCharge?: number;
    amount: number;
    totalFreightCharge: number;
}

export interface BillingAddress {
    userId: string;
    userName: string;
    email: string;
    phoneNumber: string;
    street1: string;
    street2?: string;
    city: string;
    state: string;
    zip: string;
    country: string;
}

export interface BilledToAddress {
    userId: string;
    userName: string;
    email: string;
    phoneNumber: string;
    address: {
        name?: string;
        street1: string;
        street2?: string;
        city: string;
        state: string;
        zip: string;
        country: string;
    };
}

export interface Bill {
    billingPeriod: {
        from: string;
        to: string;
    };
    billId: string;
    billingDate: string;
    dueDate: string;
    billedFrom: BillingAddress;
    billedTo: BilledToAddress;
    orders: BillsOrder[];
    totalAmount: number;
    totalFreightCharge: number;
    payableAmount: number;
    status: string;
    amountReceived?: number;
    pendingAmount?: number;
    pageInfo: {
        currentPage: number;
        totalPages: number;
        totalOrders: number;
    };
}

export interface InvoicePDFProps {
    data: {
        bills: Bill[];
        pageInfo: {
            currentPage: number;
            totalPages: number;
            totalOrders: number;
        };
    };
}