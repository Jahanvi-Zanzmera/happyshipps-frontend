import { Order, PaginatedUserListOrderResponse } from "@/api/orders/types";
import { userApi } from "@/api/users";
import { createSortedQueryKey } from "@/helper/get-sorted-query-key";
import { useQuery, UseQueryResult } from "@tanstack/react-query";
import { omit } from "lodash";
export interface ListUserOrdersResponse {
    orders: Order[];
    pageInfo: {
        total: number;
        currentPage: number;
        size: number;
    };
}

export interface UseListUserOrdersParams {
    userId?: string;
    page?: number;
    limit?: number;
    sort?: "asc" | "desc";
    startDate?: string;
    endDate?: string;
    service?: string;
    orderId?: string;
    orderType?: string;
    pickupType?: string;
    searchText?:string
}

export const useUserOrders = (
    params: UseListUserOrdersParams
): {
    orders: Order[];
    pagination:
        | {
              currentPage: number;
              totalPages: number;
              totalItems: number;
              itemsPerPage: number;
          }
        | undefined;
    isLoading: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => Promise<
        UseQueryResult<PaginatedUserListOrderResponse, Error>
    >;
} => {
    const { data, isLoading, isError, error, refetch, isPending, isFetching } =
        useQuery<PaginatedUserListOrderResponse, Error>({
            queryKey: createSortedQueryKey(
                ["orders", params.userId || ""],
                omit(params, ["userId"]) as Record<string, unknown>
            ),
            queryFn: () => {
                const { userId, ...restParams } = params; // Destructure to remove userId
                if (userId) {
                  return userApi.listUserOrders(restParams,userId);  // Pass userId if available
                }
                return userApi.listUserOrders(restParams);  // Call API without userId if not available
              },
              enabled: true,  // Always enabled (no conditional query execution)
        });

    return {
        orders: data?.orders ?? [],
        pagination: data?.pageInfo
            ? {
                  currentPage: data.pageInfo.currentPage,
                  totalPages: Math.ceil(
                      data.pageInfo.total / data.pageInfo.size
                  ),
                  totalItems: data.pageInfo.total,
                  itemsPerPage: data.pageInfo.size,
              }
            : undefined,
        isLoading: isLoading || isPending || isFetching,
        isError,
        error: error || null,
        refetch,
    };
};
