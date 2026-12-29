"use client";

import { Order } from "@/api/orders/types";
import { OrderTable } from "@/components/composed/table/order-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ORDER_STATUSES } from "@/constants/orders/options";
import { formatDate } from "@/lib/date-helper";
import {
  ColumnDef
} from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import React from "react";
import { useCustomerOrderTable } from "../../hooks/use-customer-order-table";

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
const DeliveredOrdersTable: React.FC<{ userId: string }> = ({ userId }) => {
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
        orderType: "DELIVERED",
    });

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
        {
            id: "order-id", // Changed to kebab-case
            accessorKey: "orderDetails.orderId",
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
            cell: ({ row }) => row.original.orderDetails.trackingNumber || "N/A", // TODO: missing data
            enableResizing: true,
            size: 100,
        },
        {
            id: "amount", // Changed to kebab-case
            accessorKey: "orderDetails.price",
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
            id: "delivered-date", // Changed to kebab-case
            accessorKey: "orderDetails.deliveredDate", // Assuming this key exists
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Delivered Date
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => `${row.original.orderDetails?.shippingRate?.selectedRate?.estimatedDays || 'N/A'}`,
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
            />
        </div>
    );
};

export default DeliveredOrdersTable;
