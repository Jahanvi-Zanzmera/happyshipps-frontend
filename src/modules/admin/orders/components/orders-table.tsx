"use client";

import { Order } from "@/api/admin/types";
import { OrderTable } from "@/components/composed/table/order-table";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,   
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import ShippingForm from "@/modules/admin/orders/components/shipping-form";
import { ShipmentStatusBadge } from "@/modules/customers/orders/components/orders-table";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import React from "react";
import { useAdminOrderTable } from "../hooks/use-admin-order-table";

//TODO: In progress
const OrdersTable: React.FC = () => {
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
    } = useAdminOrderTable();

    const columns: ColumnDef<Order>[] = [
        {
            id: "service-name",
            accessorKey: "orderDetails.serviceName",
            header: "Service Name",
            enableResizing: true,
            size: 100,
            enableHiding: true,
        },
        {
            id: "id",
            accessorKey: "id",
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
            id: "orderDetails.orderDate",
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
                new Date(
                    row.getValue("orderDetails.orderDate")
                ).toLocaleString(),
            enableResizing: true,
            size: 100,
        },
        {
            id: "orderDetails.price",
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
            cell: ({ row }) => `$${row.original.orderDetails.price.toFixed(2)}`,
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
            id: "receiverDetails.name",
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
            id: "orderDetails.shipments.weight",
            accessorKey: "orderDetails.shipments.weight",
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
                `${row.getValue("orderDetails.shipments.weight")} kg`,
            enableResizing: true,
            size: 100,
        },
        {
            id: "orderDetails.shipmentStatus",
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
            id: "actions",
            header: "Action",
            cell: ({ row }) =>
                row.original.orderDetails.shipmentStatus ===
                "READY_TO_DISPATCH" ? (
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant="link" className="px-0">
                                Ship Now
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-[95%] xl:max-w-6xl sm:mx-0 rounded-md max-h-[85vh] overflow-y-scroll">
                            <DialogHeader>
                                <DialogTitle>Select Courier</DialogTitle>
                            </DialogHeader>
                            <DialogDescription>
                                Select a courier to ship the order
                            </DialogDescription>
                            <ShippingForm order={row.original} />
                        </DialogContent>
                    </Dialog>
                ) : (
                    "N/A"
                ),
            enableResizing: true,
            size: 100,
        },
    ];
 
    return (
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
    );
};

export default OrdersTable;
