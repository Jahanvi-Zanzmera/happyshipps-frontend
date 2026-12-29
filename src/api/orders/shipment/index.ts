import { createApi } from "@/api/common/api-factory";
import { ID } from "../../common/shared-types";
import { ApiResponse } from "../../common/types";
import {
    CreateShipmentLabelPayload,
    ShipmentDetails,
    ShipmentLabel
} from "./types";

const SHIPMENT_BASE_URL = "/shipment";

const api = createApi(SHIPMENT_BASE_URL);

export const shipmentApi = {
    selectShippingService: (orderId: ID, rateId: string) => api.post<ApiResponse<ShipmentDetails>>(`/order/${orderId}/select-service`, { rateId }),
    createShipmentLabel: (payload: CreateShipmentLabelPayload) => api.post<ApiResponse<ShipmentLabel[]>, CreateShipmentLabelPayload>("/create-shipment-label", payload),
    getShipmentDetails: (orderId: ID) => api.get<ApiResponse<ShipmentDetails>>(`/order/${orderId}`),
};