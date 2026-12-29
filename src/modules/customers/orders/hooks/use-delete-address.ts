import { useDeleteMutation } from "@/hooks/query/use-mutation";

export interface DeleteAddressResponse {
  id: string;
  // TODO: Add any other fields that might be returned by the API on successful deletion
}

export const useDeleteAddress = (
  onSuccess?: (data: DeleteAddressResponse) => void,
  onError?: (error: unknown) => void
) => {
  const deleteMutation = useDeleteMutation<
    DeleteAddressResponse,
    { id: string }
  >({
    path: "/user/address",
    resourceType: "addresses",
    onSuccess: (data) => {
      onSuccess?.(data.data);
    },
    onError,
  });

  const deleteAddress = async (addressId: string) => {
    try {
      return await deleteMutation.mutate({ id: addressId });
    } catch (error) {
      onError?.(error);
      throw error;
    }
  };

  return {
    deleteAddress,
    isLoading: deleteMutation.isLoading,
    isError: deleteMutation.isError,
    error: deleteMutation.error,
    isSuccess: deleteMutation.isSuccess,
    data: deleteMutation.data,
  };
};
