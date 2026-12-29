import { useDeleteMutation } from '@/hooks/query/use-mutation';

export interface DeleteOrderResponse {
  id: string;
  // TODO: Add any other fields that might be returned by the API on successful deletion
}

export const useDeleteOrder = (
  onSuccess?: (data: DeleteOrderResponse) => void,
  onError?: (error: unknown) => void
) => {
  const deleteMutation = useDeleteMutation<DeleteOrderResponse, { id: string }>({
    path: '/order',
    resourceType: 'orders',
    onSuccess: (data) => {
      onSuccess?.(data.data);
    },
    onError,
  });

  const deleteOrder = async (orderId: string) => {
    try {
      return await deleteMutation.mutate({id: orderId});
    } catch (error) {
      onError?.(error);
      throw error;
    }
  };

  return {
    deleteOrder,
    isLoading: deleteMutation.isLoading,
    isError: deleteMutation.isError,
    error: deleteMutation.error,
    isSuccess: deleteMutation.isSuccess,
    data: deleteMutation.data,
  };
};
