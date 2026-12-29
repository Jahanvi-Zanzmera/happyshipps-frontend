/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { MoreHorizontal, TruckIcon, FilePenLine, XIcon, EyeIcon, ArrowDownToLine } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Order } from "@/api/orders/types";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ShippingForm from "@/modules/customers/orders/components/shipping-form";
import OrderForm from "@/modules/orders/create/order-form";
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
import { useToast } from "@/hooks/ui/use-toast";
import { useMutation } from "@tanstack/react-query";
import { orderApi } from "@/api/orders";
// import { AddressVerificationDialog } from "../address-verification-dialog";

interface TableActionsProps {
    data: Order;
    refetch: () => void;
}

export function TableActions({ data, refetch }: TableActionsProps) {
    const { toast } = useToast();
    const [open, setOpen] = React.useState(false);
    const [dialogOpen, setDialogOpen] = React.useState(false);
    const [activeAction, setActiveAction] = React.useState<'ship' | 'update' | 'view' | null>(null);
    const [showCancelDialog, setShowCancelDialog] = React.useState(false);

    const handleDialogOpen = (action: 'ship' | 'update' | 'view') => {
        setActiveAction(action);
        setDialogOpen(true);
        setOpen(false);
    };

    const handleCloseDialog = () => {
        refetch();
        setDialogOpen(false);
        setActiveAction(null);
    };

    const cancelOrderMutation = useMutation({
        mutationFn: async (orderId: string) => {
            return await orderApi.UserCancelOrder(orderId, { orderId: orderId });
        },
        onSuccess: () => {
            refetch();
            toast({
                title: "Success",
                description: "Order cancelled successfully",
                variant: "primary",
            });
            setShowCancelDialog(false);
        },
        onError: () => {
            toast({
                title: "Error",
                description: "Failed to cancel order. Please try again.",
                variant: "destructive",
            });
        },
    });

    const handleCancelClick = () => {
        setShowCancelDialog(true);
        setOpen(false);
    };

    const handleCancelConfirm = async () => {
        try {
            await cancelOrderMutation.mutateAsync(data.id);
        } catch (error) {
            console.error('Failed to cancel order:', error);
        }
    };

    return (
        <>
            <DropdownMenu open={open} onOpenChange={setOpen}>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                        <MoreHorizontal />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[200px]">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuGroup>
                        <DropdownMenuItem onClick={() => handleDialogOpen('ship')}>
                            <TruckIcon className="mr-2 h-4 w-4" />
                            Ship Now
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDialogOpen('update')}>
                            <FilePenLine className="mr-2 h-4 w-4" />
                            Update Order
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={handleCancelClick}>
                            <XIcon className="mr-2 h-4 w-4" />
                            Cancel Order
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDialogOpen('view')}>
                            <EyeIcon className="mr-2 h-4 w-4" />
                            View Order
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent
                    className="max-w-[95%] xl:max-w-6xl sm:mx-0 rounded-md max-h-[85vh] overflow-y-scroll"
                >
                    <DialogHeader>
                        <DialogTitle>
                            {activeAction === 'ship' && 'Select Courier'}
                            {activeAction === 'update' && 'Update Order'}
                            {activeAction === 'view' && 'Order Details'}
                        </DialogTitle>
                    </DialogHeader>
                    <DialogDescription>
                        {activeAction === 'ship' && 'Select a courier to ship the order'}
                        {activeAction === 'update' && 'Update order details'}
                        {activeAction === 'view' && 'View order information'}
                    </DialogDescription>

                    {activeAction === 'ship' && (
                        <ShippingForm order={data} onSuccess={handleCloseDialog} />
                    )}

                    {activeAction === 'update' && (
                        <OrderForm
                            mode="update"
                            existingOrder={data}
                            prefilledUser={data.senderDetails}
                            userId={data.senderDetails?.id || ''}
                            onSuccess={handleCloseDialog}
                        />
                    )}

                    {activeAction === 'view' && (
                        <div className="grid gap-6 py-4">
                            {/* Order Information & Party Information Side by Side */}
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <h3 className="text-base font-semibold border-b pb-2">Order Information</h3>
                                    <div className="text-sm space-y-2">
                                        <div className="flex justify-between items-center">
                                            <dt className="text-muted-foreground">Order ID</dt>
                                            <dd className="font-medium">{data.id}</dd>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <dt className="text-muted-foreground">Status</dt>
                                            <dd className="font-medium">{data.orderDetails?.shipmentStatus}</dd>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <dt className="text-muted-foreground">Service</dt>
                                            <dd className="font-medium">{data?.orderDetails?.shippingRate?.selectedRate?.service}</dd>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <h3 className="text-base font-semibold border-b pb-2">Party Information</h3>
                                    <div className="text-sm space-y-2">
                                        <div className="flex justify-between items-center">
                                            <dt className="text-muted-foreground">Name</dt>
                                            <dd className="font-medium">{data.senderDetails?.userName}</dd>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <dt className="text-muted-foreground">Email</dt>
                                            <dd className="font-medium">{data.senderDetails?.email}</dd>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <dt className="text-muted-foreground">Phone</dt>
                                            <dd className="font-medium">{data.senderDetails?.phoneNumber}</dd>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <dt className="text-muted-foreground">Address</dt>
                                            <dd className="font-medium text-right">
                                                {data.senderDetails?.address?.street1}&nbsp;
                                                {data.senderDetails?.address?.street2 && <>{data.senderDetails.address.street2} <br /></>}
                                                {data.senderDetails?.address?.city}, {data.senderDetails?.address?.state} <br />
                                                {data.senderDetails?.address?.zip} <br />
                                                {data.senderDetails?.address?.country}
                                            </dd>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Consignee & Package Details Side by Side */}
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <h3 className="text-base font-semibold border-b pb-2">Consignee Information</h3>
                                    <div className="text-sm space-y-2">
                                        <div className="flex justify-between items-center">
                                            <dt className="text-muted-foreground">Name</dt>
                                            <dd className="font-medium">{data.receiverDetails?.name}</dd>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <dt className="text-muted-foreground">Email</dt>
                                            <dd className="font-medium">{data.receiverDetails?.email}</dd>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <dt className="text-muted-foreground">Phone</dt>
                                            <dd className="font-medium">{data.receiverDetails?.phone}</dd>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <dt className="text-muted-foreground">Address</dt>
                                            <dd className="font-medium text-right">
                                                {data.receiverDetails?.street1}<br />
                                                {data.receiverDetails?.street2 && <>{data.receiverDetails.street2} <br /></>}
                                                {data.receiverDetails?.city}, {data.receiverDetails?.state} <br />
                                                {data.receiverDetails?.zip} <br />
                                                {data.receiverDetails?.country}
                                            </dd>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <h3 className="text-base font-semibold border-b pb-2">Package Details</h3>
                                    <div className="text-sm space-y-2">
                                        <div className="flex justify-between items-center">
                                            <dt className="text-muted-foreground">Items</dt>
                                            <dd className="font-medium">
                                                {data.orderDetails?.shipments?.items?.length
                                                    ? data.orderDetails?.shipments?.items?.join(', ')
                                                    : data.orderDetails?.shipments?.category}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <dt className="text-muted-foreground">Category</dt>
                                            <dd className="font-medium">{data.orderDetails?.shipments?.category}</dd>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <dt className="text-muted-foreground">Quantity</dt>
                                            <dd className="font-medium">{data.orderDetails?.shipments?.quantity}</dd>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <dt className="text-muted-foreground">Weight</dt>
                                            <dd className="font-medium">{data.orderDetails?.packageDimension?.weight}g</dd>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <dt className="text-muted-foreground">Dimensions</dt>
                                            <dd className="font-medium">
                                                {data.orderDetails?.packageDimension?.length} × {data.orderDetails?.packageDimension?.width} × {data.orderDetails?.packageDimension?.height} cm
                                            </dd>
                                        </div>
                                        {data.orderDetails?.trackingNumber && (
                                            <div className="flex justify-between items-center">
                                                <dt className="text-muted-foreground">Tracking Number</dt>
                                                <dd className="font-medium">{data.orderDetails.trackingNumber}</dd>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {data.orderDetails.labelUrl && (
                                <div className="flex justify-end mt-4">
                                    <Button
                                        onClick={() => {
                                            const link = document.createElement('a');
                                            link.href = data.orderDetails.labelUrl || '';
                                            link.download = `label-${data.orderDetails.orderId}.png`;
                                            document.body.appendChild(link);
                                            link.click();
                                            document.body.removeChild(link);

                                            toast({
                                                title: "Success",
                                                description: "Label downloaded successfully",
                                                variant: "primary",
                                            });
                                        }}
                                        className="flex items-center gap-2"
                                    >
                                        <ArrowDownToLine className="h-4 w-4" />
                                        Export Label
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Cancel Order</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to cancel this order? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>No, keep it</AlertDialogCancel>
                        <AlertDialogAction onClick={handleCancelConfirm}>
                            Yes, cancel order
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}