// src/modules/customers/orders/hooks/use-set-primary-address.ts
import { useCreateMutation } from "@/hooks/query/use-mutation";
import { useToast } from "@/hooks/ui/use-toast";

interface SetPrimaryAddressResponse {
    id: string;
    success: boolean;
    message: string;
    data: [];
}

interface SetPrimaryAddressRequest {
    isPrimary: boolean;
    addressId: string;
}

export const useSetPrimaryAddress = (
    onSuccess?: (message: string) => void,
    onError?: (error: unknown) => void
) => {
    const { toast } = useToast();

    const setPrimaryMutation = useCreateMutation<
        SetPrimaryAddressResponse,
        SetPrimaryAddressRequest
    >({
        path: "/user/address/set-primary-address",
        resourceType: "addresses",
        invalidateQueries: ["addresses"],
        onSuccess: (data) => {
            onSuccess?.(data.data.message);
            toast({
                title: "Success",
                description: "Primary address set successfully",
                variant: "primary",
            });
        },
        onError: (error) => {
            onError?.(error);
            toast({
                title: "Error",
                description: error.message || "Failed to set primary address",
                variant: "destructive",
            });
        },
        meta: {
            ERROR_SOURCE: "Set Primary Address",
            SUCCESS_MESSAGE: "Primary address set successfully",
        },
    });

    const setPrimaryAddress = async (addressId: string) => {
        try {
            return await setPrimaryMutation.mutate({
                isPrimary: true,
                addressId,
            });
        } catch (error) {
            onError?.(error);
            throw error;
        }
    };

    return {
        setPrimaryAddress,
        isLoading: setPrimaryMutation.isLoading,
        isError: setPrimaryMutation.isError,
        error: setPrimaryMutation.error,
        isSuccess: setPrimaryMutation.isSuccess,
    };
};