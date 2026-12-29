/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { useForm, useFieldArray } from "react-hook-form";
import { CreateRate, UpdateRatePayload } from "@/api/admin/types";
import { Trash2, Plus, Upload } from "lucide-react";
import Image from "next/image";

import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/api/admin";
import {
    MultiSelect,
} from "@/components/composed/select/multi-select/multi-select";
import { MultiCountrySelect } from "@/components/composed/select/multi-select/multi-country-select";

// Define the validation schema
const editRateSchema = z.object({
    service: z.string().min(1, "Service is required"),
    carrier: z.string().min(1, "Carrier is required"),
    rateDetails: z.array(z.object({
        rate: z.coerce.number().min(0, "Rate must be positive"),
        signatureRate: z.coerce.number().min(0, "Signature Rate must be positive"),
        estimatedDays: z.string().regex(/^\d*-?\d*$/, "Must be a number or range (e.g., 5 or 5-7)"),
        status: z.boolean(),
        country: z.array(z.string()).min(1, "At least one country is required"),
        category: z.array(z.string()).min(1, "At least one category is required"),
    })),
});

interface EditRateFormProps {
    handleEditRate: (data: UpdateRatePayload, image: File | null) => Promise<void>;
    formState: CreateRate;
    loading: boolean;
}

const EditRateForm: React.FC<EditRateFormProps> = ({ handleEditRate, formState, loading }) => {
    const form = useForm({
        resolver: zodResolver(editRateSchema),
        defaultValues: {
            service: formState.service || '',
            carrier: formState.carrier || '',
            rateDetails: formState.rateDetails?.length ? formState.rateDetails.map(detail => ({
                rate: detail.rate || 0,
                signatureRate: detail.signatureRate || 0,
                estimatedDays: detail.estimatedDays?.toString() || '',
                status: detail.status ?? true,
                country: detail.country || [],
                category: detail.category || [],
                currency: detail.currency || 'INR'
            })) : [{
                // Default values for first rate detail
                rate: 0,
                signatureRate: 0,
                estimatedDays: '',
                status: true,
                country: [],
                category: [],
                currency: 'INR'
            }]
        },
    });

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "rateDetails",
    });

    // Fetch categories
    const { data: categoriesData } = useQuery({
        queryKey: ['categories'],
        queryFn: () => adminApi.getCategory(),
    });

    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(
        formState.imageUrl || null
    );

    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setSelectedImage(file);
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
        }
    };

    const addNewRateDetail = () => {
        append({
            rate: 0,
            signatureRate: 0,
            estimatedDays: "",
            status: true,
            country: [],
            category: [],
            currency: 'INR'
        });
    };

    const onSubmit = async (formData: z.infer<typeof editRateSchema>) => {
        try {
            const updatedRate: UpdateRatePayload = {
                rateId: formState.id || '',
                service: formData.service,
                carrier: formData.carrier,
                rateDetails: formData.rateDetails.map(detail => ({
                    rate: detail.rate,
                    signatureRate: detail.signatureRate,
                    estimatedDays: detail.estimatedDays,
                    status: detail.status,
                    country: detail.country,
                    category: detail.category,
                    currency: 'INR'
                }))
            };

            await handleEditRate(updatedRate, selectedImage);
        } catch (error) {
            console.error('Error updating rate:', error);
        }
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="p-4 xl:p-5 rounded-lg order-shadow bg-white">
                    <h3 className="text-lg sm:text-xl font-semibold mb-4 text-grayScale-800">
                        Carrier Information
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="service"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Service</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="Service Name"
                                            {...field}
                                            disabled={true}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="carrier"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Carrier</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="Carrier Name"
                                            {...field}
                                            disabled={true}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </div>

                <div className="p-4 xl:p-5 rounded-lg order-shadow bg-white">
                    <h3 className="text-lg sm:text-xl font-semibold mb-4 text-grayScale-800">
                        Carrier Logo
                    </h3>
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-4">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 border rounded-md p-2">
                                    <Upload className="h-4 w-4" />
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="flex-1"
                                    />
                                </div>
                            </div>
                            {previewUrl && (
                                <div className="relative h-16 w-16">
                                    <Image
                                        src={previewUrl}
                                        alt="Preview"
                                        fill
                                        className="object-contain"
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {fields.map((field, index) => (
                    <div key={field.id} className="p-4 xl:p-5 rounded-lg order-shadow bg-white">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg sm:text-xl font-semibold text-grayScale-800">
                                Rate Details {index + 1}
                            </h3>
                            <div className="flex gap-2">
                                {index === fields.length - 1 && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={addNewRateDetail}
                                    >
                                        <Plus className="h-4 w-4" />
                                    </Button>
                                )}
                                {fields.length > 1 && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => remove(index)}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name={`rateDetails.${index}.rate`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Rate</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                placeholder="Enter Rate"
                                                {...field}
                                                onChange={(e) => field.onChange(Number(e.target.value))}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name={`rateDetails.${index}.signatureRate`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Signature Rate</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                placeholder="Enter Signature Rate"
                                                {...field}
                                                onChange={(e) => field.onChange(Number(e.target.value))}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name={`rateDetails.${index}.estimatedDays`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Estimated Days</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="Enter Days (e.g., 5 or 5-7)"
                                                {...field}
                                                value={field.value?.toString() || ''}
                                                onChange={(e) => {
                                                    const value = e.target.value;
                                                    if (/^\d*-?\d*$/.test(value)) {
                                                        field.onChange(value);
                                                    }
                                                }}
                                                type="text"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name={`rateDetails.${index}.status`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Status</FormLabel>
                                        <Select
                                            onValueChange={(value) => field.onChange(value === 'Active')}
                                            value={field.value ? 'Active' : 'Inactive'}
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select Status" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="Active">Active</SelectItem>
                                                <SelectItem value="Inactive">Inactive</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name={`rateDetails.${index}.country`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Countries</FormLabel>
                                        <FormControl>
                                            <MultiCountrySelect
                                                selected={field.value || []}
                                                onChange={field.onChange}
                                                placeholder="Select countries"
                                                error={form.formState.errors.rateDetails?.[index]?.country?.message?.toString()}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name={`rateDetails.${index}.category`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Category</FormLabel>
                                        <FormControl>
                                            <MultiSelect
                                                items={categoriesData?.map((cat: any) => ({
                                                    label: cat.category,
                                                    value: cat.id
                                                })) || []}
                                                selected={categoriesData?.filter((cat: any) =>
                                                    field.value?.includes(cat.id)
                                                ).map((cat: any) => ({
                                                    label: cat.category,
                                                    value: cat.id
                                                })) || []}
                                                onChange={(items) =>
                                                    field.onChange(items.map(item => item.value))
                                                }
                                                placeholder="Select categories"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    </div>
                ))}

                <div className="flex justify-end py-4">
                    <Button type="submit" disabled={loading}>
                        {loading ? "Processing..." : "Save"}
                    </Button>
                </div>
            </form>
        </Form>
    );
};

export default EditRateForm;