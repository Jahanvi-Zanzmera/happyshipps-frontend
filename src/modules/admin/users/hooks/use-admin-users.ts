import { adminApi } from "@/api/admin";
import { AdminUserQueryFilters, GetAllUsersPayload } from "@/api/admin/types";
import { createSortedQueryKey } from "@/helper/get-sorted-query-key";
import { useQuery } from "@tanstack/react-query";

export const useAdminUsers = (
  params: AdminUserQueryFilters
) => {
  const { data, isLoading, isError, error, refetch, isPending, isFetching } = useQuery<GetAllUsersPayload>({
    queryKey: createSortedQueryKey(["admin", "users"], params as Record<string, unknown>),
    queryFn: () => adminApi.getAllUsers(params),
  });

  return {
    //TODO: It should be data?.data
    users: data ? data.users : [],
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
