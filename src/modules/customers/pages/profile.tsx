"use client";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeleteAddress } from "@/modules/customers/orders/hooks/use-delete-address";
import { useUserAddresses } from "@/modules/customers/orders/hooks/use-user-addresses";
import AddressForm from "@/modules/orders/create/address-form";
import { PlusCircle } from "lucide-react";
import * as React from "react";
import {
    AddressCard,
    AddressDetailsType
} from "../../customers/profile/components/address-card";
import ChangePassword from "../profile/components/change-password";
import { useSetPrimaryAddress } from "@/modules/customers/orders/hooks/use-set-primary-address";

const AddressSkeleton = () => (
    <div className="p-4 border rounded-lg shadow">
        <Skeleton className="h-6 w-3/4 mb-4" />
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-5/6 mb-2" />
        <Skeleton className="h-4 w-4/6 mb-4" />
        <div className="flex justify-between">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-20" />
        </div>
    </div>
);

//TODO: Add missing fields in the form

const ProfilePage = () => {
    const { addresses, isLoading } = useUserAddresses();

    const [open, setOpen] = React.useState(false);

    const [currentAddress, setCurrentAddress] = React.useState<string>();

    const { deleteAddress } = useDeleteAddress();

    const { setPrimaryAddress } = useSetPrimaryAddress();

    const handleEdit = (address: AddressDetailsType) => {
        setCurrentAddress(address.id);
        setOpen(true);
    };

    const handleCreate = () => {
        setCurrentAddress(undefined); // Reset for new address
        setOpen(true);
    };

    const handleDelete = (address: AddressDetailsType) => {
        return deleteAddress(address.id);
    };

    const handleSetPrimary = (address: AddressDetailsType) => {
        return setPrimaryAddress(address.serviceId);
    };

    return (
        <div className="space-y-8">
            <ChangePassword />
            <Card>
                <CardHeader>
                    <CardTitle>Pickup Address</CardTitle>
                    <CardDescription>
                        These addresses can be used to quickly select the pickup
                        address while creating the order.
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="flex h-full items-center justify-center rounded-lg border border-dashed shadow-sm">
                        <Button variant="ghost" onClick={handleCreate}>
                            <PlusCircle /> &nbsp; Add Address
                        </Button>
                    </div>
                    {isLoading && <AddressSkeleton />}
                    {addresses?.map((details, index) => (
                        <AddressCard
                            key={index}
                            shippingDetails={details}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                            onSetPrimary={handleSetPrimary}
                        />
                    ))}
                </CardContent>
            </Card>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {currentAddress ? "Edit Address" : "Add Address"}
                        </DialogTitle>
                        <DialogClose />
                    </DialogHeader>
                    <AddressForm
                        open={open}
                        setOpen={setOpen}
                        addressId={currentAddress}
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default ProfilePage;
