"use client";

import { OrderTable } from "@/components/composed/table/order-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    ORDER_STATUSES,
} from "@/constants/orders/options";
import { formatDate } from "@/lib/date-helper";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import React, { useState } from "react";
import { Discrepancy, ResolveWeightDiscrepancyPayload } from "@/api/admin/types";
import { capitalizeEachWord } from "@/helper";
import { Modal } from "@/components/modal";
import { Input } from "@/components/ui/input";
import { useAdminWeightDescripancyTable } from "../../hooks/use-admin-weight-discrepanct-table";
import NProgress from "nprogress";
import { adminApi } from "@/api/admin";
import { useMutation } from "@tanstack/react-query";
import { ApiResponse } from "@/api/common/types";
import { useToast } from "@/hooks/ui/use-toast";

type OrderStatus = (typeof ORDER_STATUSES)[number]["value"];

interface ShipmentStatusBadgeProps {
    status: OrderStatus;
}

export const statusColors: Record<
    OrderStatus,
    | "warning"
    | "primary-blue"
    | "default"
    | "secondary"
    | "success"
    | "destructive"
> = {
    // Updated type
    PENDING: "warning",
    READY_TO_DISPATCH: "primary-blue",
    MANIFEST: "default",
    IN_TRANSIT: "secondary",
    DELIVERED: "success",
    NOT_DELIVERED: "destructive",
};

export const ShipmentStatusBadge: React.FC<ShipmentStatusBadgeProps> = ({
    status,
}) => {
    const statusLabel =
        ORDER_STATUSES.find((s) => s.value === status)?.label || status;

    return (
        <Badge
            variant={statusColors[status]}
            className={`font-semibold border-none shadow-none`}
        >
            {statusLabel}
        </Badge>
    );
};

//TODO: In progress
const WeightDispensary: React.FC = () => {
    const {
        data,
        onColumnFiltersChange,
        onPaginationChange,
        columnFilters,
        sorting,
        setSorting,
        pagination,
        paginationInfo,
        isLoading,
        refetch
    } = useAdminWeightDescripancyTable();

    const { toast } = useToast();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [price, setPrice] = useState("");
    const [error, setError] = useState("");
    const [selectedRowData, setSelectedRowData] = useState<Discrepancy | null>(null); // Store the clicked row data

    const resetForm = () => {
        setPrice("");
        setError("");
    };
    const mutation = useMutation<
        ApiResponse<null>, // Type for the response
        Error,                 // Type for error
        { id: string; payload: ResolveWeightDiscrepancyPayload }
    >({
        mutationFn: ({ id, payload }) => adminApi.resolveWeightDiscrepancy(id, payload),
        onMutate: () => NProgress.start(),
        onSettled: () => NProgress.done(),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (error: any) => {
            const errorMessage =
                error.response?.data?.message ||
                "An error occurred. Please try again.";
            toast({
                title: "Oops!",
                description: errorMessage,
                variant: "destructive",
            });
            setPrice("");
        },
        onSuccess: () => {
            toast({
                title: "Success",
                description: "Weight discrepancy resolved successfully",
                variant: "primary",
            });
            setPrice("");
        },
    });


    const handleApprove = async () => {
        const payload = { price: price }
        if (selectedRowData?.orderId) {
            try {
                await mutation.mutateAsync({ id: selectedRowData.orderId, payload })
            } catch (err) {
                // Handle any additional errors if necessary
                console.error("Mutation error:", err);
            }
        }
        refetch();
        setIsModalOpen(false);
        setError("")
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value; // Get the input value
        setPrice(value); // Update the price state

        const decimalPattern = /^\d+\.\d+$/; // Pattern to match decimal values

        // Check if the input has a value and does not match the decimal pattern
        if (value && !decimalPattern.test(value)) {
            setError("Price must be a decimal value.");
        } else {
            setError(""); // Clear the error if the input is valid or empty
        }
    }

    const handleCancel = () => {
        resetForm();
        setIsModalOpen(false);
        setPrice('')
        setError("")
    };

    const handleApproveClick = (rowData: Discrepancy) => {
        setSelectedRowData(rowData); // Store the data of the clicked row
        setIsModalOpen(true); // Open the modal
    };

    const columns: ColumnDef<Discrepancy>[] = [
        {
            id: "index", // Unique identifier for the column
            header: "S.No", // Column header
            cell: ({ row }) => {
                // Display 1-based index
                return row.index + 1;
            },
            enableResizing: false, // Prevent resizing
            size: Math.max(String(data && data.length).length * 10, 50), // Dynamically calculate width
        },
        {
            id: "orderId", // Changed to kebab-case
            accessorKey: "orderId",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Order ID
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            enableResizing: true,
            size: 100,
        },
        {
            id: "party-name",
            accessorKey: "senderDetails.userName", // Changed to kebab-case
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Party Name
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => capitalizeEachWord(row.original.senderDetails.userName),
            enableResizing: true,
            size: 100,
        },
        {
            id: "Descripancy Date", // Change back to match dateFilterColumn
            accessorKey: "createdAt",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Descripancy Date
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) =>
                formatDate(row.original.createdAt),
            enableResizing: true,
            size: 100,
        },
        {
            id: "item value", // Changed to kebab-case
            accessorKey: "orderDetails.shipments.price",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Items Value
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) =>
                "$" + row.original.orderDetails.shipments.price,
            enableResizing: true,
            size: 100,
        },
        {
            id: "items",
            accessorKey: "orderDetails.shipments.item",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Items
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) =>
                row.original.orderDetails.shipments.items?.join(", ") || row.original.orderDetails.shipments.category.charAt(0).toUpperCase() + row.original.orderDetails.shipments.category.slice(1).toLowerCase(),
            enableResizing: true,
            size: 100,
        },
        {
            id: "Shipping AWB", // Changed to kebab-case
            accessorKey: "orderDetails.trackingNumber",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Shipping AWB
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) =>
                row.original.orderDetails.trackingNumber || 'N/A',
            enableResizing: true,
            size: 100,
        },
        {
            id: "Billable weight", // Changed to kebab-case
            accessorKey: "orderDetails.packageDimension.weight", // Assuming this key exists
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Billable weight
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => `${row.original.orderDetails?.billableWeight}g`,
            enableResizing: true,
            size: 100,
        },
        {
            id: "Charged weight", // Changed to kebab-case
            accessorKey: "orderDetails.billableWeight", // Assuming this key exists
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Charged weight
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: `100g`,
            enableResizing: true,
            size: 100,
        },
        {
            id: "Extra weight",
            accessorKey: "discrepancy",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Extra weight
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => {
                const billableWeight = row.original.orderDetails?.billableWeight;
                const baseWeight = 100; // 100gm in kg
                const extraWeight = (billableWeight ?? 0) > baseWeight ?
                    ((billableWeight ?? 0) - baseWeight).toFixed(2) : 0;
                return `${extraWeight}g`;
            },
            enableResizing: true,
            size: 100,
        },
        {
            id: "Extra Charges", // Changed to kebab-case
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Extra Charges
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => `₹${row.original.orderDetails.discrepancyCharge}`,
            enableResizing: true,
            size: 100,
        },
        {
            id: "status", // Changed to kebab-case
            accessorKey: "status",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Status
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => {
                const status = row.original.status || '-';
                return <ShipmentStatusBadge status={status} />;
            },
            enableResizing: true,
            size: 100,
        },
        {
            id: "action", // Changed to kebab-case
            header: "Action",
            cell: ({ row }) => {
                return (
                    <Button size='sm' onClick={() => handleApproveClick(row.original)}>Approve</Button>
                );
            },
            enableResizing: true,
            size: 100,
        },
    ];

    return (
        <div className="overflow-x-auto">
            {isModalOpen && (
                <Modal
                    title="Approve Weight Discrepancy"
                    modalContent={<> <div>
                        <p>Please Fill the Price to approve this Weight Discrepancy.</p>
                        <div className="mt-4">
                            <Input
                                type="number"
                                placeholder="Price you want to charge: ₹0.00"
                                value={price}
                                onChange={(e) => handleChange(e)}
                                className="mb-2"
                                required
                            />
                            {error && <p className="text-red-500">{error}</p>}
                        </div>

                        <div className="flex justify-end gap-2 mt-4">
                            <Button variant="outline" onClick={handleCancel}>
                                Cancel
                            </Button>
                            <Button onClick={handleApprove} disabled={price == "" || error != ''}>
                                Approve
                            </Button>
                        </div>
                    </div></>} // Not needed since we are using content
                    content={<></>}
                    open={isModalOpen}
                    setOpen={setIsModalOpen}
                />
            )}
            <OrderTable
                columns={columns}
                data={data || []}
                state={{
                    sorting,
                    columnFilters,
                    pagination,
                }}
                onSortingChange={setSorting}
                onColumnFiltersChange={onColumnFiltersChange}
                manualFiltering={true}
                manualSorting={false}
                manualPagination={true}
                pageCount={paginationInfo?.totalPages}
                onPaginationChange={onPaginationChange}
                rowCount={paginationInfo?.totalItems}
                isLoading={isLoading}
                filters={{
                    id: true,
                    date: true,
                    text: true,
                    channel: false,
                    exportCSV: true
                }}
                csvFilename='weight_descripancy'
                dateFilterColumn="Descripancy Date"
                idFilterColumn="orderId"
            />
        </div>
    );
};

export default WeightDispensary;
