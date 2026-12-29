// Base interfaces for API responses and requests
export interface BaseResponse {
    id: string;
}

export interface BaseQueryFilters {
    page?: number;
    limit?: number;
    sort?: string;
    order?: "asc" | "desc";
}

// export interface BaseMutationResponse<T extends BaseResponse> {
export interface BaseMutationResponse<T> {
    data: T;
    message: string;
    success: boolean;
}

export interface BaseQueryResponse<T> {
    data: T;
    message: string;
    success: boolean;
}

// Extend this interface for specific resource types
export interface ResourceType {
    resource: string;
    identifier: string;
}
