import { useUpdateMutation } from "@/hooks/query/use-mutation";
import { useToast } from "@/hooks/ui/use-toast";

export interface ChangePasswordPayload {
    oldPassword: string;
    newPassword: string;
}

export interface ChangePasswordResponse {
    id: string;
    success: boolean;
    message: string;
    data: ChangePasswordPayload;
}


export const useChangePassword = (
    onSuccess?: (data: ChangePasswordResponse) => void
) => {
    const { toast } = useToast();

    const changePasswordMutation = useUpdateMutation<
        ChangePasswordResponse,
        ChangePasswordPayload & { id: string }
    >({
        path: "/change-password",
        resourceType: "changePassword",
        onSuccess: (data) => {
            onSuccess?.(data.data);
        },
        onError: (error) => {
            toast({
                title: "Error",
                description: error?.message,
                variant: "destructive",
            });
        },
        meta: {
            ERROR_SOURCE: "Change Password",
            SUCCESS_MESSAGE: "Password Changed successfully",
        },
    });

    const changePassword = (changePasswordData: ChangePasswordPayload) => {
        return changePasswordMutation.mutate({
            //TODO: Fix this id type
            id: "",
            ...changePasswordData,
        });
    };

    return {
        changePassword,
        isLoading: changePasswordMutation.isLoading,
        error: changePasswordMutation.error,
        isError: changePasswordMutation.isError,
        isSuccess: changePasswordMutation.isSuccess,
    };
};
