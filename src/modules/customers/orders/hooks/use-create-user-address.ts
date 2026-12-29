/* eslint-disable @typescript-eslint/no-unused-vars */
import { ShippingDetailsType } from "@/constants/types";
import {
  useCreateMutation,
  useUpdateMutation,
} from "@/hooks/query/use-mutation";
import { useToast } from "@/hooks/ui/use-toast";
import { useGetAddress } from "@/modules/customers/orders/hooks/use-get-address-mutation";
import { AddAddressPayload, addressSchema } from "@/modules/customers/profile/schema/add-address-schema";
import axios from "axios";

export interface AddressDetails {
  street1: string;
  street2?: string;
  city: string;
  name: string;
  state: string;
  zip: string;
  country: string;
  company?: string;
  phone: string;
}

export interface AddressInput {
  address: AddressDetails;
  addressType: "PICKUP" | "DELIVERY";
  verify: boolean;
}

export interface AddressResponse {
  userId: string;
  isDeleted: boolean;
  addressType: string;
  serviceName: string;
  serviceId: string;
  serviceData: {
    id: string;
    object: string;
    created_at: string;
    updated_at: string;
    name: string | null;
    company: string | null;
    street1: string;
    street2: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    phone: string;
    email: string | null;
    mode: string;
    residential: boolean;
    verifications: {
      zip4: { success: boolean; errors: unknown[]; details: unknown };
      delivery: { success: boolean; errors: unknown[]; details: unknown };
    };
  };
  _id: string;
  id: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export function useCreateUserAddress(
  addressId?: string,
  onSuccess?: (data: ShippingDetailsType) => void,
  onError?: (error: unknown) => void
) {
  const { existingAddress } = useGetAddress(addressId);

  const { toast } = useToast();

  const initialValues = {
    address: {
      street1: existingAddress?.serviceData?.street1,
      street2: existingAddress?.serviceData?.street2,
      city: existingAddress?.serviceData?.city,
      name: existingAddress?.serviceData?.name,
      state: existingAddress?.serviceData?.state || "",
      zip: existingAddress?.serviceData?.zip || "",
      country: existingAddress?.serviceData?.country || "",
      phone: existingAddress?.serviceData?.phone,
    } as AddressDetails,
  };

  const { isLoading, isError, error, data, reset, isSuccess } =
    useCreateMutation<AddressResponse, AddressInput>({
      path: "/user/address",
      resourceType: "addresses",
      invalidateQueries: ["addresses"],
      meta: {
        ERROR_SOURCE: "Create Address",
        SUCCESS_MESSAGE: "Address created successfully",
      },
    });

  const createMutation = useCreateMutation<
    ShippingDetailsType,
    { address: AddressDetails; addressType: string }
  >({
    path: "/user/address",
    resourceType: "addresses",
    onSuccess: (data) => {
      onSuccess?.(data.data);
    },
    onError,
    meta: {
      ERROR_SOURCE: "Create Address",
      SUCCESS_MESSAGE: "Address created successfully",
    },
  });

  const updateMutation = useUpdateMutation<
    ShippingDetailsType,
    { id: string; address: AddressDetails; addressType: string }
  >({
    path: "/user/address",
    resourceType: "addresses",
    onSuccess: (data) => {
      onSuccess?.(data.data);
      toast({
        title: "Success",
        description: "Address created successfully",
        variant: "primary",
      });
    },
    onError: (error) => {
      onError?.(error);
      toast({
        title: "Error",
        description: error.message || "Failed to create address",
        variant: "destructive",
      });
    },
    meta: {
      ERROR_SOURCE: "Update Address",
      SUCCESS_MESSAGE: "Address updated successfully",
    },
  });

  const createAddress = async (addressData: AddressInput) => {
    try {
      const validatedData = addressSchema.parse(addressData);

      const payload = {
        address: validatedData.address,
        addressType: "PICKUP"
      };

      if (addressId) {
        return await updateMutation.mutate({
          id: addressId,
          ...payload
        });
      } else {
        return await createMutation.mutate(payload);
      }
    } catch (err) {
      let errorMessage = "An unexpected error occurred";
      let errorTitle = "Error";

      if (axios.isAxiosError(err) && err.response) {
        errorMessage =
          err.response.data?.message ||
          err.message ||
          "An error occurred while processing your request";
        errorTitle = `Error ${err.response.status}`;
      } else if (err instanceof Error) {
        errorMessage = err.message;
        errorTitle = "Validation Error";
      }

      toast({
        title: errorTitle,
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  };

  return {
    createAddress,
    isLoading,
    isError,
    error,
    createdAddress: data?.data ?? null,
    reset,
    isSuccess,
    initialValues,
  };
}
