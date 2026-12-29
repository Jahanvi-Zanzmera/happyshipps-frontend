import { ShippingDetailsType } from "@/constants/types";
import { useGetQuery } from "@/hooks/query/use-query";

export const useGetAddress = (addressId?: string) => {
  const { data: existingAddress } = useGetQuery<ShippingDetailsType>({
    path: `/user/address`,
    resourceType: "addresses",
    id: addressId ?? "",
    enabled: !!addressId,
  });

  return {
    existingAddress,
  };
};
