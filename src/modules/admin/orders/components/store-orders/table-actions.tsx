/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { MoreHorizontal, TruckIcon, FilePenLine, XIcon, EyeIcon, ArrowDownToLine } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";;
import { Order } from "@/api/orders/types";
import { z } from 'zod';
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  Item,
  MultiSelect,
} from "@/components/composed/select/multi-select/multi-select";
import { useUpdateOrderMutation } from "../../hooks/use-order-mutations";
import { useQuery, useMutation } from "@tanstack/react-query";
import { adminApi } from "@/api/admin";
import { orderApi } from "@/api/orders";
import { useToast } from "@/hooks/ui/use-toast";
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
import { AddressVerificationDialog } from "../address-verification-dialog";

interface TableActionsProps {
  data: Order;
  refetch: () => void;
}

export function TableActions({ data, refetch }: TableActionsProps) {
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [isShipNowModalOpen, setIsShipNowModalOpen] = React.useState(false);
  const [isUpdateNowModalOpen, setIsUpdateNowModalOpen] = React.useState(false);
  const [showCancelDialog, setShowCancelDialog] = React.useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = React.useState(false);
  const [showAddressVerification, setShowAddressVerification] = React.useState(false);

  const initialValues = {
    items: data.orderDetails?.shipments?.items || [],
    category: data.orderDetails?.shipments?.category || "",
    setSelectedCategory: [],
    packageDimension: {
      length: data.orderDetails?.packageDimension?.length || 0,
      width: data.orderDetails?.packageDimension?.width || 0,
      height: data.orderDetails?.packageDimension?.height || 0,
      weight: data.orderDetails?.packageDimension?.weight || 0,
    }
  }

  const updateStoreOrderMutation = useUpdateOrderMutation(() => {
    refetch && refetch();
  });

  const [selectedCategory, setSelectedCategory] = React.useState<string | null>(
    data.orderDetails?.shipments?.category || null
  );

  const createOrderSchema = z.object({
    items: z.array(z.string()).optional().default([]),
    category: z.string().min(1, 'Category is required').default(''),
    packageDimension: z.object({
      length: z.number().min(0, 'Length must be positive'),
      width: z.number().min(0, 'Width must be positive'),
      height: z.number().min(0, 'Height must be positive'),
      weight: z.number().min(0, 'Weight must be positive'),
    }),
  });

  const form = useForm({
    resolver: zodResolver(createOrderSchema),
    defaultValues: initialValues,
  });

  const handleOpenShipModal = () => {
    setShowAddressVerification(true);
    setOpen(false);
  }
  const handleOpenUpdateModal = () => {
    setIsUpdateNowModalOpen(!isUpdateNowModalOpen)
  }

  const onSubmit = async (formData: any) => {
    const payload = {
      orderId: data.id,
      shipments: {
        items: formData.items,
        category: formData.category
      },
      packageDimension: formData.packageDimension
    }
    await updateStoreOrderMutation.mutateAsync(payload);
  };

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await adminApi.getCategory();
      return response || [];
    },
  });

  const getItemsForCategory = (selectedCat: string | null) => {
    if (!selectedCat || !Array.isArray(categoriesData)) return [];

    const selectedCategory = categoriesData.find(cat => cat.category === selectedCat);

    if (selectedCategory?.items?.length) {
      return selectedCategory.items.map((item: any) => ({
        label: item,
        value: item
      }));
    }

    return [];
  };

  const categoryHasItems = (selectedCat: string | null) => {
    if (!selectedCat || !Array.isArray(categoriesData)) return false;

    const category = categoriesData.find(cat => cat.category === selectedCat);
    return Boolean(category?.items?.length);
  };

  const cancelOrderMutation = useMutation({
    mutationFn: async (orderId: string) => {
      return await orderApi.UserCancelOrder(orderId, { orderId: orderId });
    },
    onSuccess: () => {
      setIsUpdateNowModalOpen(false);
      refetch();
      toast({
        title: "Success",
        description: "Order cancelled successfully",
        variant: "primary",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: "Failed to cancel order. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleCancelClick = () => {
    setShowCancelDialog(true);
    setOpen(false); // Close dropdown
  };

  const handleCancelConfirm = async () => {
    try {
      await cancelOrderMutation.mutateAsync(data.id);
      setShowCancelDialog(false);
    } catch (error) {
      console.error('Failed to cancel order:', error);
    }
  };

  const handleViewOrder = () => {
    setIsViewModalOpen(true);
    setOpen(false); // Close dropdown
  };

  const handleAddressConfirm = (selectedAddress: any) => {
    setShowAddressVerification(false);
    setIsShipNowModalOpen(true);
    data.receiverDetails = selectedAddress;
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
            <DropdownMenuItem>
              <TruckIcon className="mr-2 h-4 w-4" />
              <Button variant={null} className="px-0" onClick={handleOpenShipModal}>
                Ship Now
              </Button>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <XIcon className="mr-2 h-4 w-4" />
              <Button
                variant={null}
                className="px-0"
                onClick={handleCancelClick}
                disabled={cancelOrderMutation.isPending}
              >
                {cancelOrderMutation.isPending ? "Canceling..." : "Cancel Order"}
              </Button>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <FilePenLine className="mr-2 h-4 w-4" />
              <Button variant={null} className="p-0 h-auto" onClick={handleOpenUpdateModal}>
                Update Order
              </Button>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <EyeIcon className="mr-2 h-4 w-4" />
              <Button variant={null} className="px-0" onClick={handleViewOrder}>
                View Order
              </Button>
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <AddressVerificationDialog
        isOpen={showAddressVerification}
        onClose={() => setShowAddressVerification(false)}
        onConfirm={handleAddressConfirm}
        originalAddress={data.receiverDetails}
        orderId={data.id}
      />

      <Dialog open={isShipNowModalOpen} onOpenChange={setIsShipNowModalOpen}>
        <DialogContent
          className="max-w-[95%] xl:max-w-6xl sm:mx-0 rounded-md max-h-[85vh] overflow-y-scroll"
          onInteractOutside={handleOpenShipModal}
        >
          <DialogHeader>
            <DialogTitle>Select Courier</DialogTitle>
          </DialogHeader>
          <DialogDescription>
            Select a courier to ship the order
          </DialogDescription>
          <ShippingForm order={data} />
        </DialogContent>
      </Dialog>

      <Dialog open={isUpdateNowModalOpen} onOpenChange={setIsUpdateNowModalOpen}>
        <DialogContent
          className="max-w-[95%] xl:max-w-6xl sm:mx-0 rounded-md max-h-[85vh] overflow-y-scroll"
          onInteractOutside={handleOpenUpdateModal}
        >
          <DialogHeader>
            <DialogTitle>Update Order</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem className="col-span-1 sm:col-span-3">
                    <FormLabel>Category</FormLabel>
                    <FormControl>
                      <Select
                        onValueChange={(value) => {
                          field.onChange(value);
                          setSelectedCategory(value);
                          form.setValue("items", []);
                        }}
                        defaultValue={field.value}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.isArray(categoriesData) && categoriesData.map((cat) => (
                            <SelectItem
                              key={cat.category}
                              value={cat.category}
                            >
                              {cat.category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="items"
                render={({ field }) => (
                  <FormItem className="col-span-1 sm:col-span-3">
                    <FormLabel>Items</FormLabel>
                    <FormControl>
                      <MultiSelect
                        items={getItemsForCategory(selectedCategory)}
                        selected={getItemsForCategory(selectedCategory).filter((item: any) =>
                          (field.value as string[])?.includes(item.value)
                        )}
                        onChange={(items: Item[]) =>
                          field.onChange(items.map((item) => item.value))
                        }
                        placeholder={
                          selectedCategory
                            ? categoryHasItems(selectedCategory)
                              ? "Select items"
                              : "No items available for this category"
                            : "Select a category first"
                        }
                        disabled={!categoryHasItems(selectedCategory)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4 mt-4">
                <FormField
                  control={form.control}
                  name="packageDimension.length"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Length (cm)</FormLabel>
                      <FormControl>
                        <input
                          type="number"
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          {...field}
                          onChange={e => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="packageDimension.width"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Width (cm)</FormLabel>
                      <FormControl>
                        <input
                          type="number"
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          {...field}
                          onChange={e => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="packageDimension.height"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Height (cm)</FormLabel>
                      <FormControl>
                        <input
                          type="number"
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          {...field}
                          onChange={e => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="packageDimension.weight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Weight (g)</FormLabel>
                      <FormControl>
                        <input
                          type="number"
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          {...field}
                          onChange={e => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="flex justify-end py-4 pr-4 sm:pt-4">
                <Button type="submit">Update Order</Button>
              </div>
            </form>
          </Form>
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
                    <dt className="text-muted-foreground ">Address</dt>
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
                  <div className="flex justify-between items-center ">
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
            <div className="space-y-3">
              <div className="text-sm space-y-2">
                {/* Add Export Label Button */}
                {data.orderDetails.labelUrl && (
                  <div className="flex justify-end">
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
            </div>

          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}