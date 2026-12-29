import { z } from 'zod';

const addressSchema = z.object({
  street1: z.string().min(1, 'Street is required'),
  street2: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  name: z.string().min(1, 'Name is required'),
  state: z.string().min(1, 'State is required'),
  zip: z.string().min(1, 'ZIP code is required'),
  country: z.string().min(1, 'Country is required'),
  company: z.string().optional(),
  email: z.string().email('Invalid email').optional(),
  phone: z.string().min(1, 'Phone number is required').refine((value) => value.length === 10, {
    message: 'Phone number must be 10 digits long',
  }),
});

export const createAddressSchema = z.object({
  address: addressSchema,
  addressType: z.enum(['PICKUP', 'DELIVERY']).optional().default('PICKUP'),
  verify: z.boolean().optional().default(true),
});
