/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import NProgress from "nprogress";
import axios from "@/lib/axios";

import AuthForm from "@/components/composed/form/authForm";
import Footer from "@/components/navigation/Footer";
import Header from "@/components/navigation/Header";

import { SignUpData } from "@/types/userAuthentication";
import { toast } from "@/hooks/ui/use-toast";
import { BaseQueryResponse } from "@/hooks/query/types";

import UserIcon from "@/assets/user-icon";
import DarkUserIconWithPlus from "@/assets/dark-user-icon-with-plus";
import EmailIcon from "@/assets/email-icon";
import PasswordIcon from "@/assets/password-icon";
import EyeIcon from "@/assets/eye-icon";

import "nprogress/nprogress.css";
import "../../../styles/nprogress-custom.css";
import "../../../styles/custom-colors.css";
import { AxiosError } from "axios";

interface SignUpResponse {
  email: string;
}

const signUpUser = async (
  data: SignUpData
): Promise<BaseQueryResponse<SignUpResponse>> => {
  const response = await axios.post("/auth/sign-up", data);
  return response.data;
};

export const useSignUp = () => {
  const router = useRouter();
  const [passwordVisible, setPasswordVisible] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<SignUpData>();

  const mutation = useMutation<
    BaseQueryResponse<SignUpResponse>,
    Error,
    SignUpData
  >({
    mutationFn: signUpUser,
  });

  const togglePasswordVisibility = () => setPasswordVisible((prev) => !prev);

  const onSubmit = async (data: SignUpData) => {
    NProgress.start();
    try {
      const response = await mutation.mutateAsync(data);

      // Verify email exists in response
      if (!response.data?.email) {
        throw new Error("Email not received from server");
      }

      // Store email in session storage
      sessionStorage.setItem("signUpEmail", response.data.email);

      toast({
        title: "Success",
        description: "OTP sent to your email",
        variant: "primary",
      });

      router.push(`/email/otp`);
    } catch (error) {
      console.error('SignUp Error:', error); // Better error logging

      if (error instanceof AxiosError) {
        const errorMessage = error.response?.data?.message || "Server error occurred";
        toast({
          title: "Sign Up Failed",
          description: errorMessage,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Sign Up Failed",
          description: "Please check your network connection and try again",
          variant: "destructive",
        });
      }
    } finally {
      NProgress.done();
    }
  };

  return {
    register,
    handleSubmit,
    errors,
    onSubmit,
    passwordVisible,
    togglePasswordVisibility,
    watch,
    isPending: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
  };
};

const OnBoardingSignup: React.FC = () => {
  const {
    register,
    handleSubmit,
    errors,
    onSubmit,
    passwordVisible,
    togglePasswordVisibility,
    watch
  } = useSignUp();

  const password = watch("password");

  const inputs = [
    {
      id: "fullname",
      name: "fullname",
      label: "Fullname",
      required: true,
      type: "text",
      placeholder: "Ex: Perling Paaland",
      icon: <UserIcon />,
      register: register("userName", {
        required: "Fullname is required",
        minLength: {
          value: 2,
          message: "Fullname must be at least 2 characters long",
        },
      }),
      error: errors.userName,
    },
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
          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
          message: "Invalid email format"
        },
        validate: {
          notEmpty: (value) => value.trim() !== "" || "Email cannot be empty"
        }
      }),
      error: errors.email,
    },
    {
      id: "contactNo",
      name: "contactNo",
      required: true,
      label: "Contact No",
      type: "tel",
      placeholder: "Ex: 6351084586",
      icon: <EmailIcon />,
      register: register("phoneNumber", {
        required: "Contact number is required",
        pattern: { value: /^\d{10}$/, message: "Invalid contact number" },
      }),
      error: errors.phoneNumber,
    },
    {
      id: "password",
      name: "password",
      required: true,
      label: "Password",
      subLabel: "Must contain 1 letter, 1 number, min. 8 characters.",
      type: passwordVisible ? "text" : "password",
      placeholder: "Enter your password",
      icon: <PasswordIcon />,
      eyeIcon: <EyeIcon />,
      onEyeIconClick: togglePasswordVisibility,
      register: register("password", {
        required: "Password is required",
        minLength: {
          value: 8,
          message: "Password must be at least 8 characters long",
        },
        pattern: {
          value: /^(?=.*[A-Za-z])(?=.*\d)[\w\W]{8,}$/,
          message: "Password must contain at least 1 letter and 1 number",
        },
      }),
      error: errors.password,
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-light-grey">
      <Header href="/" linkText="Have an account?" registerText="Login" />
      <main className="auth-form-container">
        <AuthForm
          title="Create a new account"
          subtitle="Enter your details to register."
          buttonTitle="Sign Up"
          inputs={inputs}
          onSubmit={handleSubmit(onSubmit)}
          icon={<DarkUserIconWithPlus />}
          showForgotPassword={false}
          showRememberMe={false}
          showTermsAndConditions={true}
          showPasswordStrengthIndicator={true}
          password={password}
        />
      </main>
      <Footer />
    </div>
  );
};

export default OnBoardingSignup;
