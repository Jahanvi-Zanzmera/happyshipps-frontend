// eslint-disable-next-line @typescript-eslint/no-explicit-any

import { AdminOrderQueryFilters } from "@/api/admin/types";
import { createSortedQueryKey } from "@/helper/get-sorted-query-key";
import { useQuery, UseQueryResult } from "@tanstack/react-query";
import { useEffect } from "react";

export const useShippingCharges = (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  type: string, params: AdminOrderQueryFilters, apiFunc: (params: AdminOrderQueryFilters) => Promise<any>
): {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  orders: any[];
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
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  refetch: () => Promise<UseQueryResult<any, Error>>;
} => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, isLoading, isError, error, refetch, isPending, isFetching } = useQuery<any>({
    queryKey: createSortedQueryKey(["admin", "orders"], params as Record<string, unknown>),
    queryFn: () => apiFunc(params),
  });

  useEffect(() => {
    refetch()
  }, [type, refetch])

  return {
    orders: data?.orders ?? data?.bills ?? [],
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
