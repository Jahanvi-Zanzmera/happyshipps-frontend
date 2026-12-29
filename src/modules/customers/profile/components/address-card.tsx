import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EllipsisVertical } from "lucide-react";
import { useMemo } from "react";

export interface AddressDetailsType {
    id: string;
    userId: string;
    isDeleted: boolean;
    addressType: string;
    serviceName: string;
    serviceId: string;
    serviceData: ServiceData;
    isPrimary?: boolean;
}

export interface ServiceData {
    id: string;
    object: string;
    name: string;
    company: string | null;
    street1: string;
    street2: string;
    city: string;
    state: string | null;
    zip: string | null;
    country: string;
    phone: string;
    email: string;
    mode: string;
    residential: boolean | null;
}

export interface AddressCardProps {
    shippingDetails: AddressDetailsType;
    onEdit: (shippingDetails: AddressDetailsType) => void;
    onDelete: (shippingDetails: AddressDetailsType) => void;
    onSetPrimary: (shippingDetails: AddressDetailsType) => void;
}

export function AddressCard({
    shippingDetails,
    onEdit,
    onDelete,
    onSetPrimary,
}: AddressCardProps) {
    const detailedAddress = useMemo(() => {
        return [
            shippingDetails?.serviceData?.street1,
            shippingDetails?.serviceData?.street2,
            shippingDetails?.serviceData?.city,
            shippingDetails?.serviceData?.zip,
        ]
            .filter(Boolean)
            .join(", ");
    }, [shippingDetails]);

    return (
        <Card>
            <CardHeader className="flex !flex-row justify-between items-start">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <CardTitle>{shippingDetails.serviceData?.name}</CardTitle>
                        {shippingDetails.isPrimary && (
                            <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                                Primary Address
                            </span>
                        )}
                    </div>
                    <CardDescription>{detailedAddress}</CardDescription>
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger className="justify-self-end">
                        <EllipsisVertical className="h-4 w-4 text-secondary-foreground" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="end"
                        alignOffset={-5}
                        className="w-[200px]"
                        forceMount
                    >
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {!shippingDetails.isPrimary && (
                            <DropdownMenuItem
                                onClick={() => onSetPrimary(shippingDetails)}
                            >
                                Set As Primary
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                            onClick={() => onEdit(shippingDetails)}
                        >
                            Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => onDelete(shippingDetails)}
                        >
                            Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </CardHeader>
            <CardContent>
                <div className="flex space-x-4 text-sm text-muted-foreground">
                    {shippingDetails?.serviceData?.company}
                </div>
            </CardContent>
        </Card>
    );
}
