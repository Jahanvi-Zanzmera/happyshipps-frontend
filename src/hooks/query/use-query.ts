import axios from "@/lib/axios";
import {
    QueryKey,
    QueryObserverResult,
    RefetchOptions,
    useQuery,
} from "@tanstack/react-query";
import { AxiosError } from "axios";
import { BaseQueryFilters } from "./types";

// const DEFAULT_CONFIG = {
//   retry: 2,
//   retryDelay: 1000,
//   cacheTime: 5 * 60 * 1000, // 5 minutes
//   staleTime: 30 * 1000, // 30 seconds
// };

// interface QueryMeta {
//   ERROR_SOURCE?: string;
//   ERROR_MESSAGE?: string;
//   SUCCESS_MESSAGE?: string;
// }

interface QueryResponse<T> {
    data: T;
    message: string;
}

interface BaseQueryDataOptions {
    path: string;
    resourceType: string;
    enabled?: boolean;
    // meta?: QueryMeta;
    // queryOptions?: Omit<UseQueryOptions<any, Error | AxiosError>, 'queryKey' | 'queryFn' | 'onSuccess' | 'onError'>;
}

// interface GetQueryDataOptions<T >
interface GetQueryDataOptions<T> extends BaseQueryDataOptions {
    queryType: "get";
    id: string;
    onSuccess?: (data: T) => void;
    onError?: (error: Error | AxiosError) => void;
}

interface GetListQueryDataOptions<T, F extends BaseQueryFilters>
    extends BaseQueryDataOptions {
    queryType: "getList";
    filters?: F;
    onSuccess?: (data: T) => void;
    onError?: (error: Error | AxiosError) => void;
}

type QueryDataOptions<T, F extends BaseQueryFilters> =
    | GetQueryDataOptions<T>
    | GetListQueryDataOptions<T, F>;

interface QueryDataResult<T> {
    data: T | null;
    isLoading: boolean;
    isError: boolean;
    error: Error | AxiosError | null;
    refetch: (
        options?: RefetchOptions
    ) => Promise<QueryObserverResult<T, Error | AxiosError>>;
}

function useQueryData<T, F extends BaseQueryFilters = BaseQueryFilters>(
    options: QueryDataOptions<T, F>
): QueryDataResult<T> {
    const { path, resourceType, enabled = true } = options;

    const queryKey: QueryKey =
        options.queryType === "get"
            ? [resourceType, options.id]
            : [resourceType, options.filters];

    const query = useQuery<T, Error | AxiosError>({
        queryKey,
        queryFn: async () => {
            const url = options.queryType === "get" ? `${path}/${options.id}` : path;
            const params =
                options.queryType === "getList" ? options.filters : undefined;
            const response = await axios.get<QueryResponse<T>>(url, {
                params,
            });
            return response.data.data;
        },
        enabled,
    });

    return {
        data: query.data || null,
        isLoading: query.isPending,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}

export function useGetQuery<T>(
    options: Omit<GetQueryDataOptions<T>, "queryType">
): QueryDataResult<T> {
    return useQueryData({ ...options, queryType: "get" });
}

export function useGetListQuery<
    T,
    F extends BaseQueryFilters = BaseQueryFilters
>(
    options: Omit<GetListQueryDataOptions<T, F>, "queryType">
): QueryDataResult<T> {
    return useQueryData<T, F>({ ...options, queryType: "getList" });
}
