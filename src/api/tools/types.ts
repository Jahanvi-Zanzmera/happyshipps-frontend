import { z } from "zod";

export const rateCalculatorSchema = z.object({
    country: z.string().min(1, "Country is required"),
    category: z.string().min(1, "Category is required"),
    packageDimension: z.object({
        length: z.number().min(0, "Length must be a positive number"),
        width: z.number().min(0, "Width must be a positive number"),
        height: z.number().min(0, "Height must be a positive number"),
        weight: z.number().min(0, "Weight must be a positive number"),
    }),
});

export type RateCalculatorPayload = z.infer<typeof rateCalculatorSchema>;

export const pincodeServiceabilitySchema = z.object({
    country: z.string().min(1, "Country is required"),
});

export type PincodeServiceabilityPayload = z.infer<typeof pincodeServiceabilitySchema>;

export interface RateCalculatorResponse {
    mode: string;
    id: string;
    provider: string;
    service: string;
    rate: string;
    currency: string;
    retailRate: string;
    retailCurrency: string;
    listRate: string;
    listCurrency: string;
    estimatedDays: number;
    deliveryDate: string | null;
}

export interface PincodeServiceabilityResponse {
    isServiceable: boolean;
    message: string;
}