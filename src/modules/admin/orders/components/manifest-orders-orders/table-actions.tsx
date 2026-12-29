/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { MoreHorizontal, ArrowDownToLine, EyeIcon, FilePenLine } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/ui/use-toast";
import { Order } from "@/api/admin/types";
import { Modal } from "@/components/modal";
import { Input } from "@/components/ui/input";
import { useMutation } from "@tanstack/react-query";
import { adminApi } from "@/api/admin";
import { ApiResponse } from "@/api/common/types";
import { useForm, FormProvider } from "react-hook-form";
import { UpdateStoreOrderPayload } from "@/api/admin/types";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";




interface TableActionsProps {
    data: Order;
    refetch: () => void;
    downloadBulkLabels?: (orders: Order[]) => Promise<void>;
}



export function TableActions({ data, refetch, downloadBulkLabels }: TableActionsProps) {
    const methods = useForm();
    const [open, setOpen] = React.useState(false);
    const [error, setError] = React.useState("");
    const { toast } = useToast();
    const [isUpdateModalOpen, setIsUpdateModalOpen] = React.useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = React.useState(false);
    const [price, setPrice] = React.useState<number | undefined>(data.orderDetails?.userOrderPrice);


    const handleViewOrder = () => {
        setIsViewModalOpen(true);
        setOpen(false);
    };

    const handleUpdateOrder = () => {
        const payload: UpdateStoreOrderPayload = {
          orderId: data.orderDetails.userOrderId,
          price,
          packageDimension: {
            ...data.orderDetails.packageDimension,
            // weight,
          },
          shipments: {
            items: data.orderDetails.shipments.items,
            category: data.orderDetails.shipments.category,
          },
        };
    
        updateOrderMutation.mutate(payload);
      };

    const updateOrderMutation = useMutation({
        mutationFn: (payload: UpdateStoreOrderPayload) => adminApi.UpdateStoreOrder(payload),
        onSuccess: () => {
            toast({
                title: "Success",
                description: "Order updated successfully",
                variant: "primary",
            });
            refetch();
            setIsUpdateModalOpen(false);
        },
        onError: () => {
            toast({
                title: "Error",
                description: "Failed to update order",
                variant: "destructive",
            });
        }
    });

    return (
        <FormProvider {...methods}>
            <DropdownMenu open={open} onOpenChange={setOpen}>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                        <MoreHorizontal />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[200px]">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuGroup>



                        <DropdownMenuItem>
                            <EyeIcon className="mr-2 h-4 w-4" />
                            <Button variant={null} className="px-0" onClick={handleViewOrder}>
                                View Order
                            </Button>
                        </DropdownMenuItem>

                        <DropdownMenuItem>
                            <FilePenLine className="mr-2 h-4 w-4" />
                            <Button variant={null} className="p-0 h-auto" onClick={() => setIsUpdateModalOpen(true)}>
                                Update Price
                            </Button>
                        </DropdownMenuItem>

                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>


            {isUpdateModalOpen && (
                <Modal
                    title="Update Order"
                    modalContent={
                        <div>
                            <p>Update Price</p>
                            <div className="space-y-4 mt-4">
                                <div>
                                    <FormLabel>Price</FormLabel>
                                    <Input
                                        type="number"
                                        placeholder="Price"
                                        value={price}
                                        onChange={(e) => setPrice(Number(e.target.value))}
                                        className="mb-2"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 mt-4">
                                <Button variant="outline" onClick={() => setIsUpdateModalOpen(false)}>
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleUpdateOrder}
                                    disabled={updateOrderMutation.isPending}
                                >
                                    {updateOrderMutation.isPending ? "Updating..." : "Update"}
                                </Button>
                            </div>
                        </div>
                    }
                    content={<></>}
                    open={isUpdateModalOpen}
                    setOpen={setIsUpdateModalOpen}
                />
            )}


            <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
                <DialogContent className="max-w-[800px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-semibold border-b pb-3">Order Details</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-6 py-4">


                        {/* Order Information & Party Information Side by Side */}
                        <div className="grid grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <h3 className="text-base font-semibold border-b pb-2">Order Information</h3>
                                <div className="text-sm space-y-2">
                                    <div className="flex justify-between items-center">
                                        <dt className="text-muted-foreground">Order ID</dt>
                                        <dd className="font-medium">{data?.orderDetails?.userOrderId}</dd>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <dt className="text-muted-foreground">Status</dt>
                                        <dd className="font-medium">{data?.orderDetails?.shipmentStatus}</dd>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <dt className="text-muted-foreground">Order Type</dt>
                                        <dd className="font-medium">{data?.orderDetails?.orderType}</dd>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <h3 className="text-base font-semibold border-b pb-2">Party Information</h3>
                                <div className="text-sm space-y-2">
                                    <div className="flex justify-between items-center">
                                        <dt className="text-muted-foreground">Name</dt>
                                        <dd className="font-medium">{data?.senderDetails?.userName}</dd>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <dt className="text-muted-foreground">Email</dt>
                                        <dd className="font-medium">{data?.senderDetails?.email}</dd>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <dt className="text-muted-foreground">Phone</dt>
                                        <dd className="font-medium">{data?.senderDetails?.phoneNumber}</dd>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <dt className="text-muted-foreground">Address</dt>
                                        <dd className="font-medium text-right">
                                            {data.senderDetails?.address?.street1}<br />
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
                                        <dd className="font-medium">{data.receiverDetails?.name || data.orderDetails.consignee}</dd>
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
                                            {data.receiverDetails?.street2 && <>{data.receiverDetails.street2}<br /></>}
                                            {data.receiverDetails?.city}, {data.receiverDetails?.state}<br />
                                            {data.receiverDetails?.zip}<br />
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
                                        <dd className="font-medium">{data.orderDetails.shipments.category}</dd>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <dt className="text-muted-foreground">Weight</dt>
                                        <dd className="font-medium">{data.orderDetails.packageDimension.weight}g</dd>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <dt className="text-muted-foreground">Dimensions</dt>
                                        <dd className="font-medium">
                                            {data.orderDetails.packageDimension.length} × {data.orderDetails.packageDimension.width} × {data.orderDetails.packageDimension.height} cm
                                        </dd>
                                    </div>
                                    {data.orderDetails.trackingNumber && (
                                        <div className="flex justify-between items-center">
                                            <dt className="text-muted-foreground">Tracking Number</dt>
                                            <dd className="font-medium">{data.orderDetails.trackingNumber}</dd>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="text-sm space-y-2">
                                {/* Add Export Label Button */}
                                {data.orderDetails.labelUrl && (
                                    <div className="flex justify-end">
                                        <Button
                                            onClick={() => {
                                                const link = document.createElement('a');
                                                link.href = data.orderDetails.labelUrl || '';
                                                link.download = `label-${data.orderDetails.userOrderId}.png`;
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
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </FormProvider>
    );
}
