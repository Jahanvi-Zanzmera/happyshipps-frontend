import { ID } from "@/api/common/shared-types";
import {
    ShippingServicesPayload,
    ShippingServicesResponse,
} from "@/api/orders/shipment/types";
import { userApi } from "@/api/users";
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
        queryFn: () => userApi.getShippingServices(orderId, payload),
        enabled: !!orderId && !!payload,
    });

    return { data: data?.rates, isLoading, isError, error, refetch, isPending };
};
