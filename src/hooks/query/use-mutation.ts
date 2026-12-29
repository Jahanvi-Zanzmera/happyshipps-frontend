import { toast } from "@/hooks/ui/use-toast"; // Adjust this import based on your project structure
import axios from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { BaseMutationResponse, BaseResponse } from "./types";
import { get } from "lodash"

export interface MutationMeta {
  ERROR_SOURCE?: string;
  SUCCESS_MESSAGE?: string;
  ERROR_MESSAGE?: string;
}

interface BaseMutationOptions<T extends BaseResponse> {
  path: string;
  resourceType: string;
  invalidateQueries?: string[];
  onSuccess?: (data: BaseMutationResponse<T>) => void;
  onError?: (error: Error | AxiosError) => void;
  meta?: MutationMeta;
}

interface CreateMutationOptions<T extends BaseResponse, V>
  extends BaseMutationOptions<T> {
  optimisticUpdate?: (oldData: T[], newItem: V) => T[];
}

interface UpdateMutationOptions<
  T extends BaseResponse,
  V extends { id: string | number }
> extends BaseMutationOptions<T> {
  optimisticUpdate?: (oldData: T[], updatedItem: V) => T[];
}

interface DeleteMutationOptions<T extends BaseResponse, V>
  extends BaseMutationOptions<T> {
  optimisticUpdate?: (oldData: T[], deletedItemId: V) => T[];
}

interface MutationResult<T extends BaseResponse, V> {
  mutate: (variables: V) => Promise<BaseMutationResponse<T>>;
  isLoading: boolean;
  isError: boolean;
  error: Error | AxiosError | null;
  data: BaseMutationResponse<T> | null;
  reset: () => void;
  isSuccess: boolean;
}

export function useMutationFactory<T extends BaseResponse, V>(
  mutationType: "create" | "update" | "delete",
  options:
    | CreateMutationOptions<T, V>
    | UpdateMutationOptions<T, V & { id: string | number }>
    | DeleteMutationOptions<T, V>
): MutationResult<T, V> {
  const queryClient = useQueryClient();

  const {
    path,
    resourceType,
    invalidateQueries = [],
    onSuccess,
    onError,
    meta,
  } = options;

  const mutationFn = (variables: V): Promise<BaseMutationResponse<T>> => {
    switch (mutationType) {
      case "create":
        return axios
          .post<BaseMutationResponse<T>>(path, variables)
          .then((response) => response.data);
      case "update":
        const updatePath = `${path}/${(variables as { id: string | number }).id
          }`;
        return axios
          .patch<BaseMutationResponse<T>>(updatePath, variables)
          .then((response) => response.data);
      case "delete":
        const deletePath = `${path}/${(variables as { id: string | number }).id
          }`;
        return axios
          .delete<BaseMutationResponse<T>>(deletePath)
          .then((response) => response.data);
      default:
        throw new Error(`Invalid mutation type: ${mutationType}`);
    }
  };

  const mutation = useMutation<BaseMutationResponse<T>, Error, V>({
    mutationFn,
    onSuccess: (data) => {
      // Invalidate queries
      invalidateQueries.forEach((query) => {
        queryClient.invalidateQueries({ queryKey: [query] });
      });

      // Always invalidate the resource list query
      queryClient.invalidateQueries({
        queryKey: [resourceType],
      });

      // Display success toast if enabled
      if (meta?.SUCCESS_MESSAGE) {
        toast({
          title: "Success",
          description: meta.SUCCESS_MESSAGE,
          variant: "default",
        });
      }

      // Call the custom onSuccess handler if provided
      if (onSuccess) {
        onSuccess(data);
      }
    },
    onError: (error) => {
      const errorMessage = meta?.ERROR_MESSAGE || get(error, "response.data.message", error?.message);

      if (meta?.ERROR_SOURCE) {
        toast({
          title: "Error",
          description: `${meta.ERROR_SOURCE}: ${errorMessage}`,
          variant: "destructive",
        });
      }

      if (onError) {
        onError(error);
      }
    },
  });

  return {
    mutate: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
    data: mutation.data || null,
    reset: mutation.reset,
    isSuccess: mutation.isSuccess,
  };
}

export function useCreateMutation<T extends BaseResponse, V>(
  options: CreateMutationOptions<T, V>
): MutationResult<T, V> {
  return useMutationFactory<T, V>("create", options);
}

export function useUpdateMutation<
  T extends BaseResponse,
  V extends { id: string | number }
>(options: UpdateMutationOptions<T, V>): MutationResult<T, V> {
  return useMutationFactory<T, V>("update", options);
}

export function useDeleteMutation<
  T extends BaseResponse,
  V extends { id: string | number }
>(options: DeleteMutationOptions<T, V>): MutationResult<T, V> {
  return useMutationFactory<T, V>("delete", options);
}
