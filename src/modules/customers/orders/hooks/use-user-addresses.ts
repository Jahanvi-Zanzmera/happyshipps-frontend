import { BaseQueryFilters } from "@/hooks/query/types";
import { useGetListQuery } from "@/hooks/query/use-query";

export interface Address {
  id: string;
  userId: string;
  isDeleted: boolean;
  addressType: string;
  serviceName: string;
  serviceId: string;
  serviceData: {
    id: string;
    object: string;
    created_at: string;
    updated_at: string;
    name: string;
    company: string | null;
    street1: string;
    street2: string;
    city: string;
    state: string | null;
    zip: string | null;
    country: string;
    phone: string;
    email: string;
    mode: string;
    residential: boolean | null;
  };
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export function useUserAddresses(filters?: BaseQueryFilters) {
  const { data, isLoading, isError, error, refetch } = useGetListQuery<
    Address[],
    BaseQueryFilters
  >({
    path: "/user/address",
    resourceType: "addresses",
    filters,
  });

  return {
    addresses: data ?? [],
    isLoading,
    isError,
    error,
    refetch,
  };
}
