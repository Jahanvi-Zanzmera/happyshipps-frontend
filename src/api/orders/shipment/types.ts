import { ID } from "../../common/shared-types";

export interface Parcel {
    length: number;
    width: number;
    height: number;
    weight: number;
}

export interface ShippingServicesPayload {
    toAddress: ID;
    fromAddress: ID;
    parcel: Parcel;
}

export interface ShippingRate {
    id: string;
    provider: string;
    mode: string;
    service: string;
    rate: string;
    currency: string;
    retailRate: string;
    retailCurrency: string;
    listRate: string;
    listCurrency: string;
    estimatedDays: number | null;
    deliveryDate: string | null;
    shipmentId: string;
    carrierAccountId: string;
    signatureRate: string;
    imageUrl: string;
}

export interface ShippingServicesResponse {
    shippingRateId: string;
    rates: ShippingRate[]
}

export interface ShippingService {
    // TODO: Update this interface with the correct properties from the API response
    id: string;
    carrier: string;
    service: string;
    rate: number;
}

export interface CreateShipmentLabelPayload {
    orderIds: ID[];
}

export interface ShipmentLabel {
    // TODO: Update this interface with the correct properties from the API response
    orderId: ID;
    labelUrl: string;
    trackingNumber: string;
}

export interface ShipmentDetails {
    shipments: {
        items: string[];
        category: string;
        quantity: number;
        price: number;
        SKU: string;
        HSNCode: string;
        weight: number;
    };
    packageDimension: {
        length: number;
        width: number;
        height: number;
        weight: number;
    };
    userId: ID;
    toAddress: ID;
    fromAddress: ID;
    note: string | null;
    price: number;
    shipmentId: ID | null;
    shipmentStatus: string;
    pickupStatus: string;
    trackingNumber: string | null;
    isDeleted: boolean;
    serviceName: string;
    orderData: unknown;
    invoiced: boolean;
    isSettled: boolean;
    discrepancyStatus: string;
    orderDate: string;
    createdAt: string;
    updatedAt: string;
    __v: number;
    id: ID;
}
