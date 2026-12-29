"use client";

import axios from "@/lib/axios";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import NProgress from "nprogress";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";

import { BaseQueryResponse } from "@/hooks/query/types";
import { useToast } from "@/hooks/ui/use-toast";
import { SignInData } from "@/types/userAuthentication";

import AuthForm from "@/components/composed/form/authForm";
import Footer from "@/components/navigation/Footer";
import Header from "@/components/navigation/Header";

import DarkUserIcon from "@/assets/dark-user-icon";
import EmailIcon from "@/assets/email-icon";
import EyeIcon from "@/assets/eye-icon";
import PasswordIcon from "@/assets/password-icon";

import "nprogress/nprogress.css";
import "../../../styles/custom-colors.css";
import "../../../styles/nprogress-custom.css";
import { User, useUserStore } from "../store/user";

interface SignInResponse {
    accessToken: string;
    refreshToken: string;
    user: User;
}

const signInUser = async (
    data: SignInData
): Promise<BaseQueryResponse<SignInResponse>> => {
    const response = await axios.post("/auth/sign-in", data);
    return response.data;
};

export const useSignIn = () => {
    const router = useRouter();
    const { toast } = useToast();
    const [rememberMe, setRememberMe] = useState(false);
    const [passwordVisible, setPasswordVisible] = useState(false);

    const { setCurrentUser } = useUserStore();

    // Check for messages on page load
    useEffect(() => {
        if (typeof window !== 'undefined') {
            // Prevent repeated notifications with a flag
            const hasShownMessage = sessionStorage.getItem('message_shown');
            if (hasShownMessage) return;

            // Check for deactivation message
            const deactivationMsg = sessionStorage.getItem('deactivation_message');
            if (deactivationMsg) {
                toast({
                    title: "Account Deactivated",
                    description: deactivationMsg,
                    variant: "destructive",
                    duration: 5000,
                });
                // Clear the message after displaying
                sessionStorage.removeItem('deactivation_message');
                // Set flag to prevent showing again
                sessionStorage.setItem('message_shown', 'true');
                return;
            }

            // Check for approval error message
            const approvalErrorMsg = sessionStorage.getItem('approval_error_message');
            if (approvalErrorMsg) {
                toast({
                    title: "Account Not Approved",
                    description: approvalErrorMsg,
                    variant: "destructive",
                    duration: 5000,
                });
                // Clear the message after displaying
                sessionStorage.removeItem('approval_error_message');
                // Set flag to prevent showing again
                sessionStorage.setItem('message_shown', 'true');
                return;
            }

            // Check for reactivation redirect
            const params = new URLSearchParams(window.location.search);
            const isReactivated = params.get('reactivated');

            if (isReactivated === 'true') {
                // Show a message for reactivated accounts
                toast({
                    title: "Account Reactivated",
                    description: "Your account has been reactivated. Please log in again.",
                    variant: "primary",
                    duration: 5000,
                });

                // Clean up the URL
                const cleanUrl = window.location.pathname;
                window.history.replaceState({}, document.title, cleanUrl);
                // Set flag to prevent showing again
                sessionStorage.setItem('message_shown', 'true');
            }
        }

        // Clear message flag when component unmounts
        return () => {
            if (typeof window !== 'undefined') {
                sessionStorage.removeItem('message_shown');
            }
        };
    }, [toast]);

    // Clear any redirection flags on component mount
    useEffect(() => {
        if (typeof window !== 'undefined') {
            // Check if we've been stuck in a redirection loop
            const redirectCount = parseInt(sessionStorage.getItem('redirect_count') || '0');
            if (redirectCount > 2) {
                // If we've redirected too many times, clear everything
                console.log('Detected redirection loop, clearing flags');
                sessionStorage.clear();
                localStorage.removeItem('jwt_token');
                localStorage.removeItem('refresh_token');
                window.history.replaceState({}, document.title, '/');
            } else {
                // Increment redirect count
                sessionStorage.setItem('redirect_count', (redirectCount + 1).toString());

                // Reset after 5 seconds if all is well
                setTimeout(() => {
                    sessionStorage.setItem('redirect_count', '0');
                }, 5000);
            }
        }
    }, []);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<SignInData>();

    const mutation = useMutation<
        BaseQueryResponse<SignInResponse>,
        Error,
        SignInData
    >({
        mutationFn: signInUser,
        onMutate: () => NProgress.start(),
        onSettled: () => NProgress.done(),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (error: any) => {
            console.log('error :>> ', error);

            // Check for account not approved message
            if (error.response?.data?.message?.includes('not yet approved')) {
                // Show the error message directly
                toast({
                    title: "Account Not Approved",
                    description: error.response?.data?.message || "Your account is not yet approved. Please contact the admin for approval.",
                    variant: "destructive",
                    duration: 5000,
                });

                // Clear any stale tokens
                localStorage.removeItem("jwt_token");
                localStorage.removeItem("refresh_token");
                localStorage.removeItem("currentUser");

                // Clean up URL if it has reactivated=true
                if (typeof window !== 'undefined' && window.location.search.includes('reactivated=true')) {
                    const cleanUrl = window.location.pathname;
                    window.history.replaceState({}, document.title, cleanUrl);
                }

                return;
            }

            // Checking for deactivation messages
            if (error.response?.data?.message?.includes('deactivated')) {
                toast({
                    title: "Account Deactivated",
                    description: error.response.data.message,
                    variant: "destructive",
                    duration: 5000,
                });

                // Clear any stale tokens
                localStorage.removeItem("jwt_token");
                localStorage.removeItem("refresh_token");
                localStorage.removeItem("currentUser");
                return;
            }

            // Handle account deleted message
            else if (error.response?.data?.message?.includes('deleted')) {
                toast({
                    title: "Account Deleted",
                    description: error.response.data.message,
                    variant: "destructive",
                    duration: 5000,
                });

                // Clear any stale tokens
                localStorage.removeItem("jwt_token");
                localStorage.removeItem("refresh_token");
                localStorage.removeItem("currentUser");
                return;
            }

            // Special handling for 403 errors which might indicate a reactivated account
            else if (error.response?.status === 403 && !error.response?.data?.message?.includes('deleted')) {
                toast({
                    title: "Account Recently Reactivated",
                    description: "Your account was recently reactivated. Please wait a moment and try again.",
                    variant: "primary",
                    duration: 5000,
                });

                // Clear any stale tokens
                localStorage.removeItem("jwt_token");
                localStorage.removeItem("refresh_token");
                localStorage.removeItem("currentUser");
                return;
            }

            const errorMessage =
                error.response?.data?.message ||
                "An error occurred. Please try again.";
            toast({
                title: "Oops!",
                description: errorMessage,
                variant: "destructive",
            });
        },
        onSuccess: (response) => {
            const { accessToken, refreshToken, user } = response.data;

            // Clear any old data first
            localStorage.clear();
            sessionStorage.clear();

            // Clear specific redirection flags
            sessionStorage.removeItem('reactivated_redirect');
            sessionStorage.removeItem('message_shown');
            sessionStorage.removeItem('deactivation_message');

            // Then set the new tokens
            localStorage.setItem("jwt_token", accessToken);
            localStorage.setItem("refresh_token", refreshToken);
            localStorage.setItem("currentUser", JSON.stringify(user));

            // Set login timestamp
            sessionStorage.setItem('login_timestamp', Date.now().toString());

            toast({
                title: "Success",
                description: "Successfully signed in",
                variant: "primary",
            });

            if (response.data?.user?.role) {
                setCurrentUser(response.data.user);
                switch (response.data.user.role) {
                    case "ADMIN":
                        router.replace("/admin");
                        break;
                    case "CUSTOMER":
                        router.replace("/customer");
                        break;
                    case "ORDERMANAGER":
                        //TODO: router.push("/order-manager");
                        router.replace("/admin");
                        break;
                    default:
                        router.replace("/");
                }
            } else {
                router.push("/");
            }
        },
    });

    const togglePasswordVisibility = () => setPasswordVisible((prev) => !prev);
    const toggleRememberMe = () => setRememberMe((prev) => !prev);

    const onSubmit = async (data: SignInData) => {
        await mutation.mutateAsync(data);
    };

    return {
        register,
        handleSubmit,
        errors,
        onSubmit,
        rememberMe,
        toggleRememberMe,
        passwordVisible,
        togglePasswordVisibility,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
    };
};

const SignInComponent: React.FC = () => {
    const {
        register,
        handleSubmit,
        errors,
        onSubmit,
        rememberMe,
        toggleRememberMe,
        passwordVisible,
        togglePasswordVisibility,
    } = useSignIn();

    const inputs = [
        {
            id: "email",
            label: "Email",
            required: true,
            name: "email",
            type: "email",
            placeholder: "Ex: Artho@financial.com",
            icon: <EmailIcon />,
            register: register("email", {
                required: "Email is required",
                pattern: {
                    value: /^\S+@\S+$/i,
                    message: "Invalid email address",
                },
            }),
            error: errors.email,
        },
        {
            id: "password",
            name: "password",
            required: true,
            label: "Password",
            type: passwordVisible ? "text" : "password",
            placeholder: "Enter your password",
            icon: <PasswordIcon />,
            eyeIcon: <EyeIcon />,
            onEyeIconClick: togglePasswordVisibility,
            register: register("password", {
                required: "Password is required",
            }),
            error: errors.password,
        },
    ];

    return (
        <div className="flex flex-col min-h-screen bg-light-grey">
            <Header
                href="/sign-up"
                linkText="Don't have an account?"
                registerText="Register"
            />
            <main className="flex-grow auth-form-container">
                <AuthForm
                    title="Login to your account"
                    subtitle="Enter your credentials to access your account."
                    buttonTitle="Sign In"
                    inputs={inputs}
                    onSubmit={handleSubmit(onSubmit)}
                    icon={<DarkUserIcon />}
                    showForgotPassword={true}
                    showRememberMe={true}
                    rememberMe={rememberMe}
                    onRememberMeToggle={toggleRememberMe}
                    showTermsAndConditions={false}
                    showPasswordStrengthIndicator={false}
                />
            </main>
            <Footer />
        </div>
    );
};

export default SignInComponent;
