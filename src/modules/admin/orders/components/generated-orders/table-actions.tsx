/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { MoreHorizontal, ArrowDownToLine, FilePenLine, XIcon, EyeIcon } from "lucide-react";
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
import NProgress from "nprogress";
import { useToast } from "@/hooks/ui/use-toast";
import { MergeLabelsPayload, Order, TrackingResponse, UpdateTrackingIdPayload, UpdateStoreOrderPayload } from "@/api/admin/types";
import { Modal } from "@/components/modal";
import { Input } from "@/components/ui/input";
import { useMutation } from "@tanstack/react-query";
import { adminApi } from "@/api/admin";
import { ApiResponse } from "@/api/common/types";
import { useForm, FormProvider } from "react-hook-form";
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


async function downloadAndMergePDFs(pdfUrls: string[]): Promise<{ success: boolean; error?: string }> {
  try {
    NProgress.start();

    const payload: MergeLabelsPayload = {
      urls: pdfUrls
    };

    const response = await adminApi.MergeLabels(payload);

    if (!response) {
      console.error('Invalid response:', response);
      throw new Error('Failed to merge PDFs');
    }

    const link = document.createElement('a');
    link.href = response.mergedPdfUrl;
    link.download = 'merged_labels.pdf';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return { success: true };
  } catch (error) {
    console.error('Full error details:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to merge and download PDFs'
    };
  } finally {
    NProgress.done();
  }
}


interface TableActionsProps {
  data: Order;
  refetch: () => void;
  downloadBulkLabels?: (orders: Order[]) => Promise<void>;
}

const updateTrackingSchema = z.object({
  trackingNumber: z.string().min(1, "Tracking number is required"),
  address: z.object({
    name: z.string().min(1, "Name is required"),
    phone: z.string().min(1, "Phone number is required"),
    email: z.string().min(1, "Email is required"),
    street1: z.string().min(1, "Street address is required"),
    street2: z.string().optional(),
    city: z.string().min(1, "City is required"),
    state: z.string().min(1, "State is required"),
    zip: z.string().min(1, "ZIP code is required"),
    country: z.string().min(1, "Country is required"),
  })
});

export function TableActions({ data, refetch, downloadBulkLabels }: TableActionsProps) {
  const methods = useForm();
  const [open, setOpen] = React.useState(false);
  const [isTrackingModalOpen, setIsTrackingModalOpen] = React.useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = React.useState(false);
  const [trackingId, setTrackingId] = React.useState(data.orderDetails.trackingNumber || '');
  const [weight, setWeight] = React.useState<number | undefined>(data.orderDetails?.packageDimension?.weight);
  const [price, setPrice] = React.useState<number | undefined>(data.orderDetails?.userOrderPrice);
  const [error, setError] = React.useState("");
  const { toast } = useToast();
  const [showCancelDialog, setShowCancelDialog] = React.useState(false);
  const [addressFields, setAddressFields] = React.useState({
    name: data.receiverDetails?.name || '',
    phone: data.receiverDetails?.phone || '',
    email: data.receiverDetails?.email || '',
    street1: data.receiverDetails?.street1 || '',
    street2: data.receiverDetails?.street2 || '',
    city: data.receiverDetails?.city || '',
    state: data.receiverDetails?.state || '',
    zip: data.receiverDetails?.zip || '',
    country: data.receiverDetails?.country || '',
  });
  const [isViewModalOpen, setIsViewModalOpen] = React.useState(false);

  const form = useForm<z.infer<typeof updateTrackingSchema>>({
    resolver: zodResolver(updateTrackingSchema),
    defaultValues: {
      trackingNumber: data.orderDetails.trackingNumber || '',
      address: {
        name: data.receiverDetails?.name || '',
        phone: data.receiverDetails?.phone || '',
        email: data.receiverDetails?.email || '',
        street1: data.receiverDetails?.street1 || '',
        street2: data.receiverDetails?.street2 || '',
        city: data.receiverDetails?.city || '',
        state: data.receiverDetails?.state || '',
        zip: data.receiverDetails?.zip || '',
        country: data.receiverDetails?.country || '',
      }
    }
  });

  const handleUpdateOrder = () => {
    const payload: UpdateStoreOrderPayload = {
      orderId: data.orderDetails.userOrderId,
      price,
      packageDimension: {
        ...data.orderDetails.packageDimension,
        weight,
      },
      shipments: {
        items: data.orderDetails.shipments.items,
        category: data.orderDetails.shipments.category,
      },
    };

    updateOrderMutation.mutate(payload);
  };

  const downloadLabel = async () => {
    if (data.orderDetails.orderType === "MANUAL") {
      toast({
        title: "Cannot Download Label",
        description: "Label download is not available for manual orders.",
        variant: "destructive",
      });
      return;
    }

    const labelUrl = data.orderDetails.orderData.shipments[0].postageLabel.labelUrl;
    if (labelUrl) {
      try {
        NProgress.start();

        // Use the MergeLabels API with a single URL
        const payload: MergeLabelsPayload = {
          urls: [labelUrl]
        };

        const response = await adminApi.MergeLabels(payload);

        if (!response || !response.mergedPdfUrl) {
          throw new Error('Failed to get merged PDF URL');
        }

        // Create download link
        const link = document.createElement('a');
        link.href = response.mergedPdfUrl;
        link.download = `shipping-label-${data.orderDetails.userOrderId}.pdf`; // Note: This will be PDF format
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast({
          title: "Success",
          description: "Label Downloaded Successfully!",
          variant: "primary",
        });
      } catch (error) {
        console.error('Error downloading label:', error);
        toast({
          title: "Error",
          description: "Failed to download label",
          variant: "destructive",
        });
      } finally {
        NProgress.done();
      }
    }
  }

  const UpdateTrackingId = () => {
    setIsTrackingModalOpen(true);
    setOpen(false);
  };

  const handleTrackingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setTrackingId(value);
    setError(value.length <= 0 ? "Tracking Id must not be empty" : "");
  };

  const handleTrackingCancel = () => {
    setTrackingId("");
    setError("");
    setIsTrackingModalOpen(false);
  };

  const handleAddressChange = (field: string, value: string) => {
    setAddressFields(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const onSubmit = async (formData: z.infer<typeof updateTrackingSchema>) => {
    try {
      const trackingPayload: UpdateTrackingIdPayload = {
        trackingNumber: formData.trackingNumber,
        address: formData.address
      };
      await trackingMutation.mutateAsync(trackingPayload);
    } catch (error) {
      console.error('Error updating tracking:', error);
    }
  };

  const trackingMutation = useMutation({
    mutationFn: (payload: UpdateTrackingIdPayload) =>
      adminApi.UpdateTrackingId(data.orderDetails.userOrderId, payload),
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Tracking ID and Address Updated Successfully",
        variant: "primary",
      });
      refetch();
      setIsTrackingModalOpen(false);
    },
    onMutate: () => NProgress.start(),
    onSettled: () => NProgress.done(),
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || "An error occurred. Please try again.";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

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

  const cancelOrderMutation = useMutation({
    mutationFn: async (orderId: string) => {
      return await adminApi.AdminCancelOrder(orderId, { orderId: orderId });
      // return await orderApi.UserCancelOrder(orderId, { orderId: orderId });
    },
    onSuccess: () => {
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
    setOpen(false);
  };

  const handleCancelConfirm = async () => {
    try {
      await cancelOrderMutation.mutateAsync(data.orderDetails.userOrderId);
      setShowCancelDialog(false);
    } catch (error) {
      console.error('Failed to cancel order:', error);
    }
  };

  const handleViewOrder = () => {
    setIsViewModalOpen(true);
    setOpen(false);
  };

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
              <ArrowDownToLine className="mr-2 h-4 w-4" />
              <Button variant={null} className="p-0 h-auto" onClick={downloadLabel}>
                Download Label
              </Button>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <FilePenLine className="mr-2 h-4 w-4" />
              <Button variant={null} className="p-0 h-auto" onClick={UpdateTrackingId}>
                Update Tracking Id
              </Button>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <FilePenLine className="mr-2 h-4 w-4" />
              <Button variant={null} className="p-0 h-auto" onClick={() => setIsUpdateModalOpen(true)}>
                Update Price & Weight
              </Button>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <EyeIcon className="mr-2 h-4 w-4" />
              <Button variant={null} className="px-0" onClick={handleViewOrder}>
                View Order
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
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      {isTrackingModalOpen && (
        <Dialog open={isTrackingModalOpen} onOpenChange={setIsTrackingModalOpen}>
          <DialogContent className="sm:max-w-[950px] p-0 overflow-hidden">
            <div className="p-6">
              <DialogHeader className="pb-2">
                <DialogTitle className="text-lg font-semibold leading-none tracking-tight">
                  Update Tracking ID & Address
                </DialogTitle>
              </DialogHeader>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
                  <div className="mb-4 space-y-3 text-sm">
                    <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-slate-600">Party Name:</p>
                        <p>{data.senderDetails?.userName}</p>
                      </div>
                      <div>
                        <p className="font-semibold text-slate-600">Email</p>
                        <p>{data.senderDetails?.email}</p>
                      </div>
                      <div>
                        <p className="font-semibold text-slate-600">Phone Number:</p>
                        <p>{data.senderDetails?.phoneNumber}</p>
                      </div>
                      <div>
                        <p className="font-semibold text-slate-600">Item Name:</p>
                        <p>{data.orderDetails?.shipments?.items?.join(", ") || data.orderDetails?.shipments?.category}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="trackingNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tracking Number</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="Enter tracking number" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="space-y-3">
                      <h3 className="font-medium">Address Details</h3>
                      <div className="grid grid-cols-2 gap-3">
                        <FormField
                          control={form.control}
                          name="address.name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Name</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Full Name" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="address.phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phone</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Phone Number" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="address.email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Email Address" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="address.street1"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Street 1</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Street Address" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="address.street2"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Street 2 (Optional)</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Apartment, suite, etc." />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="address.city"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>City</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="City" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="address.state"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>State</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="State" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="address.zip"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>ZIP Code</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="ZIP Code" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="address.country"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Country</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Country" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 mt-6 pt-4 border-t">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsTrackingModalOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={trackingMutation.isPending}
                    >
                      {trackingMutation.isPending ? "Processing..." : "Update"}
                    </Button>
                  </div>
                </form>
              </Form>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {isUpdateModalOpen && (
        <Modal
          title="Update Order"
          modalContent={
            <div>
              <p>Update order details</p>
              <div className="space-y-4 mt-4">
                <div>
                  <FormLabel>Weight (g)</FormLabel>
                  <Input
                    type="number"
                    placeholder="Weight"
                    value={weight}
                    onChange={(e) => setWeight(Number(e.target.value))}
                    className="mb-2"
                    required
                  />
                </div>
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
                    <dd className="font-medium">{data.orderDetails.userOrderId}</dd>
                  </div>
                  <div className="flex justify-between items-center">
                    <dt className="text-muted-foreground">Status</dt>
                    <dd className="font-medium">{data.orderDetails.shipmentStatus}</dd>
                  </div>
                  <div className="flex justify-between items-center">
                    <dt className="text-muted-foreground">Order Type</dt>
                    <dd className="font-medium">{data.orderDetails.orderType}</dd>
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
                    <dd className="font-medium">{data.orderDetails?.shipments?.category}</dd>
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
                      <dd className="font-medium">{data.orderDetails?.trackingNumber}</dd>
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

// Export the helper function to be used in OrderTable
export { downloadAndMergePDFs };
