/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { MoreHorizontal, ArrowDownToLine, IndianRupee, FileText } from "lucide-react";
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
import { Bill, BillingData } from "@/api/users/types";
import { AdjustBillPaymentPayload } from "@/api/admin/types";

import NProgress from "nprogress";
import Modal from "@/components/modal/modal";
import { Input } from "@/components/ui/input";
import { adminApi } from "@/api/admin";
import { useMutation } from "@tanstack/react-query";
import dynamic from 'next/dynamic';
import { BlobProvider, pdf } from '@react-pdf/renderer';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { formatDate } from "@/lib/date-helper";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

// First, modify the dynamic import with proper loading fallback
const InvoicePDF = dynamic(() =>
    import('@/components/pdf/invoice-pdf').then(mod => mod.InvoicePDF), {
    ssr: false,
    loading: () => <span>Loading...</span>
});

// Add the import
const BillSummaryPDF = dynamic(() =>
    import('@/components/pdf/bill-summary-pdf').then(mod => mod.BillSummaryPDF), {
    ssr: false,
    loading: () => null
});

interface TableActionsProps {
    data: BillingData;
    role?: 'ADMIN' | 'CUSTOMER';
}

// Add this helper function at the top of the file
const transformBillingDataToBill = (data: BillingData): Bill => {
    return {
        billingPeriod: {
            from: data.billingPeriod?.from || new Date().toISOString(),
            to: data.billingPeriod?.to || new Date().toISOString()
        },
        billId: data.billId || '',
        billingDate: data.billingDate || new Date().toISOString(),
        dueDate: data.dueDate || new Date().toISOString(),
        billedFrom: {
            userId: data.billedFrom?.userId || '',
            userName: data.billedFrom?.userName || '',
            email: data.billedFrom?.email || '',
            phoneNumber: data.billedFrom?.phoneNumber || '',
            street1: data.billedFrom?.street1 || '',
            street2: data.billedFrom?.street2 || '',
            city: data.billedFrom?.city || '',
            state: data.billedFrom?.state || '',
            zip: data.billedFrom?.zip || '',
            country: data.billedFrom?.country || ''
        },
        billedTo: {
            userId: data.billedTo?.userId || '',
            userName: data.billedTo?.userName || '',
            email: data.billedTo?.email || '',
            phoneNumber: data.billedTo?.phoneNumber || '',
            address: {
                name: data.billedTo?.address?.name || '',
                street1: data.billedTo?.address?.street1 || '',
                street2: data.billedTo?.address?.street2 || '',
                city: data.billedTo?.address?.city || '',
                state: data.billedTo?.address?.state || '',
                zip: data.billedTo?.address?.zip || '',
                country: data.billedTo?.address?.country || ''
            }
        },
        orders: data.orders?.map(order => ({
            orderId: order.orderId || '',
            orderDate: order.orderDate || new Date().toISOString(),
            trackingNumber: order.trackingNumber || '',
            category: order.category || '',
            quantity: order.quantity || 0,
            serviceName: order.serviceName || '',
            consignee: order.consignee || '',
            country: order.country || '',
            carrier: order.carrier || '',
            billableWeight: order.billableWeight || 0,
            discrepancyCharge: order.discrepancyCharge || 0,
            signatureCharge: order.signatureCharge || 0,
            amount: order.amount || 0,
            totalFreightCharge: order.totalFreightCharge || 0
        })) || [],
        totalAmount: data.totalAmount || 0,
        totalFreightCharge: data.totalFreightCharge || 0,
        payableAmount: data.payableAmount || 0,
        status: data.status || 'UNPAID',
        amountReceived: data.amountReceived || 0,
        pendingAmount: data.pendingAmount || 0,
        pageInfo: {
            currentPage: 1,
            totalPages: 1,
            totalOrders: data.orders?.length || 0
        }
    };
};

class PDFErrorBoundary extends React.Component<{ children: React.ReactNode }> {
    state = { hasError: false };

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    render() {
        if (this.state.hasError) {
            return (
                <Button
                    variant={null}
                    className="p-0 h-auto"
                    disabled={true}
                >
                    Failed to load
                </Button>
            );
        }

        return this.props.children;
    }
}

export function TableActions({ data, refetch, role = 'CUSTOMER' }: TableActionsProps & { refetch: () => void }) {
    const [open, setOpen] = React.useState(false);
    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [isBillDetailsOpen, setIsBillDetailsOpen] = React.useState(false);
    const [amount, setAmount] = React.useState("");
    const [amountReceivedDate, setAmountReceivedDate] = React.useState(format(new Date(), "yyyy-MM-dd"));
    const [paymentMode, setPaymentMode] = React.useState("cash");
    const [error, setError] = React.useState("");
    const { toast } = useToast();
    const [isGeneratingPDF, setIsGeneratingPDF] = React.useState(false);

    const mutation = useMutation({
        mutationFn: (payload: AdjustBillPaymentPayload) => adminApi.adjustBillPayment(payload),
        onMutate: () => NProgress.start(),
        onSettled: () => NProgress.done(),
        onError: (error: any) => {
            if (error.response?.data?.data?.billStatus === "PAID") {
                toast({
                    title: "Bill Already Paid",
                    description: "This bill is already fully paid",
                    variant: "primary",
                });
            } else {
                const errorMessage = error.response?.data?.message || "Failed to adjust amount";
                toast({
                    title: "Error",
                    description: errorMessage,
                    variant: "destructive",
                });
            }
            setAmount("");
            setIsModalOpen(false);
        },
        onSuccess: () => {
            refetch();

            toast({
                title: "Success",
                description: "Amount adjusted successfully!",
                variant: "primary",
            });
            setIsModalOpen(false);
            setAmount("");
            setError("");
        },
    });

    const isPaid = data.status === "PAID";

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setAmount(value);

        if (value && parseFloat(value) <= 0) {
            setError("Amount must be greater than 0");
        } else {
            setError("");
        }
    };

    const handleApprove = async () => {
        if (!amount || !data.billId || !data.billedTo?.userId) {
            toast({
                title: "Error",
                description: "Missing required information",
                variant: "destructive",
            });
            return;
        }

        const payload: AdjustBillPaymentPayload = {
            userId: data.billedTo.userId,
            amountReceived: parseFloat(amount),
            billId: data.billId,
            amountReceivedDate: new Date(amountReceivedDate),
            paymentMode: paymentMode
        };

        try {
            await mutation.mutateAsync(payload);
        } catch (err) {
            console.error("Mutation error:", err);
        }
    };

    const handleCancel = () => {
        setAmount("");
        setError("");
        setAmountReceivedDate(format(new Date(), "yyyy-MM-dd"));
        setPaymentMode("cash");
        setIsModalOpen(false);
    };

    const downloadBillSummary = async () => {
        try {
            setIsGeneratingPDF(true);
            NProgress.start();

            // Transform and validate the data first
            const transformedBill = transformBillingDataToBill(data);

            // Split orders into chunks of 10 for better performance
            const chunkSize = 10;
            const totalOrders = transformedBill.orders.length;
            const numberOfChunks = Math.ceil(totalOrders / chunkSize);

            // Create bills array with chunked orders but maintain total amounts
            const bills = Array.from({ length: numberOfChunks }, (_, index) => {
                const start = index * chunkSize;
                const end = Math.min(start + chunkSize, totalOrders);

                return {
                    ...transformedBill,
                    orders: transformedBill.orders.slice(start, end),
                    billId: transformedBill.billId,
                    pageInfo: {
                        currentPage: index + 1,
                        totalPages: numberOfChunks,
                        totalOrders: totalOrders
                    },
                    // Maintain the total amounts from the original bill
                    totalAmount: transformedBill.totalAmount,
                    totalFreightCharge: transformedBill.totalFreightCharge,
                    payableAmount: transformedBill.payableAmount
                };
            });

            // Create the PDF with chunked data
            const PDFComponent = (await import('@/components/pdf/bill-summary-pdf')).BillSummaryPDF;
            const blob = await pdf(
                <PDFComponent data={{ bills, pageInfo: transformedBill.pageInfo }} />
            ).toBlob();

            // Create download link
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `bill-summary-${transformedBill.billId}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            toast({
                title: "Success",
                description: "Bill Summary Downloaded Successfully!",
                variant: "primary",
            });
        } catch (error) {
            console.error('PDF generation error:', error);
            toast({
                title: "Error",
                description: "Failed to generate PDF. Please ensure all required data is present.",
                variant: "destructive",
            });
        } finally {
            setIsGeneratingPDF(false);
            NProgress.done();
        }
    };

    const handleDownloadLedger = async () => {
        try {
            setIsGeneratingPDF(true);
            NProgress.start();

            // Transform and validate the data first
            const transformedBill = transformBillingDataToBill(data);

            // Split orders into chunks of 10 for better performance
            const chunkSize = 10;
            const totalOrders = transformedBill.orders.length;
            const numberOfChunks = Math.ceil(totalOrders / chunkSize);

            // Create bills array with chunked orders but maintain total amounts
            const bills = Array.from({ length: numberOfChunks }, (_, index) => {
                const start = index * chunkSize;
                const end = Math.min(start + chunkSize, totalOrders);

                return {
                    ...transformedBill,
                    orders: transformedBill.orders.slice(start, end),
                    billId: transformedBill.billId,
                    pageInfo: {
                        currentPage: index + 1,
                        totalPages: numberOfChunks,
                        totalOrders: totalOrders
                    },
                    // Maintain the total amounts from the original bill
                    totalAmount: transformedBill.totalAmount,
                    totalFreightCharge: transformedBill.totalFreightCharge,
                    payableAmount: transformedBill.payableAmount
                };
            });

            // Create the PDF with chunked data
            const PDFComponent = (await import('@/components/pdf/invoice-pdf')).InvoicePDF;
            const blob = await pdf(
                <PDFComponent data={{ bills, pageInfo: transformedBill.pageInfo }} />
            ).toBlob();

            // Create download link
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `ledger-${transformedBill.billId}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            toast({
                title: "Success",
                description: "Ledger Downloaded Successfully!",
                variant: "primary",
            });
        } catch (error) {
            console.error('PDF generation error:', error);
            toast({
                title: "Error",
                description: "Failed to generate PDF. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsGeneratingPDF(false);
            NProgress.done();
        }
    };

    const adjustAmount = () => {
        setIsModalOpen(true);
        setOpen(false);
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
                            <FileText className="mr-2 h-4 w-4" />
                            <Button
                                variant={null}
                                className="p-0 h-auto"
                                onClick={() => setIsBillDetailsOpen(true)}
                            >
                                View Bill Details
                            </Button>
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                            <ArrowDownToLine className="mr-2 h-4 w-4" />
                            <Button
                                variant={null}
                                className="p-0 h-auto"
                                onClick={downloadBillSummary}
                            >
                                Download Bill Summary
                            </Button>
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                            <ArrowDownToLine className="mr-2 h-4 w-4" />
                            <Button
                                variant={null}
                                className="p-0 h-auto"
                                onClick={handleDownloadLedger}
                                disabled={isGeneratingPDF}
                            >
                                {isGeneratingPDF ? 'Generating...' : 'Download Ledger'}
                            </Button>
                        </DropdownMenuItem>
                        {role === 'ADMIN' && (
                            <DropdownMenuItem disabled={isPaid}>
                                <IndianRupee className="mr-2 h-4 w-4" />
                                <Button
                                    variant={null}
                                    className="p-0 h-auto"
                                    onClick={adjustAmount}
                                    disabled={isPaid}
                                >
                                    {isPaid ? "Bill Fully Paid" : "Adjust Amount"}
                                </Button>
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>

            {isModalOpen && (
                <Modal
                    title="Adjust Amount"
                    modalContent={
                        <div>
                            <p>Please enter the amount you want to adjust for Bill ID: {data.billId}</p>
                            <div className="mt-4">
                                <div className="mb-2 text-sm text-muted-foreground">
                                    Pending Amount: ₹{data.pendingAmount}
                                </div>
                                <Input
                                    type="number"
                                    placeholder="Amount: ₹0.00"
                                    value={amount}
                                    onChange={handleChange}
                                    className="mb-2"
                                    required
                                    max={data.pendingAmount}
                                />
                                {error && <p className="text-red-500 text-sm">{error}</p>}

                                <div className="mb-2">
                                    <label className="block text-sm text-muted-foreground mb-1">
                                        Payment Date
                                    </label>
                                    <Input
                                        type="date"
                                        value={amountReceivedDate}
                                        onChange={(e) => setAmountReceivedDate(e.target.value)}
                                        className="mb-2"
                                        required
                                    />
                                </div>

                                <div className="mb-2">
                                    <label className="block text-sm text-muted-foreground mb-1">
                                        Payment Mode
                                    </label>
                                    <Select
                                        value={paymentMode}
                                        onValueChange={setPaymentMode}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select payment mode" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="cash">Cash</SelectItem>
                                            <SelectItem value="bank">Bank</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 mt-4">
                                <Button variant="outline" onClick={handleCancel}>
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleApprove}
                                    disabled={!amount || error !== "" || mutation.isPending || parseFloat(amount) > data.pendingAmount}
                                >
                                    {mutation.isPending ? "Processing..." : "Approve"}
                                </Button>
                            </div>
                        </div>
                    }
                    content={<></>}
                    open={isModalOpen}
                    setOpen={setIsModalOpen}
                    classes={{
                        card: "",
                        cardContent: "",
                        cardHeader: ""
                    }}
                />
            )}

            <Dialog open={isBillDetailsOpen} onOpenChange={setIsBillDetailsOpen}>
                <DialogContent className="max-w-[800px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-semibold border-b pb-3">Bill Details: {data.billId}</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-6 py-4">
                        {/* Bill Information & Payment Summary Side by Side */}
                        <div className="grid grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <h3 className="text-base font-semibold border-b pb-2">Bill Information</h3>
                                <div className="text-sm space-y-2">
                                    <div className="flex justify-between items-center">
                                        <dt className="text-muted-foreground">Status</dt>
                                        <dd className="font-medium">{data.status}</dd>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <dt className="text-muted-foreground">Bill Date</dt>
                                        <dd className="font-medium">{formatDate(data.billingDate, "dd MMM yyyy")}</dd>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <dt className="text-muted-foreground">Due Date</dt>
                                        <dd className="font-medium">{formatDate(data.dueDate, "dd MMM yyyy")}</dd>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <h3 className="text-base font-semibold border-b pb-2">Payment Summary</h3>
                                <div className="text-sm space-y-2">
                                    <div className="flex justify-between items-center">
                                        <dt className="text-muted-foreground">Total Amount</dt>
                                        <dd className="font-medium">₹{data.totalAmount}</dd>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <dt className="text-muted-foreground">Amount Received</dt>
                                        <dd className="font-medium">₹{data.amountReceived}</dd>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <dt className="text-muted-foreground">Pending Amount</dt>
                                        <dd className="font-medium">₹{data.pendingAmount}</dd>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Payment History */}
                        <div className="space-y-3">
                            <h3 className="text-base font-semibold border-b pb-2">Payment History</h3>
                            {data.paymentHistory && data.paymentHistory.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b">
                                                <th className="py-2 text-left text-sm font-semibold text-muted-foreground">Date</th>
                                                <th className="py-2 text-left text-sm font-semibold text-muted-foreground">Amount</th>
                                                <th className="py-2 text-left text-sm font-semibold text-muted-foreground">Mode</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.paymentHistory.map((payment, index) => (
                                                <tr key={index} className="border-b last:border-b-0">
                                                    <td className="py-3 text-sm">{formatDate(payment.date, "dd MMM yyyy")}</td>
                                                    <td className="py-3 text-sm">₹{payment.amount}</td>
                                                    <td className="py-3 text-sm capitalize">{payment.paymentMode}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground">No payment history available</p>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="space-y-3">
                            <div className="text-sm space-y-2">
                                <div className="flex justify-end gap-3">
                                    {role === 'ADMIN' && data.status !== "PAID" && (
                                        <Button
                                            onClick={() => {
                                                setIsBillDetailsOpen(false);
                                                setIsModalOpen(true);
                                            }}
                                            className="flex items-center gap-2"
                                        >
                                            <IndianRupee className="h-4 w-4" />
                                            Adjust Amount
                                        </Button>
                                    )}
                                    <Button
                                        variant="outline"
                                        onClick={downloadBillSummary}
                                        className="flex items-center gap-2"
                                    >
                                        <ArrowDownToLine className="h-4 w-4" />
                                        Download Bill Summary
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={handleDownloadLedger}
                                        className="flex items-center gap-2"
                                        disabled={isGeneratingPDF}
                                    >
                                        <ArrowDownToLine className="h-4 w-4" />
                                        {isGeneratingPDF ? 'Generating...' : 'Download Ledger'}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
