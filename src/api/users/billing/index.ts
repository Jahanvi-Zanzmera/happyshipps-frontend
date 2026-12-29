import { createApi } from "@/api/common/api-factory";
import { ShippingFilterType, ShippingResponse } from "../types";
const USER_BASE_URL = ""
const api = createApi(USER_BASE_URL);

export const billingApi = {

getShippingInvoicedCharge: (filters: ShippingFilterType) =>
    api.get<ShippingResponse>('/order/estimated', filters),

getShippingUnvoicedCharge: (filters: ShippingFilterType) =>
    api.get<ShippingResponse>('/order/unestimated', filters),

};
