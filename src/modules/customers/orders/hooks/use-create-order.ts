import { useCreateMutation, useUpdateMutation } from '@/hooks/query/use-mutation';
import axios from '@/lib/axios';
import { useQuery } from '@tanstack/react-query';
import { CreateOrderPayload, createOrderSchema } from '../../orders/schemas/create-order-schema';

// Define the response data type (adjust this based on your API response)
export interface CreateOrderResponse {
  id: string;
  userId: string;
  toAddress: string;
  fromAddress: string;
  price: number;
  shipments: Array<{
    name: string;
    quantity: number;
    price: number;
    SKU: string;
    HSNCode: string;
    weight: number;
    _id: string;
  }>;
  packageDimension: {
    length: number;
    width: number;
    height: number;
    weight: number;
  };
  shipmentId: string | null;
  shipmentStatus: 'PENDING' | string; //TODO: You might want to define all possible statuses
  pickupStatus: 'PENDING' | string; //TODO: You might want to define all possible statuses
  trackingNumber: string | null;
  isDeleted: boolean;
  serviceName: string | null;
  invoiced: boolean;
  note: string;
  orderDate: string; // ISO date string
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
  // TODO: You might want to define a more specific type if possible
  // orderData: any | null;
}


export const useCreateOrder = (
  orderId?: string,
  onSuccess?: (data: CreateOrderResponse) => void,
  onError?: (error: unknown) => void
) => {
  const { data: existingOrder, isLoading: isFetching } = useQuery({
    queryKey: ['order', orderId],
    queryFn: async () => {
      const { data } = await axios.get(`/user/order`, { params: { orderId: orderId } });
      return data;
    },
    enabled: !!orderId,
  })

  const initialValues = existingOrder
    ? createOrderSchema.parse(existingOrder)
    : undefined; //TODO: Fix this

  const createMutation = useCreateMutation<CreateOrderResponse, CreateOrderPayload>({
    path: '/user/order',
    resourceType: 'orders',
    onSuccess: (data) => {
      onSuccess?.(data.data);
    },
    onError,
    meta: {
      ERROR_SOURCE: 'Create Order',
      SUCCESS_MESSAGE: 'Order created successfully',
    },
  });

  const updateMutation = useUpdateMutation<CreateOrderResponse, CreateOrderPayload & { id: string }>({
    path: '/order',
    resourceType: 'orders',
    onSuccess: (data) => {
      onSuccess?.(data.data);
    },
    onError,
    meta: {
      ERROR_SOURCE: 'Update Order',
      SUCCESS_MESSAGE: 'Order updated successfully',
    },
    invalidateQueries: ['orders'],
  });

  const createOrder = async (payload: CreateOrderPayload) => {
    try {
      // If userId is empty or undefined, remove it from the payload
      const cleanedPayload = payload.userId
        ? payload
        : Object.fromEntries(
          Object.entries(payload).filter(([key]) => key !== 'userId')
        );

      const validatedData = createOrderSchema.parse(cleanedPayload);

      if (orderId) {
        return await updateMutation.mutate({ id: orderId, ...validatedData });
      } else {
        return await createMutation.mutate(validatedData);
      }
    } catch (error) {
      onError?.(error);
      throw error;
    }
  };

  const isLoading = isFetching || createMutation.isLoading || updateMutation.isLoading;
  const isError = createMutation.isError || updateMutation.isError;
  const error = createMutation.error || updateMutation.error;
  const isSuccess = createMutation.isSuccess || updateMutation.isSuccess;
  const data = createMutation.data || updateMutation.data;

  return {
    createOrder,
    initialValues,
    isLoading,
    isError,
    error,
    isSuccess,
    data,
  };
};