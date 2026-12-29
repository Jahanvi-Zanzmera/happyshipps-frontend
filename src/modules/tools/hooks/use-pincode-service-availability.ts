import { toolsApi } from "@/api/tools";
import { PincodeServiceabilityPayload, PincodeServiceabilityResponse } from "@/api/tools/types";
import { useToast } from "@/hooks/ui/use-toast";
import { useMutation } from "@tanstack/react-query";

export const usePincodeServiceability = (onSuccess?: (data: PincodeServiceabilityResponse) => void) => {
    const { toast } = useToast();

    const pincodeServiceabilityMutation = useMutation<PincodeServiceabilityResponse, Error, PincodeServiceabilityPayload>({
        mutationFn: (payload) => toolsApi.pincodeServiceability(payload),
        onSuccess: (data) => {
            onSuccess?.(data);
            toast({
                title: "Success",
                description: "Service is available.",
                variant: "success",
            });
        },
        onError: (error) => {
            toast({
                title: "Error",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const checkServiceability = (payload: PincodeServiceabilityPayload) => {
        return pincodeServiceabilityMutation.mutate(payload);
    };

    return {
        checkServiceability,
        isLoading: pincodeServiceabilityMutation.isPending,
        error: pincodeServiceabilityMutation.error,
        isError: pincodeServiceabilityMutation.isError,
        isSuccess: pincodeServiceabilityMutation.isSuccess,
    };
};