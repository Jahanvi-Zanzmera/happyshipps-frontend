import { BaseQueryResponse } from "@/hooks/query/types";
import axios from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";

interface OrdersStatsResponse {
  totalOrders: number;
  pendingOrders: number;
  approvedOrders: number;
}

export const useOrdersStats = (userId: string) => {
  const { data, isLoading, isError, error, refetch, isPending } = useQuery<
    BaseQueryResponse<OrdersStatsResponse>,
    Error
  >({
    queryKey: ["orderStatistics", userId],
    queryFn: async () => {
      const { data } = await axios.get("/admin/order/statistics");
      return data;
    },
    refetchInterval: 30000, // Refetch every 30 seconds
    refetchIntervalInBackground: true,
    staleTime: Infinity, // Consider the data always fresh
  });

  return { data: data?.data, isLoading, isError, error, refetch, isPending };
};
