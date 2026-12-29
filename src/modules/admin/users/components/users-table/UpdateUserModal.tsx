import { DetailedUser } from "@/api/admin/types";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useState } from "react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import * as z from "zod";
import { adminApi } from "@/api/admin";
import { useToast } from "@/hooks/ui/use-toast";

interface UpdateUserModalProps {
    user: DetailedUser;
    isOpen: boolean;
    onClose: () => void;
    onUpdate: (data: UpdateUserFormData) => Promise<void>;
}

const updateUserSchema = z.object({
    userName: z.string().min(1, "Full name is required"),
    email: z.string().email("Invalid email address"),
    phoneNumber: z.string().min(1, "Phone number is required"),
    role: z.string().min(1, "Role is required"),
    isActive: z.boolean(),
    isDeleted: z.boolean(),
    isVerified: z.boolean(),
    openingBalanceType: z.enum(["CREDIT", "DEBIT"], {
        required_error: "Opening balance type is required",
    }),
    openingBalanceAmount: z.coerce.number().min(0, "Amount must be greater than or equal to 0"),
});

export type UpdateUserFormData = z.infer<typeof updateUserSchema>;

export function UpdateUserModal({ user, isOpen, onClose, onUpdate }: UpdateUserModalProps) {
    const { toast } = useToast();
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const form = useForm<z.infer<typeof updateUserSchema>>({
        resolver: zodResolver(updateUserSchema),
        defaultValues: {
            userName: user.userName,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
            isActive: user.isActive,
            isDeleted: user.isDeleted,
            isVerified: user.isVerified,
            openingBalanceType: "CREDIT",
            openingBalanceAmount: 0,
        },
    });

    const onSubmit = async (data: z.infer<typeof updateUserSchema>) => {
        try {
            const payload = {
                userName: data.userName,
                email: data.email,
                phoneNumber: data.phoneNumber,
                role: data.role,
                isActive: data.isActive,
                isDeleted: data.isDeleted,
                isVerified: data.isVerified,
                credit: data.openingBalanceType === "CREDIT" ? data.openingBalanceAmount : undefined,
                debit: data.openingBalanceType === "DEBIT" ? data.openingBalanceAmount : undefined,
            } as const;

            await adminApi.updateUserDetails(user.id, payload);

            toast({
                title: "Success",
                description: "User updated successfully",
                variant: "primary",
            });

            onUpdate(data);
            onClose();
        } catch (error) {
            toast({
                title: "Error",
                description: error instanceof Error ? error.message : "Failed to update user",
                variant: "destructive",
            });
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-[600px]">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold border-b pb-3">Update User</DialogTitle>
                </DialogHeader>
                <div className="py-4">
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <FormField
                                control={form.control}
                                name="userName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Full Name</FormLabel>
                                        <FormControl>
                                            <Input {...field} />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Email</FormLabel>
                                        <FormControl>
                                            <Input {...field} type="email" />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="phoneNumber"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Phone Number</FormLabel>
                                        <FormControl>
                                            <Input {...field} />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="role"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Role</FormLabel>
                                        <Select
                                            onValueChange={field.onChange}
                                            defaultValue={field.value}
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select role" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="CUSTOMER">Customer</SelectItem>
                                                <SelectItem value="ORDER_MANAGER">Order Manager</SelectItem>
                                                <SelectItem value="DELIVERY_MAN">Delivery Man</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </FormItem>
                                )}
                            />

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="openingBalanceType"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Opening Balance</FormLabel>
                                            <Select
                                                onValueChange={field.onChange}
                                                defaultValue={field.value}
                                            >
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select type" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="CREDIT">Credit</SelectItem>
                                                    <SelectItem value="DEBIT">Debit</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="openingBalanceAmount"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Amount</FormLabel>
                                            <FormControl>
                                                <Input type="number" min={0} step="0.01" {...field} />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div className="space-y-2">
                                <FormField
                                    control={form.control}
                                    name="isActive"
                                    render={({ field }) => (
                                        <FormItem className="flex items-center justify-between">
                                            <FormLabel>Active Status</FormLabel>
                                            <FormControl>
                                                <Switch
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="isDeleted"
                                    render={({ field }) => (
                                        <FormItem className="flex items-center justify-between">
                                            <FormLabel>Deleted Status</FormLabel>
                                            <FormControl>
                                                <Switch
                                                    checked={field.value}
                                                    onCheckedChange={(next) => {
                                                        if (next) {
                                                            // Ask for confirmation before marking as deleted
                                                            setConfirmDeleteOpen(true);
                                                        } else {
                                                            field.onChange(false);
                                                        }
                                                    }}
                                                />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="isVerified"
                                    render={({ field }) => (
                                        <FormItem className="flex items-center justify-between">
                                            <FormLabel>Verified Status</FormLabel>
                                            <FormControl>
                                                <Switch
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div className="flex justify-end gap-2 mt-6">
                                <Button variant="outline" onClick={onClose}>
                                    Cancel
                                </Button>
                                <Button type="submit">
                                    Update User
                                </Button>
                            </div>
                        </form>
                    </Form>
                </div>
                {/* Danger confirmation for irreversible delete status */}
                <AlertDialog open={confirmDeleteOpen} onOpenChange={setConfirmDeleteOpen}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>This change is irreversible</AlertDialogTitle>
                            <AlertDialogDescription>
                                Setting Deleted Status to true will permanently mark this user as deleted. You won&apos;t be able to undo this action.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel onClick={() => setConfirmDeleteOpen(false)}>
                                Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                onClick={() => {
                                    form.setValue("isDeleted", true, { shouldDirty: true, shouldValidate: true });
                                    setConfirmDeleteOpen(false);
                                }}
                            >
                                Proceed
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </DialogContent>
        </Dialog>
    );
} 