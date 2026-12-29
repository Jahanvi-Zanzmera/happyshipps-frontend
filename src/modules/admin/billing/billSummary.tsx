"use client";

import React, { useEffect } from "react";
import { BillingData } from "@/api/users/types";
import { OrderTable } from "@/components/composed/table/order-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    ORDER_STATUSES,
} from "@/constants/orders/options";
import { formatDate } from "@/lib/date-helper";
import { useAdminBillingTable } from "@/modules/admin/orders/hooks/use-admin-billing";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import { adminApi } from "@/api/admin";
import { TableActions } from "./table-action";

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
const BillSummary: React.FC = () => {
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
    } = useAdminBillingTable("billing", adminApi.getBillingSummary);

    useEffect(() => {
        const generateBill = async () => {
            try {
                await adminApi.generateBilling();
                // After generating billing, refresh the table data
                refetch();
            } catch (error) {
                console.error("Error generating billing:", error);
            }
        };

        generateBill();
    }, []); // Run once when component mounts

    const columns: ColumnDef<BillingData>[] = [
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
            id: "billingId", // Changed to kebab-case
            accessorKey: "billId",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Billing Id
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            enableResizing: true,
            size: 100,
        },
        {
            id: "party-name", // Changed to kebab-case
            accessorKey: "billedTo.userName",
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
            id: "billing-date", // Changed to kebab-case
            accessorKey: "billingDate",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Date
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) =>
                formatDate(row.original.billingDate, "dd MMM yyyy"),
            enableResizing: true,
            size: 100,
        },
        {
            id: "due-date", // Changed to kebab-case
            accessorKey: "dueDate",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Due Date
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) =>
                formatDate(row.original.dueDate, "dd MMM yyyy"),
            enableResizing: true,
            size: 100,
        },
        {
            id: "receive-date", // Changed to kebab-case
            accessorKey: "receiveDate",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Receive Date
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => {
                if (row.original.amountReceived === 0) return "-";

                if (row.original.paymentHistory && row.original.paymentHistory.length > 0) {
                    // Sort payments by date (descending) and take the most recent one
                    const sortedPayments = [...row.original.paymentHistory].sort((a, b) =>
                        new Date(b.date).getTime() - new Date(a.date).getTime()
                    );

                    return formatDate(sortedPayments[0].date, "dd MMM yyyy");
                }

                return "-";
            },
            enableResizing: true,
            size: 100,
        },

        {
            id: "amount", // Changed to kebab-case
            accessorKey: "payableAmount",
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
                row.original.payableAmount ? Number(row.original.payableAmount).toFixed(2) : "-",
            enableResizing: true,
            size: 100,
        },
        {
            id: "amount-received", // Changed to kebab-case
            accessorKey: "amountReceived",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Amount Received
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) =>
                row.original.amountReceived ? Number(row.original.amountReceived).toFixed(2) : "-",
            enableResizing: true,
            size: 100,
        },
        {
            id: "outstanding", // Changed to kebab-case
            accessorKey: "pendingAmount",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Outstanding
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) =>
                row.original.pendingAmount || 0,
            enableResizing: true,
            size: 100,
        },
        {
            id: "paymentMode", // Changed to kebab-case
            accessorKey: "paymentMode",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Payment Mode
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => {
                if (row.original.paymentHistory && row.original.paymentHistory.length > 0) {
                    // Sort payments by date (descending) and take the most recent one
                    const sortedPayments = [...row.original.paymentHistory].sort((a, b) =>
                        new Date(b.date).getTime() - new Date(a.date).getTime()
                    );

                    return sortedPayments[0].paymentMode;
                }

                return '-';
            },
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
                const status = row.original.status;
                return <ShipmentStatusBadge status={status} />;
            },
            enableResizing: true,
            size: 100,
        },
        {
            id: "action",
            header: "Action",
            cell: ({ row }: { row: { original: BillingData } }) => (
                <TableActions
                    data={row.original}
                    refetch={refetch}
                    role="ADMIN"
                />
            ),
            enableResizing: true,
            size: 100,
        },



    ];

    // const transformedData: BillingData[] = data?.map((order:BillingData) => ({
    //     billingPeriod: order.billingPeriod ?? "",  // Replace with appropriate transformation or default value
    //     billId: order.id, // Map from `order` to `BillingData` field
    //     user: order.user, // Ensure `order.user` is compatible with `BillingData.user`
    //     billingDate: order.billingDate ?? "", // Provide a fallback or default if necessary
    //     dueDate: order.dueDate ?? "", // Provide a fallback if `dueDate` is not present in `Order`
    //     services: order.services ?? [], // Adjust as necessary
    //     totalAmount: order.totalAmount ?? 0, // Map other fields with defaults if necessary
    //     status: order.status ?? "PENDING",
    //     createdAt: order.createdAt ?? "",
    //     updatedAt: order.updatedAt ?? "",
    //     // Add any other required fields and default values as necessary
    // }));

    return (
        <div className="overflow-x-auto">
            <OrderTable
                columns={columns}
                data={data || []}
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
                    text: true,
                    channel: false,
                }}
                dateFilterColumn="billing-date"
                idFilterColumn="billingId"
            />

        </div>
    );
};

export default BillSummary;
