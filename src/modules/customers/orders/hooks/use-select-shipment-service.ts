import { ID } from '@/api/common/shared-types';
import { ShipmentDetails } from '@/api/orders/shipment/types';
import { useCreateMutation } from '@/hooks/query/use-mutation';

export interface SelectShippingServicePayload {
  rateId: string;
  service: "EASYPOST" | "SHIPPO" | "ARAMEX" | "DHL" | "FEDEX" | "Aramex Express";
  isSignature?:boolean
}

export const useSelectShippingService = (
  orderId: ID,
  onSuccess?: (data: ShipmentDetails) => void,
  onError?: (error: unknown) => void
) => {
  const mutation = useCreateMutation<ShipmentDetails, SelectShippingServicePayload>({
    path: `/shipment/order/${orderId}`,
    resourceType: 'shipment',
    onSuccess: (response) => {
      onSuccess?.(response.data);
    },
    onError,
    invalidateQueries: ['orders'],
    meta: {
      ERROR_SOURCE: 'Select Shipping Service',
      SUCCESS_MESSAGE: 'Shipping service selected successfully',
    }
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