'use client'

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import CustomInput from "@/components/ui/custom-input";
import { CreateRate } from "@/api/admin/types";
import { RateData } from "./rate";
import { InputFieldProps } from "@/types/InputFieldProps";
import { FileSliders, Package, Upload } from "lucide-react";
import Image from "next/image";

interface AdminCreateRateProps {
    handleCreateRate: (data: CreateRate, image: File | null) => Promise<void>;
    formState: RateData;
    loading: boolean;
}

const AdminCreateRate: React.FC<AdminCreateRateProps> = ({ handleCreateRate, formState, loading }) => {
    const { register, handleSubmit, formState: { errors } } = useForm({
        defaultValues: formState,
    });

    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setSelectedImage(file);
            // Create preview URL
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
        }
    };

    const onSubmit = async (data: CreateRate) => {
        await handleCreateRate(data, selectedImage);
    };

    const inputs = [
        {
            id: "carrier",
            name: "carrier",
            label: "Carrier",
            required: true,
            type: "text",
            placeholder: "Please Enter Carrier Name",
            icon: <Package />,
            register: register("carrier", {
                required: "Carrier is required",
                minLength: {
                    value: 2,
                    message: "Carrier must be at least 2 characters long",
                },
            }),
            error: errors.carrier,
        },
        {
            id: "service",
            name: "service",
            label: "Service",
            required: true,
            type: "text",
            placeholder: "Please Enter Service Name",
            icon: <FileSliders />,
            register: register("service", {
                required: "Service is required",
                minLength: {
                    value: 2,
                    message: "Service must be at least 2 characters long",
                },
            }),
            error: errors.service,
        },
    ];

    return (
        <form onSubmit={handleSubmit(onSubmit)}>
            <div className="flex flex-col gap-4">
                {inputs.map((input: InputFieldProps) => {
                    return <CustomInput key={input.id} {...input} />;
                })}

                {/* Image Upload Section */}
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium">Carrier Logo</label>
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

                <Button type="submit">{loading ? "Processing..." : "Submit"}</Button>
            </div>
        </form>
    );
};

export default AdminCreateRate;
