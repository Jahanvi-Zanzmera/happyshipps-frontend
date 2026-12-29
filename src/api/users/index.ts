import { User } from "@/modules/authentication/store/user";
import { createApi } from "../common/api-factory";
import { ApiResponse, PaginatedResponse } from "../common/types";
import {
    ChangePasswordPayload,
    ForgotPasswordPayload,
    ResetPasswordPayload,
    UpdateUserPayload,
    CreateAddressPayload,
    UpdateAddressPayload,
    AddressQueryFilters,
    Address,
    GenerateOrderLabelPayload,
    OrderLabelResponse,
    ShippingFilterType,
    BillingResponse,
} from "./types";
import { ID } from "../common/shared-types";
import { ShippingServicesPayload, ShippingServicesResponse } from "../orders/shipment/types";
import { OrderQueryFilters, PaginatedUserListOrderResponse } from "../orders/types";

const USER_BASE_URL = "/user";

const api = createApi(USER_BASE_URL);

export const userApi = {
    getCurrentUser: () => api.get<User>("/me"),
    updateUser: (payload: UpdateUserPayload) => api.patch<ApiResponse<User>, UpdateUserPayload>("/update-user", payload),
    changePassword: (payload: ChangePasswordPayload) => api.patch<ApiResponse<null>, ChangePasswordPayload>("/change-password", payload),
    forgotPassword: (payload: ForgotPasswordPayload) => api.post<ApiResponse<null>, ForgotPasswordPayload>("/forgot-password", payload),
    resetPassword: (payload: ResetPasswordPayload) =>
        api.post<ApiResponse<null>>(`/reset-password?token=${payload.token}`, {
            password: payload.password
        }),

    // New Address APIs
    createAddress: (payload: CreateAddressPayload) => api.post<ApiResponse<Address>, CreateAddressPayload>("/address", payload),
    listAddresses: (filters?: AddressQueryFilters) => api.get<PaginatedResponse<Address>>("/address", { params: filters }),
    updateAddress: (addressId: ID, payload: UpdateAddressPayload) => api.patch<ApiResponse<Address>, UpdateAddressPayload>(`/address/${addressId}`, payload),
    deleteAddress: (addressId: ID) => api.delete<ApiResponse<null>>(`/address/${addressId}`),
    getAddressById: (addressId: ID) => api.get<ApiResponse<Address>>(`/address/${addressId}`),

    getShippingServices: (orderId: ID, payload: ShippingServicesPayload) => api.post<ShippingServicesResponse, ShippingServicesPayload>(`/shipment/order/${orderId}`, payload),
    listUserOrders: (filters: OrderQueryFilters, userId?: ID) => api.get<PaginatedUserListOrderResponse>(`/order/${userId}`, { ...filters }),
    generateOrderLabel: (payload: GenerateOrderLabelPayload) =>
        api.post<ApiResponse<OrderLabelResponse[]>, GenerateOrderLabelPayload>("/order/label", payload),

    getBillingSummary: (filters: ShippingFilterType) =>
        api.get<BillingResponse>('/billing/list', filters),
};