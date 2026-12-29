import { z } from "zod";

export const addAddressSchema = z.object({
  name: z.string().min(1, "Name is required").default(""),
  street1: z.string().min(1, "Street is required").default(""),
  street2: z.string().optional().default(""),
  city: z.string().min(1, "City is required").default(""),
  state: z.string().min(1, "State is required").default(""),
  zip: z.string().min(1, "ZIP code is required").default(""),
  country: z.string().min(1, "Country is required").default(""),
  phone: z
    .string()
    .min(1, "Phone number is required")
    .default("")
    .refine((value) => value.length === 10, {
      message: "Phone number must be 10 digits long",
    }),
  company: z.string().default(""),
});

// Infer the type from the schema
export type AddAddressPayload = z.infer<typeof addAddressSchema>;

export const addressSchema = z.object({
  address: addAddressSchema,
  addressType: z.string().min(1, "Address Type is required").default(""),
  verify: z.boolean().default(false),
});
