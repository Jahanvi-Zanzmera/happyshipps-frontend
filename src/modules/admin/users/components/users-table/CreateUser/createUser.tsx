/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Button } from "@/components/ui/button";
import React, { useEffect, useState } from "react";
import PasswordIcon from "@/assets/password-icon";
import EmailIcon from "@/assets/email-icon";
import UserIcon from "@/assets/user-icon";
import { InputFieldProps } from "@/types/InputFieldProps";
import PasswordStrengthIndicator from "@/components/ui/password-strength";
import { Controller, useForm } from "react-hook-form";
import CustomInput from "@/components/ui/custom-input";
import EyeIcon from "@/assets/eye-icon";
import CustomSelect from "@/components/ui/custom-select";
import { UserRole } from "@/api/common/shared-types";
import { CreateUser } from "@/api/admin/types";

interface AdminCreateUserProps {
    handleCreateUser: (formData: CreateUser) => Promise<void>
}

//TODO: In progress
const AdminCreateUser: React.FC<AdminCreateUserProps> = ({ handleCreateUser }) => {

    const {
        control,
        register,
        handleSubmit,
        formState: { errors },
        watch
    } = useForm<CreateUser>()

    const [passwordVisible, setPasswordVisible] = useState(false);
    const togglePasswordVisibility = () => setPasswordVisible((prev) => !prev);
    const inputs = [
        {
            id: "fullname",
            name: "fullname",
            label: "Fullname",
            required: true,
            type: "text",
            placeholder: "Ex: Perling Paaland",
            icon: <UserIcon />,
            register: register("userName", {
                required: "Fullname is required",
                minLength: {
                    value: 2,
                    message: "Fullname must be at least 2 characters long",
                },
            }),
            error: errors.userName,
        },
        {
            id: "email",
            label: "Email",
            required: true,
            name: "email",
            type: "email",
            placeholder: "Ex: Artho@financial.com",
            icon: <EmailIcon />,
            register: register("email", {
                required: "Email is required",
                pattern: { value: /^\S+@\S+$/i, message: "Invalid email address" },
            }),
            error: errors.email,
        },
        {
            id: "contactNo",
            name: "contactNo",
            required: true,
            label: "Contact No",
            type: "tel",
            placeholder: "Ex: 6351084586",
            icon: <EmailIcon />,
            register: register("phoneNumber", {
                required: "Contact number is required",
                pattern: { value: /^\d{10}$/, message: "Invalid contact number" },
            }),
            error: errors.phoneNumber,
        },
        {
            id: "role",
            name: "role",
            label: "User Role",
            required: true,
            type: "select", 
            placeholder: "Select a role",
            options: [
                { value: UserRole.CUSTOMER, label: "Customer" },
                { value: UserRole.ORDER_MANAGER, label: "Order Manager" },
                { value: UserRole.DELIVERY_MAN, label: "Delivery Man" },
            ],
            error: errors.role ? { message: errors.role.message } : undefined,
        },
        {
            id: "password",
            name: "password",
            required: true,
            label: "Password",
            subLabel: "Must contain 1 uppercase letter, 1 number, min. 8 characters.",
            type: passwordVisible ? "text" : "password",
            placeholder: "Enter your password",
            icon: <PasswordIcon />,
            eyeIcon: <EyeIcon />,
            onEyeIconClick: togglePasswordVisibility,
            register: register("password", {
                required: "Password is required",
                minLength: {
                    value: 8,
                    message: "Password must be at least 8 characters long",
                },
                pattern: {
                    value: /^(?=.*[A-Z])(?=.*\d).{8,}$/,
                    message:
                        "Password must contain at least 1 uppercase letter and 1 number",
                },
            }),
            error: errors.password,
        },
    ];
    const password = watch('password');

    const onSubmit = async (data: CreateUser) => {
        await handleCreateUser(data);
    };

    return (
        <div className="overflow-x-auto p-3">
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="flex flex-col gap-4 xl:gap-6">
                    {inputs.map((input: InputFieldProps) => {
                        if (input.type === "select") {
                            return (
                                <Controller
                                    key={input.id}
                                    name={'role'}
                                    control={control}
                                    rules={{ required: "Role is required" }}
                                    render={({ field }) => (
                                        <CustomSelect
                                            {...field}
                                            id={input.id}
                                            label={input.label}
                                            options={input.options || []}
                                            error={input?.error?.message || null}
                                            placeholder={input.placeholder}
                                        />
                                    )}
                                />
                            );
                        }
                        return <CustomInput key={input.id} {...input} />;
                    })}
                    <PasswordStrengthIndicator password={password || ""} />
                    <Button type="submit" >
                        Create User
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default AdminCreateUser;