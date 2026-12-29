import axios, { AxiosError } from "axios";
import { ApiResponse } from "./types";

export class ApiError extends Error {
    constructor(public statusCode: number, message: string) {
        super(message);
        this.name = "ApiError";
    }
}

export const handleApiError = (error: unknown): never => {
    if (error instanceof ApiError) {
        throw error;
    }
    if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<ApiResponse<null>>;
        const responseData = axiosError.response?.data;
        if (responseData && !responseData.success) {
            throw new ApiError(
                axiosError.response?.status || 500,
                responseData.message
            );
        }
        throw new ApiError(
            axiosError.response?.status || 500,
            "An error occurred"
        );
    }
    throw new ApiError(500, "An unexpected error occurred");
};
