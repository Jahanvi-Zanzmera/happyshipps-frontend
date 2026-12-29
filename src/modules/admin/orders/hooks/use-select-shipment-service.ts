import { ID } from '@/api/common/shared-types';
import { ShipmentDetails } from '@/api/orders/shipment/types';
import { useCreateMutation } from '@/hooks/query/use-mutation';

// TODO: change types to actual carrier and service types
export interface SelectShippingServicePayload {
  orderId?: ID;
  rateId: string;
}

export const useSelectShippingService = (
  orderId: ID,
  onSuccess?: (data: ShipmentDetails) => void,
  onError?: (error: unknown) => void
) => {
  const mutation = useCreateMutation<ShipmentDetails, SelectShippingServicePayload>({
    path: `/admin/order`,
    resourceType: 'shipment',
    onSuccess: (response) => {
      onSuccess?.(response.data);
    },
    onError,
    meta: {
      ERROR_SOURCE: 'Select Shipping Service',
      SUCCESS_MESSAGE: 'Shipping service selected successfully',
    },
    invalidateQueries: ["admin", "orders"],
  });

  const selectShippingService = async (payload: SelectShippingServicePayload) => {
    try {
      return await mutation.mutate(payload);
    } catch (error) {
      onError?.(error);
      throw error;
    }
  };

  return {
    selectShippingService,
    isLoading: mutation.isLoading,
    isError: mutation.isError,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
    data: mutation.data?.data,
  };
};