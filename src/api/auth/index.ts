import axios from "@/lib/axios";
import {
  SignUpPayload,
  SignInPayload,
  VerifyOtpPayload,
  ResendOtpPayload,
  ChangePasswordPayload,
  AuthResponse,
  OtpResponse,
  RefreshTokenPayload,
} from "./types";
import { handleApiError } from "../common/errors";
import { ApiResponse } from "../common/types";


const AUTH_BASE_URL = "/auth";


const createApi = (baseUrl: string) => ({
  post: async <T, P = unknown>(endpoint: string, payload: P): Promise<T> => {
    try {
      const response = await axios.post<ApiResponse<T>>(
        `${baseUrl}${endpoint}`,
        payload
      );
      if (!response.data.success) {
        throw new Error(response.data.message);
      }
      return response.data.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  get: async <T>(
    endpoint: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    params?: Record<string, any>
  ): Promise<T> => {
    try {
      const response = await axios.get<ApiResponse<T>>(
        `${baseUrl}${endpoint}`,
        { params }
      );
      if (!response.data.success) {
        throw new Error(response.data.message);
      }
      return response.data.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  patch: async <T, P = unknown>(endpoint: string, payload: P): Promise<T> => {
    try {
      const response = await axios.patch<ApiResponse<T>>(
        `${baseUrl}${endpoint}`,
        payload
      );
      if (!response.data.success) {
        throw new Error(response.data.message);
      }
      return response.data.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  delete: async <T = void>(endpoint: string): Promise<T> => {
    try {
      const response = await axios.delete<ApiResponse<T>>(
        `${baseUrl}${endpoint}`
      );
      if (!response.data.success) {
        throw new Error(response.data.message);
      }
      return response.data.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
});

const api = createApi(AUTH_BASE_URL);

export const authApi = {
  signUp: (payload: SignUpPayload) =>
    api.post<AuthResponse, SignUpPayload>("/sign-up", payload),

  signIn: (payload: SignInPayload) =>
    api.post<AuthResponse, SignInPayload>("/sign-in", payload),

  verifyOtp: (payload: VerifyOtpPayload) =>
    api.post<OtpResponse, VerifyOtpPayload>("/verify-otp", payload),

  resendOtp: (payload: ResendOtpPayload) =>
    api.post<OtpResponse, ResendOtpPayload>("/resend-otp", payload),

  refreshToken: (payload: RefreshTokenPayload) =>
    api.post<AuthResponse, RefreshTokenPayload>("/refresh-token", payload),

  changePassword: (payload: ChangePasswordPayload) =>
    api.patch<null, ChangePasswordPayload>("/change-password", payload),

  getCurrentUser: () => api.get<AuthResponse>("/me"),

  logout: () => api.post<null, null>("/logout", null),
};
