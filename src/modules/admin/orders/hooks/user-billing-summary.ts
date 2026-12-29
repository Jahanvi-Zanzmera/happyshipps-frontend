import { AdminOrderQueryFilters, Order, PaginatedOrderResponse } from "@/api/admin/types";
import { createSortedQueryKey } from "@/helper/get-sorted-query-key";
import { useQuery, UseQueryResult } from "@tanstack/react-query";
import { useEffect } from "react";

export const useShippingCharges = (
  params: AdminOrderQueryFilters, apiFunc: (params: AdminOrderQueryFilters) => Promise<PaginatedOrderResponse>
): {
  orders: Order[];
  pagination?:
  {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => Promise<UseQueryResult<PaginatedOrderResponse, Error>>;
} => {
  const { data, isLoading, isError, error, refetch, isPending, isFetching } = useQuery<PaginatedOrderResponse>({
    queryKey: createSortedQueryKey(["admin", "orders"], params as Record<string, unknown>),
    queryFn: () => apiFunc(params),
  });

  useEffect(() => {
    refetch()
  }, [apiFunc, refetch])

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
