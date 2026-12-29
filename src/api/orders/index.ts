import { CancelOrderResponse } from "../admin/types";
import { CancelOrderPayload } from "../admin/types";
import { createApi } from "../common/api-factory";
import { ID } from "../common/shared-types";
import { ApiResponse } from "../common/types";
import {
    CreateOrderPayload,
    Order,
    OrderStats,
    UpdateOrderPayload,
    CreateWeightDiscrepancyResponse,
    CreateWeightDiscrepancyPayload
} from "./types";

const ORDER_BASE_URL = "/user/order";

const api = createApi(ORDER_BASE_URL);

export const orderApi = {
    createUserOrder: (payload: CreateOrderPayload) => api.post<ApiResponse<Order>, CreateOrderPayload>("", payload),
    updateOrder: (orderId: ID, payload: UpdateOrderPayload) => api.patch<ApiResponse<Order>, UpdateOrderPayload>(`/${orderId}`, payload),
    deleteOrder: (orderId: ID) => api.delete<ApiResponse<null>>(`/${orderId}`),
    orderStats: () => api.get<ApiResponse<OrderStats>>("/statistics"),

    UserCancelOrder: (orderId: string, payload: CancelOrderPayload) =>
        api.post<ApiResponse<CancelOrderResponse>>(`/cancel/${orderId}`, payload),

    // Weight Discrepancy
    createWeightDiscrepancy: (orderId: string, payload: CreateWeightDiscrepancyPayload) =>
        api.post<CreateWeightDiscrepancyResponse, CreateWeightDiscrepancyPayload>(
            `/weight-discrepancy/${orderId}`,
            payload
        ),
};