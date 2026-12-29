import { adminApi } from "@/api/admin";
import { DescrepancyStatistics } from "@/api/admin/types";
import { useQuery } from "@tanstack/react-query";

export const useAdminOrderDiscrepancyStats = () => {
  const { data, isLoading, isError, error, refetch, isPending } = useQuery<
    DescrepancyStatistics,
    Error
  >({
    queryKey: ["DescripancyStatistics"],
    queryFn: () => adminApi.getWeightDescrepancyStats(),
    refetchInterval: 30000, // Refetch every 30 seconds
    refetchIntervalInBackground: true,
    staleTime: Infinity, // Consider the data always fresh
  });

  return { data: data, isLoading, isError, error, refetch, isPending };
};
