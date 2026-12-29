"use client";

import { MoreHorizontal, TruckIcon, FilePenLine, XIcon } from "lucide-react";
import * as React from "react";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/ui/use-toast";

import { Order } from "@/api/orders/types";
import { Button } from "@/components/ui/button";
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
import ShippingForm from "../shipping-form";
import OrderForm from "@/modules/orders/create/order-form";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogCancel,
    AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { orderApi } from "@/api/orders";

export function TableActions({ order, refetch }: { order: Order; refetch: () => void }) {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [open, setOpen] = React.useState(false);
    const [dialogOpen, setDialogOpen] = React.useState(false);
    const [activeAction, setActiveAction] = React.useState<'ship' | 'update' | null>(null);
    const [showCancelDialog, setShowCancelDialog] = React.useState(false);

    const handleDialogOpen = (action: 'ship' | 'update') => (e: React.MouseEvent) => {
        e.stopPropagation();
        setActiveAction(action);
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        queryClient.invalidateQueries({ queryKey: ['customerOrders'] });
        refetch();
        setDialogOpen(false);
        setOpen(false);
        setActiveAction(null);
    };

    const cancelOrderMutation = useMutation({
        mutationFn: async (orderId: string) => {
            return await orderApi.UserCancelOrder(orderId, { orderId: orderId });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['customerOrders'] });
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
            await cancelOrderMutation.mutateAsync(order.id);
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
                        <DropdownMenuItem onClick={handleDialogOpen('ship')}>
                            <TruckIcon className="mr-2 h-4 w-4" />
                            Ship Now
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuGroup>
                        <DropdownMenuItem onClick={handleDialogOpen('update')}>
                            <FilePenLine className="mr-2 h-4 w-4" />
                            Update Order
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuGroup>
                        <DropdownMenuItem onClick={handleCancelClick}>
                            <XIcon className="mr-2 h-4 w-4" />
                            Cancel Order
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent
                    className="max-w-[95%] xl:max-w-6xl sm:mx-0 rounded-md max-h-[85vh] overflow-y-scroll"
                    onInteractOutside={handleCloseDialog}
                >
                    <DialogHeader>
                        <DialogTitle>
                            {activeAction === 'ship' ? 'Select Courier' : 'Update Order'}
                        </DialogTitle>
                    </DialogHeader>
                    <DialogDescription>
                        {activeAction === 'ship'
                            ? 'Select a courier to ship the order'
                            : 'Update order details'}
                    </DialogDescription>
                    {activeAction === 'ship' ? (
                        <ShippingForm order={order} onSuccess={handleCloseDialog} />
                    ) : (
                        <OrderForm
                            mode="update"
                            existingOrder={order}
                            onSuccess={handleCloseDialog}
                        />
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
