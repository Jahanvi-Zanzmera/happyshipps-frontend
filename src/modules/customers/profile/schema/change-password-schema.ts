import { object, string } from "zod";

export const changePasswordSchema = object({
    oldPassword: string().min(8),
    newPassword: string().min(8, "New password must be at least 8 characters"),
    confirmPassword: string().min(
        8,
        "Confirm password must be at least 8 characters"
    ),
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});
