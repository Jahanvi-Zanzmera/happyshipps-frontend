"use client";

import { Order } from "@/api/orders/types";
import { OrderTable } from "@/components/composed/table/order-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ORDER_STATUSES } from "@/constants/orders/options";
import { formatDate } from "@/lib/date-helper";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import React, { useState } from "react";
import { useCustomerOrderTable } from "@/modules/customers/orders/hooks/use-customer-order-table";
// import { TableActions } from "../store-orders/table-actions";
import { TableActions } from "./table-actions";
// import { TableActions } from "@/modules/customers/orders/components/store-orders/table-actions"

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
const PeningOrdersTable: React.FC = () => {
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
    } = useCustomerOrderTable({
        orderType: "PENDING",
        // pickupType: "PICKUP_DONE"
    });
    const [selectedIds, setSelectedIds] = useState<string[]>([]);

    const handleCheckboxChange = (orderId: string | undefined, isChecked: boolean) => {
        if (!orderId) return; // Exit if orderId is undefined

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
            // Select all order IDs
            const allIds = data.map(order => order.orderDetails.orderId).filter((id): id is string => id !== undefined);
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
            accessorKey: "orderId",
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
            cell: ({ row }) => (
                <div className="flex items-center">
                    <input
                        type="checkbox"
                        checked={row.original.orderDetails.orderId ? selectedIds.includes(row.original.orderDetails.orderId) : false}
                        onChange={(e) => handleCheckboxChange(row.original.orderDetails.orderId, e.target.checked)}
                        className="mr-2"
                    />
                    {row.original.orderDetails.orderId}
                </div>
            ),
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
                row.original.orderDetails.shipments.items?.join(", ") || row.original.orderDetails.shipments.category.charAt(0).toUpperCase() + row.original.orderDetails.shipments.category.slice(1).toLowerCase(),
            enableResizing: true,
            size: 100,
        },
        {
            id: "Consignee", 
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
                row.original.receiverDetails.name || "N/A",
            enableResizing: true,
            size: 100,
        },
        // {
        //     id: "Carrier", // New column for Consignee
        //     accessorKey: "orderDetails.serviceName", // Assuming this key exists
        //     enableHiding: true,
        //     header: ({ column }) => (
        //         <Button
        //             variant="ghost"
        //             className="px-0 hover:bg-transparent"
        //             onClick={() =>
        //                 column.toggleSorting(column.getIsSorted() === "asc")
        //             }
        //         >
        //             Carrier
        //             <ArrowUpDown className="ml-2 h-4 w-4" />
        //         </Button>
        //     ),
        //     cell: ({ row }) => { return row.original.orderDetails.serviceName || '-' },
        //     enableResizing: true,
        //     size: 150,
        // },
        // {
        //     id: "Service", // New column for Consignee
        //     accessorKey: "orderDetails.shippingRate.selectedRate.service", // Assuming this key exists
        //     enableHiding: true,
        //     header: ({ column }) => (
        //         <Button
        //             variant="ghost"
        //             className="px-0 hover:bg-transparent"
        //             onClick={() =>
        //                 column.toggleSorting(column.getIsSorted() === "asc")
        //             }
        //         >
        //             Service
        //             <ArrowUpDown className="ml-2 h-4 w-4" />
        //         </Button>
        //     ),
        //     cell: ({ row }) => { return row.original.orderDetails.shippingRate.selectedRate.service || '-' },
        //     enableResizing: true,
        //     size: 150,
        // },
        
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
                `${row.original.orderDetails.packageDimension.weight}g`,
            enableResizing: true,
            size: 100,
        },
        // {
        //     id: "user-label-price", // New column for User Label Price
        //     accessorKey: "orderDetails.price", // Assuming this key exists
        //     enableHiding: true,
        //     header: ({ column }) => (
        //         <Button
        //             variant="ghost"
        //             className="px-0 hover:bg-transparent"
        //             onClick={() =>
        //                 column.toggleSorting(column.getIsSorted() === "asc")
        //             }
        //         >
        //             User Label Price
        //             <ArrowUpDown className="ml-2 h-4 w-4" />
        //         </Button>
        //     ),
        //     cell: ({ row }) => `₹${row.original.orderDetails.price.toFixed(2)}`, // TODO: missing in payload
        //     enableResizing: true,
        //     size: 100,
        // },
        // {
        //     id: "weight-discrepancy-status",
        //     accessorKey: "orderDetails.discrepancyStatus",
        //     enableHiding: true,
        //     header: ({ column }) => (
        //         <Button
        //             variant="ghost"
        //             className="px-0 hover:bg-transparent"
        //             onClick={() =>
        //                 column.toggleSorting(column.getIsSorted() === "asc")
        //             }
        //         >
        //             Weight Discrepancy Status
        //             <ArrowUpDown className="ml-2 h-4 w-4" />
        //         </Button>
        //     ),
        //     cell: ({ row }) => {
        //         const status = row.original.orderDetails.discrepancyStatus;
        //         if (!status) return '-';

        //         if (status === 'PENDING') {
        //             return 'Discrepancy Found';
        //         }

        //         // Convert NO_DISCREPANCY to "No Discrepancy"
        //         return status
        //             .split('_')
        //             .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        //             .join(' ');
        //     },
        //     enableResizing: true,
        //     size: 100,
        // },
        {
            id: "note", // Changed to kebab-case
            accessorKey: "orderDetails.note", // Assuming this key exists
            enableHiding: true,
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
            cell: ({ row }) => { return row.original.orderDetails.note || '-' }, // TODO: missing in payload
            enableResizing: true,
            size: 100,
        },
        // {
        //     id: "order-tags",
        //     accessorKey: "orderDetails.orderType",
        //     enableHiding: true,
        //     header: ({ column }) => (
        //         <Button
        //             variant="ghost"
        //             className="px-0 hover:bg-transparent"
        //             onClick={() =>
        //                 column.toggleSorting(column.getIsSorted() === "asc")
        //             }
        //         >
        //             Order Type
        //             <ArrowUpDown className="ml-2 h-4 w-4" />
        //         </Button>
        //     ),
        //     cell: ({row}) => {
        //         const status = row.original.orderDetails.shipmentStatus;
        //         if (status === 'READY_TO_PICKUP') return 'Advanced';
        //         if (status === 'MANIFEST') return 'System';
        //         return '-';
        //     },
        //     enableResizing: true,
        //     size: 100,
        // },
        {
            id: "status", // Changed to kebab-case
            accessorKey: "orderDetails.shipmentStatus",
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
                const status = row.original.orderDetails.shipmentStatus;
                return <ShipmentStatusBadge status={status} />;
            },
            enableResizing: true,
            size: 100,
        },
        {
            id: "action", // Changed to kebab-case
            enableHiding: true,
            header: "Action",
            cell: ({ row }) => {
                return (
                    <TableActions data={row.original} refetch={refetch}/> // Pass the original row data
                )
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
                filters={{
                    id: true,
                    date: true,
                    text:true,
                    channel: false,
                    exportCSV: false,
                    markManual: false,
                    isDelete:true,
                }}
                selectedIds={selectedIds}
                setSelectedIds={setSelectedIds}
                refetch={refetch}
            />
        </div>
    );
};

export default PeningOrdersTable;
