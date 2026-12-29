import { adminApi } from "@/api/admin";
import { AdminOrderQueryFilters, Discrepancy,ResolveWeightDiscrepancyPayload, WeightDiscrepancyResponse } from "@/api/admin/types";
import { ApiResponse } from "@/api/common/types";
import { createSortedQueryKey } from "@/helper/get-sorted-query-key";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

export const useAdminWeightDescrepancyOrders = (
  params: AdminOrderQueryFilters
): {
  data?: Discrepancy[];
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
  refetch: () => Promise<UseQueryResult<WeightDiscrepancyResponse, Error>>;
} => {
  const { data, isLoading, isError, error, refetch, isPending, isFetching } = useQuery<WeightDiscrepancyResponse>({
    queryKey: createSortedQueryKey(["admin"], params as Record<string, unknown>),
    queryFn: () => adminApi.getWeightDescrepancy(params),
  });

  return {
    data: data?.discrepancies,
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



export const useAdminResolveDiscrepancy = (id:string,payload:ResolveWeightDiscrepancyPayload) => {
  const { data, isLoading, isError, error, refetch, isPending } = useQuery<
    ApiResponse<null>,
    Error
  >({
    queryKey: ["resolveWeightDiscrepancy"],
    queryFn: () => adminApi.resolveWeightDiscrepancy(id,payload),
    refetchInterval: 30000, // Refetch every 30 seconds
    refetchIntervalInBackground: true,
    staleTime: Infinity, // Consider the data always fresh
  });

  return { data: data, isLoading, isError, error, refetch, isPending };
};
