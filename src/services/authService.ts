import {
    ResendOtpData,
    SignInData,
    SignUpData,
    VerifyOtpData,
} from "@/types/userAuthentication";
import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

// Handle sign-up
export const signUp = async (userData: SignUpData) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/auth/sign-up`, userData);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error) && error.response) {
            throw new Error(error.response.data?.message || 'Something went wrong');
        } else {
            throw new Error('Something went wrong');
        }
    }
  }

// Handle sign-in
export const signIn = async (userData: SignInData) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/auth/sign-in`, userData);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error) && error.response) {
            throw new Error(error.response.data?.message || 'Something went wrong');
        } else {
            throw new Error('Something went wrong');
        }
    }
  }


// Handle OTP verification
export const verifyOtp = async (userData: VerifyOtpData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/verify-otp`, userData);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(error.response.data?.message || "Something went wrong");
    } else {
      throw new Error("Something went wrong");
    }
  }
};

// Handle OTP resend
export const resendOtp = async (userData: ResendOtpData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/resend-otp`, userData);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(error.response.data?.message || "Something went wrong");
    } else {
      throw new Error("Something went wrong");
    }
  }
};
