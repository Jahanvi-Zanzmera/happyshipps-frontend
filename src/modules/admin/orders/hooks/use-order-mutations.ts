// orderMutations.ts
import { useMutation } from "@tanstack/react-query";
import { adminApi } from "@/api/admin";
import { ApiResponse } from "@/api/common/types";
import { CreateShipmentPayload, UpdateStatusPayload, UpdateStoreOrderPayload } from "@/api/admin/types";
import NProgress from "nprogress";
import { useToast } from "@/hooks/ui/use-toast";

// Mutation for marking orders as manual
export const useMarkManualOrderMutation = (onSuccess?: () => void, onError?: (error: Error) => void) => {
    const { toast } = useToast();

    return useMutation<ApiResponse<unknown>, Error, CreateShipmentPayload>({
        mutationFn: (payload: CreateShipmentPayload) => adminApi.ManualOrder(payload),
        onMutate: () => NProgress.start(),
        onSettled: () => NProgress.done(),
        onError: (error) => {
            const errorMessage = error.message || "An error occurred. Please try again.";
            toast({
                title: "Oops!",
                description: errorMessage,
                variant: "destructive",
            });
            onError && onError(error);
        },
        onSuccess: () => {
            toast({
                title: "Success",
                description: "Order Status Updated Successfully!",
                variant: "primary",
            });
            onSuccess && onSuccess();
        },
    });
};

// Mutation for marking orders as manual
export const useUpdateStatusMutation = (onSuccess?: () => void, onError?: (error: Error) => void) => {
    const { toast } = useToast();

    return useMutation<ApiResponse<unknown>, Error, UpdateStatusPayload>({
        mutationFn: (payload: UpdateStatusPayload) => adminApi.UpdateStatus(payload),
        onMutate: () => NProgress.start(),
        onSettled: () => NProgress.done(),
        onError: (error) => {
            const errorMessage = error.message || "An error occurred. Please try again.";
            toast({
                title: "Oops!",
                description: errorMessage,
                variant: "destructive",
            });
            onError && onError(error);
        },
        onSuccess: () => {
            toast({
                title: "Success",
                description: "Order Status Updated Successfully!",
                variant: "primary",
            });
            onSuccess && onSuccess();
        },
    });
};



export const useUpdateOrderMutation = (onSuccess?: () => void, onError?: (error: Error) => void) => {
    const { toast } = useToast();

    return useMutation<ApiResponse<unknown>, Error, UpdateStoreOrderPayload>({
        mutationFn: (payload: UpdateStoreOrderPayload) => adminApi.UpdateStoreOrder(payload),
        onMutate: () => NProgress.start(),
        onSettled: () => NProgress.done(),
        onError: (error) => {
            const errorMessage = error.message || "An error occurred. Please try again.";
            toast({
                title: "Oops!",
                description: errorMessage,
                variant: "destructive",
            });
            onError && onError(error);
        },
        onSuccess: () => {
            toast({
                title: "Success",
                description: "Order Status Updated Successfully!",
                variant: "primary",
            });
            onSuccess && onSuccess();
        },
    });
};
