/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useRouter, useSearchParams } from "next/navigation";
import { useToast } from "@/hooks/ui/use-toast";
import NProgress from "nprogress";
import { useState } from "react";
import AuthForm from "@/components/composed/form/authForm";
import Header from "@/components/navigation/Header";
import Footer from "@/components/navigation/Footer";
import LockPasswordFill from "@/assets/lock-password-fill";
import PasswordIcon from "@/assets/password-icon";
import EyeIcon from "@/assets/eye-icon";
import { userApi } from "@/api/users";

interface ResetPasswordForm {
    password: string;
    confirmPassword: string;
}

export const useResetPassword = (token: string | null) => {
    const router = useRouter();
    const { toast } = useToast();
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
        watch,
    } = useForm<ResetPasswordForm>();

    const mutation = useMutation({
        mutationFn: userApi.resetPassword,
        onMutate: () => NProgress.start(),
        onSettled: () => NProgress.done(),
        onError: (error: any) => {
            const errorMessage = error.response?.data?.message || "Failed to reset password. Please try again.";
            toast({
                title: "Error",
                description: errorMessage,
                variant: "destructive",
            });
        },
        onSuccess: () => {
            toast({
                title: "Success",
                description: "Password reset successful",
                variant: "primary",
            });
            router.push("/");
        },
    });

    const onSubmit = async (data: ResetPasswordForm) => {
        if (!token) {
            toast({
                title: "Error",
                description: "Invalid reset token",
                variant: "destructive",
            });
            return;
        }
        await mutation.mutateAsync({ token, password: data.password });
    };

    return {
        register,
        handleSubmit,
        errors,
        onSubmit,
        isPending: mutation.isPending,
        passwordVisible,
        confirmPasswordVisible,
        togglePasswordVisibility: () => setPasswordVisible(prev => !prev),
        toggleConfirmPasswordVisibility: () => setConfirmPasswordVisible(prev => !prev),
        watch,
    };
};

const OnBoardingResetPassword: React.FC = () => {
    const searchParams = useSearchParams();
    const tokenWithQuery = searchParams.get("token");
    const token = tokenWithQuery?.split("?")[0] ?? null;

    const {
        register,
        handleSubmit,
        errors,
        onSubmit,
        passwordVisible,
        confirmPasswordVisible,
        togglePasswordVisibility,
        toggleConfirmPasswordVisibility,
        watch,
    } = useResetPassword(token);

    const inputs = [
        {
            id: "password",
            label: "New Password",
            name: "password",
            type: passwordVisible ? "text" : "password",
            placeholder: "Enter new password",
            icon: <PasswordIcon />,
            eyeIcon: <EyeIcon />,
            onEyeIconClick: togglePasswordVisibility,
            register: register("password", {
                required: "Password is required",
                minLength: {
                    value: 8,
                    message: "Password must be at least 8 characters",
                },
            }),
            error: errors.password,
        },
        {
            id: "confirmPassword",
            label: "Confirm Password",
            name: "confirmPassword",
            type: confirmPasswordVisible ? "text" : "password",
            placeholder: "Confirm new password",
            icon: <PasswordIcon />,
            eyeIcon: <EyeIcon />,
            onEyeIconClick: toggleConfirmPasswordVisibility,
            register: register("confirmPassword", {
                required: "Confirm password is required",
                validate: (val: string) => {
                    if (watch("password") !== val) {
                        return "Passwords do not match";
                    }
                },
            }),
            error: errors.confirmPassword,
        },
    ];

    return (
        <div className="flex flex-col min-h-screen bg-light-grey">
            <Header href="/login" linkText="Back to" registerText="Login" />
            <main className="auth-form-container flex-grow flex items-center justify-center">
                <AuthForm
                    title="Reset Password"
                    subtitle="Enter your new password"
                    buttonTitle="Reset Password"
                    inputs={inputs}
                    onSubmit={handleSubmit(onSubmit)}
                    icon={<LockPasswordFill />}
                    showForgotPassword={false}
                    showRememberMe={false}
                    showTermsAndConditions={false}
                    showPasswordStrengthIndicator={false}
                />
            </main>
            <Footer />
        </div>
    );
};

export default OnBoardingResetPassword; 