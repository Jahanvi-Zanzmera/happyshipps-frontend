"use client";

import { Order } from "@/api/admin/types";
import { OrderTable } from "@/components/composed/table/order-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ORDER_STATUSES } from "@/constants/orders/options";
import { formatDate } from "@/lib/date-helper";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import React, { useState } from "react";
import { useAdminOrderTable } from "../../hooks/use-admin-order-table";
import { TableActions } from "./table-actions";

type OrderStatus = (typeof ORDER_STATUSES)[number]["value"];

interface ShipmentStatusBadgeProps {
    status: OrderStatus;
    label?: string;
}
export interface OrderSelection {
    userOrderId?: string | undefined;
};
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
    PICKUP_SCHEDULE: "warning",
    PICKUP_DONE: "success",
};

export const ShipmentStatusBadge: React.FC<ShipmentStatusBadgeProps> = ({
    status,
    label
}) => {
    const statusLabel = label ||
        ORDER_STATUSES.find((s) => s.value === status)?.label ||
        status;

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
const GeneratedOrdersTable: React.FC = () => {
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
        refetch
    } = useAdminOrderTable({
        orderType: "ORDER_GENERATED",
    });
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const handleCheckboxChange = (userOrderId: string | undefined, isChecked: boolean) => {
        if (!userOrderId) return; // Exit if either is undefined

        setSelectedIds((prevSelected) => {
            if (isChecked) {
                return [...prevSelected, userOrderId];
            } else {
                return prevSelected.filter(id => id !== userOrderId);
            }
        });
    };

    const handleSelectAllChange = (isChecked: boolean) => {
        if (isChecked) {
            // Select all order IDs with userOrderIds
            const allIds = data.map(order => order.orderDetails.userOrderId).filter((id): id is string => id !== undefined);
            setSelectedIds(allIds);
        } else {
            // Deselect all
            setSelectedIds([]);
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
            enableHiding: true,
        },
        {
            id: "order-id", // Changed to kebab-case
            accessorKey: "orderDetails.userOrderId",
            enableHiding: true,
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
                            checked={row.original.orderDetails.userOrderId ? selectedIds.includes(row.original.orderDetails.userOrderId) : false}
                            onChange={(e) =>
                                handleCheckboxChange(
                                    row.original.orderDetails.userOrderId,
                                    e.target.checked
                                )
                            }
                            className="mr-2"
                        />
                        {row.original.orderDetails.userOrderId}
                    </div>
                );
            },
            enableResizing: true,
            size: 100,
        },
        {
            id: "party-name", // New column for Party Name
            accessorKey: "senderDetails.userName", // Assuming this key exists
            enableHiding: true,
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
            enableResizing: true,
            size: 100,
        },
        {
            id: "order-date", // Changed to kebab-case
            accessorKey: "orderDetails.orderDate",
            enableHiding: true,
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
            id: "shipping-date",
            accessorKey: "orderDetails.shippingDate",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Shipping Date
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => {
                const shippingDate = row.original.orderDetails.shippingDate;
                return shippingDate ? formatDate(shippingDate, "dd MMM yyyy") : '-';
            },
            enableResizing: true,
            size: 100,
        },
        {
            id: "amount", // Changed to kebab-case
            accessorKey: "orderDetails.shipments.price",
            enableHiding: true,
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
            cell: ({ row }) =>
                row.original.orderDetails.shipments?.price
                    ? `₹${row.original.orderDetails.shipments.price.toFixed(2)}`
                    : '-',
            enableResizing: true,
            size: 100,
        },
        {
            id: "items",
            accessorKey: "orderDetails.shipments.item",
            enableHiding: true,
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
                row.original.orderDetails.shipments?.items?.join(", ") || row.original.orderDetails.shipments?.category?.charAt(0).toUpperCase() + row.original.orderDetails.shipments?.category?.slice(1).toLowerCase(),
            enableResizing: true,
            size: 100,
        },
        {
            id: "consignee", // New column for Consignee
            accessorKey: "receiverDetails.name", // Assuming this key exists
            enableHiding: true,
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Consignee
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) =>
                row.original.receiverDetails?.name || row.original.orderDetails.consignee,
            enableResizing: true,
            size: 100,
        },
        {
            id: "Carrier", // New column for Consignee
            accessorKey: "orderDetails.serviceName", // Assuming this key exists
            enableHiding: true,
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Carrier
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => { return row.original.orderDetails.serviceName || '-' },
            enableResizing: true,
            size: 150,
        },
        {
            id: "Service",
            accessorKey: "orderDetails.orderData.shipments.selectedRate.service",
            enableHiding: true,
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Service
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => {
                return row.original.orderDetails.orderData.shipments[0]?.selectedRate?.service || row.original.orderDetails.selectedService.service
            },
            enableResizing: true,
            size: 150,
        },
        {
            id: "weight", // Changed to kebab-case
            accessorKey: "orderDetails.packageDimension.weight",
            enableHiding: true,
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
                `${row.original.orderDetails.packageDimension?.weight}g`,
            enableResizing: true,
            size: 100,
        },
        {
            id: "user-label-price", // New column for User Label Price
            accessorKey: "orderDetails.userOrderPrice", // Assuming this key exists
            enableHiding: true,
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    User Label Price
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => `₹${row.original.orderDetails.userOrderPrice}`, // TODO: missing in payload
            enableResizing: true,
            size: 100,
        },
        {
            id: "admin-label-price",
            accessorKey: "orderDetails.price",
            enableHiding: true,
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Admin Label Price
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => {
                return row.original.orderDetails.orderType === "MANUAL"
                    ? "-"
                    : `$${row.original.orderDetails.price.toFixed(2)}`;
            },
            enableResizing: true,
            size: 100,
        },
        {
            id: "tracking-id", // New column for Tracking ID
            accessorKey: "orderDetails.trackingId", // Assuming this key exists
            enableHiding: true,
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
            cell: ({ row }) => `${row.original.orderDetails.trackingNumber || '-'}`,
            enableResizing: true,
            size: 100,
        },
        {
            id: "edd-date", // New column for EDD Date
            accessorKey: "orderDetails.orderData.shipments.selectedRate.estimatedDays", // Assuming this key exists
            enableHiding: true,
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    EDD Date
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => {
                return  row.original.orderDetails.selectedService.estimatedDays
            },
            enableResizing: true,
            size: 100,
        },
        {
            id: "order-tags", // New column for Advance/System/Manual Order tags
            accessorKey: "orderDetails.orderType", // Assuming this key exists
            enableHiding: true,
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Order Type
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => { return row.original.orderDetails.orderType || '-' },
            enableResizing: true,
            size: 100,
        },
        {
            id: "status", // Changed to kebab-case
            accessorKey: "orderDetails.pickupStatus",
            enableHiding: true,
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
                const status = row.original.orderDetails.pickupStatus;
                const displayStatus = status === "PICKUP_SCHEDULE"
                    ? "READY FOR PICKUP"
                    : status === "PICKUP_DONE"
                        ? "PICKUP DONE"
                        : status;
                return <ShipmentStatusBadge status={status} label={displayStatus} />;
            },
            enableResizing: true,
            size: 100,
        },
        {
            id: "action", // Changed to kebab-case
            header: "Action",
            enableHiding: true,
            cell: ({ row }: { row: { original: Order } }) => (
                <TableActions data={row.original} refetch={refetch} /> // Pass the original row data
            ),
            enableResizing: true,
            size: 100,
        },
    ];

    return (
        <div className="">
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
                onRowSelectionChange={onRowSelectionChange}
                onColumnFiltersChange={onColumnFiltersChange}
                onColumnVisibilityChange={onColumnVisibilityChange}
                onSortingChange={setSorting}
                manualFiltering={true}
                manualSorting={false}
                manualPagination={true}
                pageCount={paginationInfo?.totalPages}
                onPaginationChange={onPaginationChange}
                rowCount={paginationInfo?.totalItems}
                isLoading={isLoading}
                filters={{
                    id: true,
                    channel: true,
                    date: true,
                    text: true,
                    manifestOrder: true,
                    isCancelled: true,
                    bulkLabelDownload: true,
                    bulkOrderImport: true,
                    isDelete:true,
                    
                }}
                selectedIds={selectedIds}
                setSelectedIds={setSelectedIds}
                refetch={refetch}
            />
        </div>
    );
};

export default GeneratedOrdersTable;
