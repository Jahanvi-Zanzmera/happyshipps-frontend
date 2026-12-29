/* eslint-disable @typescript-eslint/no-unused-vars */
import { User } from '@/modules/authentication/store/user';
import { createApi } from '../common/api-factory';
import { ID } from '../common/shared-types';
import { ApiResponse } from '../common/types';
import { ShippingServicesPayload } from '../orders/shipment/types';
import {
    AdminOrderQueryFilters,
    AdminUserQueryFilters,
    ApproveUserRequestPayload,
    CreateUserOrderPayload,
    CreateWeightDiscrepancyPayload,
    GenerateBillingResponse,
    GetAllUsersPayload,
    OrderStatistics,
    PaginatedOrderResponse,
    ResolveWeightDiscrepancyPayload,
    UpdateOrderPayload,
    ShippingServicesResponse,
    AdminWeightDescripancyQueryFilters,
    DescrepancyStatistics,
    WeightDiscrepancyResponse,
    DeactivateUserResponse,
    DeactivateUser,
    ApproveUser,
    ApproveUserPayload,
    CreateUser,
    CreateUserResponse,
    CreateShipmentPayload,
    AdjustBillPaymentPayload,
    UpdateTrackingIdPayload,
    TrackingResponse,
    RateResponse,
    deleteRatePayload,
    VerifyAddressPayload,
    VerifyAddressResponse,
    CreateRate,
    UpdateRatePayload,
    outBoundOrderResponse,
    MergeLabelsPayload,
    MergeLabelsResponse,
    UpdateStatusPayload,
    UpdateStoreOrderPayload,
    ImportOrderPayload,
    BulkImportOrdersResponse,
    CategoryResponse,
    CreateCategory,
    UpdateCategory,
    deleteCategoryPayload,
    DeleteCategoryResponse,
    countResponsePayload,
    CancelOrderPayload,
    CancelOrderResponse,
    UpdateUserPayload
} from './types';
import { BillingResponse, GenerateOrderLabelPayload, ShippingFilterType, ShippingResponse } from '../users/types';

const ADMIN_BASE_URL = '/admin';

const api = createApi(ADMIN_BASE_URL);

export const adminApi = {
    // User Management
    approveUserRequest: (userId: string, payload: ApproveUserRequestPayload) =>
        api.post<ApiResponse<null>>(`/user/approve-user-request/${userId}`, payload),

    getAllUsers: (filters: AdminUserQueryFilters) =>
        api.get<GetAllUsersPayload>('/user/list', filters),


    getCount: () =>
        api.get<ApiResponse<countResponsePayload>>('/count'),

    changePassword: (payload: { oldPassword: string; newPassword: string }) =>
        api.patch<ApiResponse<null>>('/change-password', payload),

    forgotPassword: (email: string) =>
        api.post<ApiResponse<null>>('/forgot-password', { email }),

    resetPassword: (token: string, password: string) =>
        api.post<ApiResponse<null>>(`/reset-password?token=${token}`, { password }),

    updateUser: (payload: UpdateOrderPayload) =>
        api.patch<ApiResponse<null>>('/update-user', payload),

    getCurrentUser: () =>
        api.get<ApiResponse<User>>('/user/current'),

    // Order Management
    createUserOrder: (payload: CreateUserOrderPayload) =>
        api.post<ApiResponse<null>>('/order', payload),

    updateOrder: (orderId: string, payload: UpdateOrderPayload) =>
        api.patch<ApiResponse<null>>(`/order/${orderId}`, payload),

    AdminCancelOrder: (orderId: string, payload: CancelOrderPayload) =>
        api.post<ApiResponse<CancelOrderResponse>>(`/order/cancel/${orderId}`, payload),

    listOrders: (filters: AdminOrderQueryFilters) =>
        api.get<PaginatedOrderResponse>('/order/list', filters),

    getOrderStatistics: () =>
        api.get<OrderStatistics>('/order/statistics'),

    generateBilling: () =>
        api.get<GenerateBillingResponse>('/user/billing'),

    sendEmail: (email: string) =>
        api.get<ApiResponse<null>>(`/send-verification-mail-to-user/${email}`),


    verifyAddress: (payload: VerifyAddressPayload) =>
        api.post<ApiResponse<VerifyAddressResponse>>('/verify-address', payload),

    // Weight Discrepancy
    createWeightDiscrepancy: (payload: CreateWeightDiscrepancyPayload) =>
        api.post<ApiResponse<null>>('/weight-discrepancy', payload),

    resolveWeightDiscrepancy: (id: string, payload: ResolveWeightDiscrepancyPayload) =>
        api.post<ApiResponse<null>>(`/weight-discrepancy/resolve/${id}`, payload),

    //TODO: Fix unknown type
    // Shipping Services
    getShippingServices: (orderId: ID, payload: ShippingServicesPayload) => api.post<ShippingServicesResponse, ShippingServicesPayload>(`/shipment/order/${orderId}`, payload),

    createShipment: (payload: unknown) => // Define payload type as necessary
        api.post<ApiResponse<unknown>>('/shipment', payload),

    getShipmentLabels: (payload: CreateShipmentPayload) =>
        api.post<ApiResponse<unknown>>('/order/labels', payload),

    getWeightDescrepancy: (filters: AdminWeightDescripancyQueryFilters) =>
        api.get<WeightDiscrepancyResponse>('/weight-discrepancy/list', filters),

    getWeightDescrepancyStats: () =>
        api.get<DescrepancyStatistics>('/weight-discrepancy/statistics'),

    deactivateUser: (payload: DeactivateUser) => // Define payload type as necessary
        api.post<ApiResponse<DeactivateUserResponse>>("/user/deactivate", payload),

    approveUser: (userId: string, payload: ApproveUserPayload) =>
        api.post<ApiResponse<ApproveUser>>(`/user/approve-user-request/${userId}`, payload),

    createUser: (payload: CreateUser) =>
        api.post<ApiResponse<CreateUserResponse>>(`/user/create`, payload),

    updateUserDetails: (userId: string, payload: UpdateUserPayload) =>
        api.post<ApiResponse<CreateUserResponse>>(`/user/update/${userId}`, payload),

    // get: (filters: AdminWeightDescripancyQueryFilters) =>
    //     api.get<WeightDiscrepancyResponse>('/weight-discrepancy/list', filters),
    getShippingInvoicedCharge: (filters: ShippingFilterType) =>
        api.get<ShippingResponse>('/order/all/estimated', filters),
    getShippingUnvoicedCharge: (filters: ShippingFilterType) =>
        api.get<ShippingResponse>('/order/all/unestimated', filters),

    getBillingSummary: (filters: ShippingFilterType) =>
        api.get<BillingResponse>('/billing/list', filters),

    ManifestOrder: (payload: GenerateOrderLabelPayload) =>
        api.post<ApiResponse<unknown>, GenerateOrderLabelPayload>('/order/manifest', payload),

    adjustBillPayment: (payload: AdjustBillPaymentPayload) =>
        api.post<ApiResponse<unknown>, AdjustBillPaymentPayload>('/user/billing/payment', payload),

    ManualOrder: (payload: CreateShipmentPayload) =>
        api.post<ApiResponse<unknown>, CreateShipmentPayload>('/order/manual', payload),

    UpdateTrackingId: (orderId: string, payload: UpdateTrackingIdPayload) =>
        api.post<ApiResponse<TrackingResponse>, UpdateTrackingIdPayload>(`/order/${orderId}`, payload),

    getRates: () =>
        api.get<ApiResponse<RateResponse[]>>('/list-rate'),

    getCategory: () =>
        api.get<ApiResponse<CategoryResponse>>('/category'),

    createCategory: (payload: CreateCategory) =>
        api.post<ApiResponse<CategoryResponse>, CreateCategory>(`/category`, payload),

    updateCategory: (categoryId: string, payload: UpdateCategory) =>
        api.put<ApiResponse<CategoryResponse>>(`/category/${categoryId}`, payload),

    deleteCategory: (payload: deleteCategoryPayload) =>
        api.delete<ApiResponse<DeleteCategoryResponse>, deleteCategoryPayload>(`/delete-category`, payload),

    deleteRate: (payload: deleteRatePayload) =>
        api.delete<ApiResponse<RateResponse>, deleteRatePayload>(`/delete-rate`, payload),

    createRate: (formData: FormData) =>
        api.post<ApiResponse<RateResponse>>(`/create-rate`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        }),

    updateRate: (formData: FormData) =>
        api.put<ApiResponse<RateResponse>>(`/update-rate`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        }),

    OutboundOrder: (payload: CreateShipmentPayload) =>
        api.post<ApiResponse<outBoundOrderResponse>, CreateShipmentPayload>('/order/outbound', payload),

    OutboundToManifestOrder: (payload: CreateShipmentPayload) =>
        api.post<ApiResponse<outBoundOrderResponse>, CreateShipmentPayload>('/order/outbound-to-manifest', payload),

    MergeLabels: (payload: MergeLabelsPayload) =>
        api.post<ApiResponse<MergeLabelsResponse>, MergeLabelsPayload>('/merge-labels', payload),

    UpdateStatus: (payload: UpdateStatusPayload) =>
        api.post<ApiResponse<MergeLabelsResponse>, UpdateStatusPayload>('/order/update-shipment-status', payload),

    UpdateStoreOrder: (payload: UpdateStoreOrderPayload) =>
        api.post<ApiResponse<unknown>, UpdateStoreOrderPayload>('/order/update-partially', payload),

    MapManualOrders: (payload: ImportOrderPayload[]) =>
        api.post<ApiResponse<BulkImportOrdersResponse>, ImportOrderPayload[]>('/order/mapping', payload),


    importOrders: (payload: ImportOrderPayload[]) =>
        api.post<ApiResponse<BulkImportOrdersResponse>, ImportOrderPayload[]>('/order/import', payload),

    


}; 