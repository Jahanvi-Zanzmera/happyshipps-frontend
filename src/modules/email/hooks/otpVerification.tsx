/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import axios from "@/lib/axios";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import NProgress from "nprogress";
import { useState, useEffect } from "react";

import AuthForm from "@/components/composed/form/authForm";
import Footer from "@/components/navigation/Footer";
import Header from "@/components/navigation/Header";

import { BaseQueryResponse } from "@/hooks/query/types";
import { useToast } from "@/hooks/ui/use-toast";

import PhoneLockFillIcon from "@/assets/phone-lock-fill-icon";

import "../../../styles/custom-colors.css";
import "../../../styles/nprogress-custom.css";
import PasswordIcon from "@/assets/password-icon";

interface VerifyOtpData {
  email: string;
  emailOtp: string;
}

interface VerifyOtpResponse {
  success: boolean;
  message: string;
  data: [];
}

const verifyOtp = async (
  data: VerifyOtpData
): Promise<BaseQueryResponse<VerifyOtpResponse>> => {
  const response = await axios.post("/verify-otp", data);
  return response.data;
};

interface ResendOtpData {
  email: string;
}

interface ResendOtpResponse {
  success: boolean;
  message: string;
}

const resendOtp = async (
  data: ResendOtpData
): Promise<BaseQueryResponse<ResendOtpResponse>> => {
  const response = await axios.post("/resend-otp", data);
  return response.data;
};

export const useVerifyOtp = () => {
  const router = useRouter();
  const { toast } = useToast();
  const [otp, setOtp] = useState("");
  const [resendCount, setResendCount] = useState(0);
  const [email, setEmail] = useState<string | null>(null);
  const maxResendLimit = 3;

  // Load data from sessionStorage after component mounts (client-side only)
  useEffect(() => {
    const storedCount = sessionStorage.getItem("resendCount");
    if (storedCount) {
      setResendCount(parseInt(storedCount, 10));
    }

    const storedEmail = sessionStorage.getItem("signUpEmail");
    if (storedEmail) {
      setEmail(storedEmail);
    }
  }, []);

  const mutation = useMutation<
    BaseQueryResponse<VerifyOtpResponse>,
    Error,
    VerifyOtpData
  >({
    mutationFn: verifyOtp,
  });

  const resendMutation = useMutation<
    BaseQueryResponse<ResendOtpResponse>,
    Error,
    ResendOtpData
  >({
    mutationFn: resendOtp,
  });

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email) {
      toast({
        title: "Oops!",
        description: "Email not found. Please sign up again.",
        variant: "destructive",
      });
      router.push("/sign-up");
      return;
    }

    NProgress.start();
    try {
      const requestPayload = { email, emailOtp: otp };
      const response = await mutation.mutateAsync(requestPayload);
      toast({
        title: "Success",
        description: response.data.message,
        variant: "primary",
      });
      NProgress.done();
      router.push("/");
    } catch (error: any) {
      NProgress.done();
      toast({
        title: "Oops!",
        description: error.response?.data?.message || "Something went wrong",
        variant: "destructive",
      });
    }
  };

  const handleResendOtp = async () => {
    if (resendCount >= maxResendLimit) {
      toast({
        title: "Oops!",
        description: "You have reached the maximum resend limit",
        variant: "destructive",
      });
      return;
    }

    if (!email) {
      toast({
        title: "Oops!",
        description: "Email not found. Please sign up again.",
        variant: "destructive",
      });
      router.push("/sign-up");
      return;
    }

    NProgress.start();
    try {
      const requestPayload = { email };
      const response = await resendMutation.mutateAsync(requestPayload);
      toast({
        title: "Success",
        description: response.data.message,
        variant: "primary",
      });
      setResendCount((prev) => {
        const newCount = prev + 1;
        sessionStorage.setItem("resendCount", newCount.toString());
        return newCount;
      });
      NProgress.done();
    } catch (error: any) {
      NProgress.done();
      toast({
        title: "Oops!",
        description: error.response?.data?.message || "Something went wrong",
        variant: "destructive",
      });
    }
  };

  return {
    otp,
    setOtp,
    resendCount,
    maxResendLimit,
    onSubmit,
    handleResendOtp,
    mutation,
    resendMutation,
  };
};

const OnBoardingEmailOtp: React.FC = () => {
  const {
    otp,
    setOtp,
    resendCount,
    maxResendLimit,
    onSubmit,
    handleResendOtp,
    mutation,
    resendMutation,
  } = useVerifyOtp();

  return (
    <div className="flex flex-col min-h-screen">
      <Header href="/" linkText="Have an account?" registerText="Login" />
      <div className="flex-grow flex items-center justify-center">
        <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-md">
          <div className="text-center mb-6">
            <PhoneLockFillIcon />
            <h2 className="mt-2 text-2xl font-bold text-gray-900">
              Verify your email
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              We have sent a verification code to your email
            </p>
          </div>
          <form onSubmit={onSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="otp"
                className="block text-sm font-medium text-gray-700"
              >
                Verification Code
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <PasswordIcon />
                </div>
                <input
                  id="otp"
                  name="otp"
                  type="text"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="appearance-none block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                  placeholder="Enter verification code"
                />
              </div>
            </div>
            <div>
              <button
                type="submit"
                disabled={mutation.isPending || resendMutation.isPending}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50"
              >
                {mutation.isPending ? "Verifying..." : "Verify"}
              </button>
            </div>
            <div className="text-center">
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={
                  resendCount >= maxResendLimit ||
                  resendMutation.isPending
                }
                className="text-sm text-primary hover:text-primary-dark focus:outline-none disabled:opacity-50"
              >
                {resendMutation.isPending
                  ? "Resending..."
                  : resendCount >= maxResendLimit
                    ? "Maximum resend limit reached"
                    : "Resend verification code"}
              </button>
            </div>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default OnBoardingEmailOtp;
