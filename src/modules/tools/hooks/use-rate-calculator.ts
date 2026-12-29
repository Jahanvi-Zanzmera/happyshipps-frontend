import { toolsApi } from "@/api/tools";
import { RateCalculatorPayload, RateCalculatorResponse } from "@/api/tools/types";
import { useToast } from "@/hooks/ui/use-toast";
import { useMutation } from "@tanstack/react-query";

export const useRateCalculator = (onSuccess?: (data: RateCalculatorResponse[]) => void) => {
    const { toast } = useToast();

    const rateCalculatorMutation = useMutation<RateCalculatorResponse[], Error, RateCalculatorPayload>({
        mutationFn: (payload) => toolsApi.rateCalculator(payload),
        onSuccess: (data) => {
            onSuccess?.(data);
            toast({
                title: "Success",
                description: "Rate calculated successfully",
                variant: "default",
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

    const calculateRate = (payload: RateCalculatorPayload) => {
        return rateCalculatorMutation.mutate(payload);
    };

    return {
        calculateRate,
        isLoading: rateCalculatorMutation.isPending,
        error: rateCalculatorMutation.error,
        isError: rateCalculatorMutation.isError,
        isSuccess: rateCalculatorMutation.isSuccess,
        data: rateCalculatorMutation.data
    };
};