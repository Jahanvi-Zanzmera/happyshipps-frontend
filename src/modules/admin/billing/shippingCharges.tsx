"use client";

import { adminApi } from "@/api/admin";
import { Order } from "@/api/orders/types";
import { OrderTable } from "@/components/composed/table/order-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    ORDER_STATUSES,
} from "@/constants/orders/options";
import { formatDate } from "@/lib/date-helper";
import { useShppingchargeTable } from "@/modules/admin/orders/hooks/use-shipping-charge-table";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import React, { useState } from "react";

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
const ShippingCharges: React.FC = () => {
    const [selectedTab, setSelectedTab] = useState<'Invoiced' | 'Unvoiced'>('Invoiced');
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
    } = useShppingchargeTable(selectedTab,selectedTab === "Invoiced"? adminApi.getShippingInvoicedCharge:adminApi.getShippingUnvoicedCharge,{});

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
            id: "party-name", // Changed to kebab-case
            accessorKey: "senderDetails.userName",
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
            id: "AWB-No", // Changed to kebab-case
            accessorKey: "orderDetails.trackingNumber",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    AWB No
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) =>
                row.original.orderDetails.trackingNumber || "-",
            enableResizing: true,
            size: 100,
        },
        {
            id: "Carrier",
            accessorKey: "orderDetails.shippingRate.selectedRate.rate.provider",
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
            id: "billableWeight", // Changed to kebab-case
            accessorKey: "orderDetails.billableWeight",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Billing Weight
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) =>
                `${row.original.orderDetails.billableWeight}g`,
            enableResizing: true,
            size: 100,
        },
        {
            id: "freightCharge", // Changed to kebab-case
            accessorKey: "orderDetails.freightCharge",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Total Freight Charge
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) =>
                `${row.original.orderDetails.freightCharge}`,
            enableResizing: true,
            size: 100,
        },
      
    ];
    const validData = data.filter((order) => order.id) as unknown as Order[];

    return (
        <div className="overflow-x-auto">
            <OrderTable
                columns={columns}
                data={validData}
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
                    date: true,
                    channel: false,
                    text:true
                }}
            >
                <div className="relative flex mr-4 text-[14px]">
                    <button
                        onClick={() => setSelectedTab('Invoiced')}
                        className={`relative pl-5 py-1 ml-1 rounded-lg transition-all duration-300 ease-in-out ${selectedTab === 'Invoiced'
                            ? 'bg-purple-500 text-white -mr-2 z-10 shadow-lg scale-105 pr-5'
                            : 'pr-7 bg-white border text-gray-700 '
                            }`}
                        style={{
                            marginRight: selectedTab === 'Invoiced' ? '-8px' : '0px', // Adjusts overlap
                            transition: 'transform 0.3s ease-in-out, background-color 0.3s ease-in-out, box-shadow 0.3s ease-in-out, margin 0.3s ease-in-out', // Smooth transition for each property
                        }}
                    >
                        Invoiced
                    </button>
                    <button
                        onClick={() => setSelectedTab('Unvoiced')}
                        className={`relative pr-5 py-1 rounded-lg transition-all duration-300 ease-in-out ${selectedTab === 'Unvoiced'
                            ? 'bg-purple-500 text-white -ml-2 z-10 shadow-lg scale-105 pl-5'
                            : 'bg-white border text-gray-700 pl-7'
                            }`}
                        style={{
                            marginLeft: selectedTab === 'Unvoiced' ? '-8px' : '0px', // Adjusts overlap
                            transition: 'transform 0.3s ease-in-out, background-color 0.3s ease-in-out, box-shadow 0.3s ease-in-out, margin 0.3s ease-in-out', // Smooth transition for each property
                        }}
                    >
                        Unvoiced
                    </button>
                </div>
            </OrderTable>
        </div>
    );
};

export default ShippingCharges;
