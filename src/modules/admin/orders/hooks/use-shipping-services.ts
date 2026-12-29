import { adminApi } from "@/api/admin";
import { ShippingServicesResponse } from "@/api/admin/types";
import { ID } from "@/api/common/shared-types";
import { ShippingServicesPayload } from "@/api/orders/shipment/types";
import { useQuery } from "@tanstack/react-query";

export const useShippingServices = (
    orderId: ID,
    payload: ShippingServicesPayload
) => {
    const { data, isLoading, isError, error, refetch, isPending } = useQuery<
        ShippingServicesResponse,
        Error
    >({
        queryKey: ["shippingServices", orderId],
        queryFn: () => adminApi.getShippingServices(orderId, payload),
        enabled: !!orderId && !!payload,
    });

    return { data: data?.rates, isLoading, isError, error, refetch, isPending };
};
