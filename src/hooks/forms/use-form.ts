import {
    useForm,
    UseFormReturn,
    FieldValues,
    SubmitHandler,
    DefaultValues,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
    BaseMutationResponse,
    BaseResponse,
    ResourceType,
} from "../query/types";
import { useCreateMutation, useUpdateMutation } from "../query/use-mutation";

interface UseFormMutationOptionsBase<
    T extends BaseResponse,
    V extends FieldValues,
    S extends z.ZodType<V>
> {
    resourceType: ResourceType;
    path: string;
    validationSchema: S;
    defaultValues?: DefaultValues<V>;
    onSuccess?: (data: BaseMutationResponse<T>) => void;
    onError?: (error: Error) => void;
}

interface UseFormCreateMutationOptions<
    T extends BaseResponse,
    V extends FieldValues,
    S extends z.ZodType<V>
> extends UseFormMutationOptionsBase<T, V, S> { }

interface UseFormUpdateMutationOptions<
    T extends BaseResponse,
    V extends FieldValues,
    S extends z.ZodType<V>
> extends UseFormMutationOptionsBase<T, V, S> {
    id: string | number;
}

interface UseFormMutationResult<V extends FieldValues>
    extends UseFormReturn<V> {
    isLoading: boolean;
    isSuccess: boolean;
    isError: boolean;
    submitHandler: SubmitHandler<V>;
}

export function useFormCreateMutation<
    T extends BaseResponse,
    V extends FieldValues,
    S extends z.ZodType<V>
>(options: UseFormCreateMutationOptions<T, V, S>): UseFormMutationResult<V> {
    const formMethods = useForm<V>({
        resolver: zodResolver(options.validationSchema),
        defaultValues: options.defaultValues,
    });

    const { mutate, isLoading, isSuccess, isError } = useCreateMutation<T, V>({
        path: options.path,
        resourceType: options.resourceType.resource,
        onSuccess: options.onSuccess,
        onError: options.onError,
    });

    const submitHandler: SubmitHandler<V> = (data) => {
        mutate(data);
    };

    return {
        ...formMethods,
        isLoading,
        isSuccess,
        isError,
        submitHandler,
    };
}

export function useFormUpdateMutation<
    T extends BaseResponse,
    V extends FieldValues,
    S extends z.ZodType<V>
>(options: UseFormUpdateMutationOptions<T, V, S>): UseFormMutationResult<V> {
    const formMethods = useForm<V>({
        resolver: zodResolver(options.validationSchema),
        defaultValues: options.defaultValues,
    });

    const { mutate, isLoading, isSuccess, isError } = useUpdateMutation<
        T,
        V & { id: string | number }
    >({
        path: options.path,
        resourceType: options.resourceType.resource,
        onSuccess: options.onSuccess,
        onError: options.onError,
    });

    const submitHandler: SubmitHandler<V> = (data) => {
        mutate({ ...data, id: options.id });
    };

    return {
        ...formMethods,
        isLoading,
        isSuccess,
        isError,
        submitHandler,
    };
}
