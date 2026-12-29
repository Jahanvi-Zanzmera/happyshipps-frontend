"use client";

import { Order } from "@/api/orders/types";
import { OrderTable } from "@/components/composed/table/order-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DISCREPANCY_STATUS_OPTIONS, ORDER_STATUSES } from "@/constants/orders/options";
import { formatDate } from "@/lib/date-helper";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import React, { useState } from "react";
import { useCustomerOrderTable } from "../../hooks/use-customer-order-table";
import { TableActions } from "./table-actions";
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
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
    GENERATED: "default",
    RETURNED: "destructive",
    READY_TO_PICKUP: "primary-blue",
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
const RFPOrdersTable: React.FC<{ userId: string }> = ({ userId }) => {
    const {
        data,
        onColumnFiltersChange,
        onColumnVisibilityChange,
        onPaginationChange,
        columnFilters,
        columnVisibility,
        sorting,
        setSorting,
        rowSelection,
        pagination,
        onRowSelectionChange,
        paginationInfo,
        isLoading,
    } = useCustomerOrderTable({
        userId,
        orderType: "READY_TO_PICKUP",
    });

    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const { toast } = useToast();

    const handleCheckboxChange = (orderId: string | undefined, isChecked: boolean) => {
        if (!orderId) return; // Exit if either is undefined

        setSelectedIds((prevSelected) => {
            if (isChecked) {
                return [...prevSelected, orderId];
            } else {
                return prevSelected.filter(id => id !== orderId);
            }
        });

    };

    const handleSelectAllChange = (isChecked: boolean) => {
        if (isChecked) {
            // Select all order IDs with userOrderIds
            const allIds = data.map(order => order.orderDetails.orderId).filter((id): id is string => id !== undefined);
            setSelectedIds(allIds);
        } else {
            // Deselect all
            setSelectedIds([]);
        }
    };

    const handleUserBulkDownload = async (orders: Order[]) => {
        try {
            const zip = new JSZip();
            // Log for debugging
            const selectedOrders = orders.filter(order => {
                return selectedIds.includes(order.orderDetails.orderId) &&
                    order.orderDetails.labelUrl;
            });

            if (selectedOrders.length === 0) {
                toast({
                    title: "No Labels Available",
                    description: "No valid labels found for download",
                    variant: "destructive",
                });
                return;
            }

            // Add each label to the zip
            const fetchPromises = selectedOrders.map(async (order) => {
                try {
                    // First try to get the image with credentials
                    const response = await fetch(order.orderDetails.labelUrl!, {
                        method: 'GET',
                        credentials: 'include',
                        headers: {
                            'Accept': '*/*',
                            'Access-Control-Allow-Origin': '*',
                        }
                    });

                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }

                    const blob = await response.blob();
                    zip.file(`label-${order.orderDetails.orderId}.png`, blob);
                } catch (error) {
                    console.error(`Error fetching label for order ${order.orderDetails.orderId}:`, error);
                    // Show error in toast
                    toast({
                        title: "Error",
                        description: `Failed to download label for order ${order.orderDetails.orderId}`,
                        variant: "destructive",
                    });
                }
            });

            await Promise.all(fetchPromises);

            // Generate and download zip
            const content = await zip.generateAsync({ type: "blob" });
            saveAs(content, "shipping-labels.zip");

            setSelectedIds([]);
            toast({
                title: "Success",
                description: "Labels downloaded successfully",
                variant: "primary",
            });
        } catch (error) {
            console.error('Error downloading labels:', error);
            toast({
                title: "Error",
                description: "Failed to download labels",
                variant: "destructive",
            });
        }
    };

    const columns: ColumnDef<Order>[] = [
        {
            id: "index", // Unique identifier for the column
            header: "S.No", // Column header
            cell: ({ row }) => {
                // Display 1-based index
                return row.index + 1;
            },
            enableResizing: false, // Prevent resizing
            size: Math.max(String(data.length).length * 10, 50), // Dynamically calculate width
        },
        // {
        //     id: "order-id", // Changed to kebab-case
        //     accessorKey: "orderDetails.orderId",
        //     header: ({ column }) => (
        //         <Button
        //             variant="ghost"
        //             className="px-0 hover:bg-transparent"
        //             onClick={() =>
        //                 column.toggleSorting(column.getIsSorted() === "asc")
        //             }
        //         >
        //             Order ID
        //             <ArrowUpDown className="ml-2 h-4 w-4" />
        //         </Button>
        //     ),
        //     enableResizing: true,
        //     size: 100,
        // },
        {
            id: "order-id", // Changed to kebab-case
            accessorKey: "orderDetails.orderId",
            header: ({ column }) => (
                <>
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={selectedIds.length === data.length && data.length > 0}
                            onChange={(e) => handleSelectAllChange(e.target.checked)}
                            className="mr-2"
                        />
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
                    </div>
                </>
            ),
            cell: ({ row }) => {
                return (
                    <div className="flex items-center">
                        <input
                            type="checkbox"
                            checked={row.original.orderDetails.orderId ? selectedIds.includes(row.original.orderDetails.orderId) : false}
                            onChange={(e) =>
                                handleCheckboxChange(
                                    row.original.orderDetails.orderId,
                                    e.target.checked
                                )
                            }
                            className="mr-2"
                        />
                        {row.original.orderDetails.orderId}
                    </div>
                );
            },
            enableResizing: true,
            size: 100,
        },
        {
            id: "order-date", // Changed to kebab-case
            accessorKey: "orderDetails.orderDate",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Order Date
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) =>
                formatDate(row.original.orderDetails.orderDate, "dd MMM yyyy"),
            enableResizing: true,
            size: 100,
        },
        {
            id: "amount", // Changed to kebab-case
            accessorKey: "orderDetails.shipments.price",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Amount
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => `₹${row.original.orderDetails.shipments.price.toFixed(2)}`,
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
            id: "customer", // Changed to kebab-case
            accessorKey: "receiverDetails.name",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Customer
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            enableResizing: true,
            size: 100,
        },
        {
            id: "weight", // Changed to kebab-case
            accessorKey: "orderDetails.packageDimension.weight",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Weight
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) =>
                `${row.original.orderDetails.packageDimension.weight}g`,
            enableResizing: true,
            size: 100,
        },
        {
            id: "weight-discrepancy-status", // Changed to kebab-case
            accessorKey: "orderDetails.discrepancyStatus", // Assuming this key exists
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Weight Discrepancy Status
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => {
                const discrepancyStatus = row.original.orderDetails.discrepancyStatus;
                const statusOption = DISCREPANCY_STATUS_OPTIONS.find(
                    (option) => option.value === discrepancyStatus
                );

                // Customize the label based on the discrepancy status
                if (statusOption) {
                    return discrepancyStatus === "NO_DISCREPANCY"
                        ? "No Discrepancy"
                        : "Discrepancy Found";
                }

                return "N/A";
            },
            enableResizing: true,
            size: 100,
        },
        {
            id: "tracking-id", // Changed to kebab-case
            accessorKey: "orderDetails.trackingNumber", // Assuming this key exists
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Tracking ID
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => `${row.original.orderDetails.trackingNumber || '-'}`, //TODO: missing data
            enableResizing: true,
            size: 100,
        },
        {
            id: "note", // Changed to kebab-case
            accessorKey: "orderDetails.note", // Assuming this key exists
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Note
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => `${row.original.orderDetails.note || '-'}`,
            // TODO: missing in payload
            enableResizing: true,
            size: 100,
        },
        {
            id: "status", // Changed to kebab-case
            accessorKey: "orderDetails.shipmentStatus",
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
                const status = row.original.orderDetails.shipmentStatus;
                return <ShipmentStatusBadge status={status} />;
            },
            enableResizing: true,
            size: 100,
        },
        {
            id: "action", // Changed to kebab-case
            header: "Action",
            cell: ({ row }) => {
                return <TableActions data={row.original} />;
            },

            enableResizing: true,
            size: 100,
        },
    ];

    return (
        <div className="overflow-x-auto">
            <OrderTable
                columns={columns}
                data={data}
                state={{
                    sorting,
                    columnVisibility,
                    rowSelection,
                    columnFilters,
                    pagination,
                }}
                filters={{
                    id: true,
                    channel: false,
                    date: true,
                    text: true,
                    userBulkLabelDownload: true,
                }}
                onRowSelectionChange={onRowSelectionChange}
                onColumnFiltersChange={onColumnFiltersChange}
                onColumnVisibilityChange={onColumnVisibilityChange}
                onSortingChange={setSorting}
                manualFiltering={true}
                manualSorting={false}
                manualPagination={true}
                selectedIds={selectedIds}
                setSelectedIds={setSelectedIds}
                pageCount={paginationInfo?.totalPages}
                onPaginationChange={onPaginationChange}
                rowCount={paginationInfo?.totalItems}
                isLoading={isLoading}
                userBulkLabelDownload={handleUserBulkDownload}
            />
        </div>
    );
};

export default RFPOrdersTable;
