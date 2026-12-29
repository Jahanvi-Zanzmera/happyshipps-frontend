import { createApi } from "@/api/common/api-factory";
import { ID } from "../../common/shared-types";
import { PaginatedResponse } from "../../common/types";
import { Rate, RateQueryFilters } from "./types";

const RATE_BASE_URL = "/rate";

const api = createApi(RATE_BASE_URL);

export const rateApi = {
    listRates: (orderId: ID, filters?: RateQueryFilters) =>
        api.get<PaginatedResponse<Rate>>(`/list/${orderId}`, {
            params: filters,
        }),
};
