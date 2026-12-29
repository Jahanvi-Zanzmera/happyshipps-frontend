/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from "@/lib/axios";
import { ApiResponse } from "./types";
import { handleApiError } from "./errors";

export const createApi = (baseUrl: string) => ({
  post: async <T, P = unknown>(
    endpoint: string,
    payload: P,
    config?: Record<string, any>
  ): Promise<T> => {
    try {
      const response = await axios.post<ApiResponse<T>>(
        `${baseUrl}${endpoint}`,
        payload,
        config
      );
      if (!response.data.success) {
        throw new Error(response.data.message);
      }
      return response.data.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
  put: async <T, P = unknown>(endpoint: string, payload: P, config?: Record<string, any>): Promise<T> => {
    try {
      const response = await axios.put<ApiResponse<T>>(
        `${baseUrl}${endpoint}`,
        payload,
        config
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

  patch: async <T, P = unknown>(endpoint: string, payload: P, config?: Record<string, any>): Promise<T> => {
    try {
      const response = await axios.patch<ApiResponse<T>>(
        `${baseUrl}${endpoint}`,
        payload,
        config
      );
      if (!response.data.success) {
        throw new Error(response.data.message);
      }
      return response.data.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
  delete: async <T = void, P = void>(endpoint: string, payload?: P): Promise<T> => {
    try {
      // If payload is provided, include it in the request using the `data` property
      const response = payload
        ? await axios.delete<ApiResponse<T>>(`${baseUrl}${endpoint}`, { data: payload })
        : await axios.delete<ApiResponse<T>>(`${baseUrl}${endpoint}`);

      // Check if the response is successful
      if (!response.data.success) {
        throw new Error(response.data.message);
      }
      return response.data.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

});
