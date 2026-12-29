import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Mail, Phone, HelpCircle, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { useUserStore } from "@/modules/authentication/store/user";
import { adminApi } from "@/api/admin";
import { useToast } from "@/hooks/ui/use-toast";
import { UserRole } from "@/api/common/shared-types";
import { useQuery } from "@tanstack/react-query";
import Loader from "@/components/composed/loader";

interface SupportDialogProps {
    open: boolean;
    setOpen: (open: boolean) => void;
}

interface AdminUser {
    id: string;
    userName: string;
    email: string;
    phoneNumber: string;
    role: UserRole;
    isActive?: boolean;
    isDeleted?: boolean;
    isVerified?: boolean;
}

export const SupportDialog = ({ open, setOpen }: SupportDialogProps) => {
    const { currentUser } = useUserStore();
    const { toast } = useToast();
    const [isEditing, setIsEditing] = useState(false);
    const [supportEmail, setSupportEmail] = useState("support@happyshipps.com");
    const [supportPhone, setSupportPhone] = useState("+91 9825591114");
    const [isLoading, setIsLoading] = useState(false);

    const isAdmin = currentUser?.role === UserRole.ADMIN;

    const { data: adminData, refetch: refetchAdminData, isLoading: isLoadingAdminData } = useQuery({
        queryKey: ['adminSupport'],
        queryFn: async () => {
            try {
                const response = await adminApi.getAllUsers({
                    userType: UserRole.ADMIN,
                    search: 'happyshipps'
                });

                if (response && response.users && response.users.length > 0) {
                    return response.users[0] as AdminUser;
                }
                return null;
            } catch (error) {
                console.error("Error fetching admin data:", error);
                return null;
            }
        },
        enabled: open, // Only fetch when dialog is open
        staleTime: 1000 * 60 * 5, // Cache for 5 minutes
        gcTime: 1000 * 60 * 10, // Keep in cache for 10 minutes (replacing cacheTime)
    });

    useEffect(() => {
        if (adminData && adminData.email && adminData.phoneNumber) {
            setSupportEmail(adminData.email);
            setSupportPhone(adminData.phoneNumber);
        }
    }, [adminData]);

    const handleSave = async () => {
        if (!currentUser || !adminData) return;

        setIsLoading(true);
        try {
            await adminApi.updateUserDetails(adminData.id, {
                email: supportEmail,
                phoneNumber: supportPhone,
                userName: adminData.userName,
                role: adminData.role,
                isActive: adminData.isActive,
                isDeleted: adminData.isDeleted,
                isVerified: adminData.isVerified,
            });

            toast({
                title: "Success",
                description: "Support contact information updated successfully",
                variant: "primary",
            });
            setIsEditing(false);
            refetchAdminData(); // Refresh the admin data after update
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to update support contact information",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-center flex flex-col items-center gap-4">
                        <HelpCircle className="h-12 w-12 text-primary" />
                        Are you looking for help?
                    </DialogTitle>
                </DialogHeader>
                {isLoadingAdminData ? (
                    <div className="flex justify-center items-center py-8">
                        <Loader />
                    </div>
                ) : (
                    <div className="flex flex-col items-center space-y-6 py-4">
                        <p className="text-center text-muted-foreground">
                            Our support team is here to help you. Feel free to reach out through any of the following channels:
                        </p>
                        <div className="flex flex-col gap-4 w-full max-w-sm">
                            <div className="flex items-center gap-3 p-4 rounded-lg border bg-card hover:bg-accent transition-colors">
                                <Mail className="h-5 w-5 text-primary" />
                                <div className="flex-1">
                                    <p className="text-sm font-medium">Email Us</p>
                                    {isEditing ? (
                                        <Input
                                            value={supportEmail}
                                            onChange={(e) => setSupportEmail(e.target.value)}
                                            className="h-8 text-sm"
                                        />
                                    ) : (
                                        <p className="text-sm text-muted-foreground">{supportEmail}</p>
                                    )}
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-4 rounded-lg border bg-card hover:bg-accent transition-colors">
                                <Phone className="h-5 w-5 text-primary" />
                                <div className="flex-1">
                                    <p className="text-sm font-medium">Call Us</p>
                                    {isEditing ? (
                                        <Input
                                            value={supportPhone}
                                            onChange={(e) => setSupportPhone(e.target.value)}
                                            className="h-8 text-sm"
                                        />
                                    ) : (
                                        <p className="text-sm text-muted-foreground">{supportPhone}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                {isAdmin && (
                    <DialogFooter>
                        {isEditing ? (
                            <>
                                <Button variant="outline" onClick={() => setIsEditing(false)}>
                                    Cancel
                                </Button>
                                <Button onClick={handleSave} disabled={isLoading}>
                                    {isLoading ? "Saving..." : "Save Changes"}
                                </Button>
                            </>
                        ) : (
                            <Button variant="outline" onClick={() => setIsEditing(true)}>
                                <Pencil className="h-4 w-4 mr-2" />
                                Edit Contact Info
                            </Button>
                        )}
                    </DialogFooter>
                )}
            </DialogContent>
        </Dialog>
    );
}; 