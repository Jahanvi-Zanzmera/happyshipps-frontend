/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/ui/use-toast";
import NProgress from "nprogress";
import AuthForm from "@/components/composed/form/authForm";
import EmailIcon from "@/assets/email-icon";
import LockPasswordFill from "@/assets/lock-password-fill";
import Header from "@/components/navigation/Header";
import Footer from "@/components/navigation/Footer";
import { userApi } from "@/api/users";

export const useForgotPassword = () => {
  const { toast } = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ email: string }>();

  const mutation = useMutation({
    mutationFn: userApi.forgotPassword,
    onMutate: () => NProgress.start(),
    onSettled: () => NProgress.done(),
    onError: (error: any) => {
      const errorMessage = error.message || error.response?.data?.message || "Failed to send reset link. Please try again.";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
    onSuccess: (response) => {
      toast({
        title: "Success",
        description: "Password reset link has been sent to your email",
        variant: "primary",
      });
    },
  });

  const onSubmit = async (data: { email: string }) => {
    await mutation.mutateAsync(data);
  };

  return {
    register,
    handleSubmit,
    errors,
    onSubmit,
    isPending: mutation.isPending,
  };
};

const OnBoardingForgotPassword: React.FC = () => {
  const { register, handleSubmit, errors, onSubmit, isPending } = useForgotPassword();

  const inputs = [
    {
      id: "email",
      label: "Email",
      name: "email",
      type: "email",
      placeholder: "Enter your email",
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
  ];

  return (
    <div className="flex flex-col min-h-screen bg-light-grey">
      <Header href="/" linkText="Have an account?" registerText="Login" />
      <main className="auth-form-container flex-grow flex items-center justify-center">
        <AuthForm
          title="Forgot Your Password"
          subtitle="Enter your email and we will send you a link to reset your password."
          buttonTitle="Send Email"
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

export default OnBoardingForgotPassword;
