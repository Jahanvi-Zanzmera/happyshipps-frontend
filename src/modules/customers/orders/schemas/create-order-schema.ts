import { z } from 'zod';

// Define the address schema with default values
const addressSchema = z.object({
  name: z.string().min(1, 'Name is required').default(''),
  street1: z.string().min(1, 'Street is required').default(''),
  street2: z.string().optional().default(''),
  city: z.string().min(1, 'City is required').default(''),
  state: z.string().min(1, 'State is required').default(''),
  zip: z.string().min(1, 'ZIP code is required').default(''),
  country: z.string().min(1, 'Country is required').default(''),
  phone: z.string()
    .min(7, 'Phone number must be at least 7 digits')
    .max(15, 'Phone number cannot exceed 15 digits')
    .default('')
    .refine((value) => /^[\d()\-+\s]+$/.test(value), {
      message: 'Phone number must contain only digits',
    }),
  email: z.string().email('Invalid email address').default('')
});

// Define the shipment item schema with default values
const shipmentSchema = z.object({
  items: z.array(z.string()).optional().default([]),
  category: z.string().min(1, 'Category is required').default(''),
  quantity: z.number().int().positive('Quantity is required').default(1),
  price: z.number().positive('Price is required'),
  // weight: z.number().optional().default(0),
  HSNCode: z.string().optional().default(''),
  // HSNCode: z.string().min(1, 'HSN Code is required').default(''),
  SKU: z.string().optional().default(''),
}).refine(
  (data) => {
    if (data.category === 'fashion_accessories') {
      return data.items && data.items.length > 0;
    }
    return true;
  },
  {
    message: "At least one item is required for fashion accessories",
    path: ["items"],
  }
);

// Define the package dimension schema with default values
export const packageDimensionSchema = z.object({
  length: z.number().positive('Length is required').default(10),
  width: z.number().positive('Width is required').default(10),
  height: z.number().positive('Height is required').default(5),
  weight: z.number().positive('Weight is required').default(100),
});

// Define the main order creation schema with default values
export const createOrderSchema = z.object({
  toAddress: addressSchema,
  fromAddressId: z.string().min(1, 'From address ID is required').default(''),
  shipments: shipmentSchema,
  packageDimension: packageDimensionSchema,
  note: z.string().optional().default(''),
  userId: z.string().optional(),
});

// Infer the type from the schema
export type CreateOrderPayload = z.infer<typeof createOrderSchema>;