export interface ApiResponse<T> {
    data: T;
    message: string;
    success: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    [x: string]: string | any;
}

export interface BaseQueryFilters {
    page?: number;
    limit?: number;
    sort?: string;
    order?: "asc" | "desc";
    search?: string;
}

export type WithTimestamps<T> = T & {
    createdAt: string;
    updatedAt: string;
};

export type WithPagination<T> = {
    data: T[];
    pageInfo: {
        totalItems: number;
        currentPage: number;
        totalPages: number;
    };
};

export type PaginatedResponse<T> = WithPagination<T>;
