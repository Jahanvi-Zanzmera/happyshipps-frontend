"use client";

import { Order } from "@/api/orders/types";
import { OrderTable } from "@/components/composed/table/order-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ORDER_STATUSES } from "@/constants/orders/options";
import { formatDate } from "@/lib/date-helper";
import ShippingForm from "@/modules/customers/orders/components/shipping-form";
import { useUserOrders } from "@/modules/customers/orders/hooks/use-user-orders";
import {
  ColumnDef,
  ColumnFiltersState,
  PaginationState,
  SortingState,
  VisibilityState,
} from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import React from "react";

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
  ORDER_GENERATED: "secondary",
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
const OrdersTable: React.FC<{ userId: string }> = ({ userId }) => {
  const [rowSelection, setRowSelection] = React.useState({});

  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});

  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );

  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [sorting, setSorting] = React.useState<SortingState>([]);

  const {
    orders,
    isLoading,
    refetch,
    pagination: paginationInfo,
  } = useUserOrders({
    userId: userId,
    startDate: (
      columnFilters.find((filter) => filter.id === "orderDetails.orderDate")
        ?.value as { from: Date; to: Date }
    )?.from
      ? formatDate(
          (
            columnFilters.find(
              (filter) => filter.id === "orderDetails.orderDate"
            )?.value as { from: Date; to: Date }
          ).from
        )
      : undefined,
    endDate: (
      columnFilters.find((filter) => filter.id === "orderDetails.orderDate")
        ?.value as { from: Date; to: Date }
    )?.to
      ? formatDate(
          (
            columnFilters.find(
              (filter) => filter.id === "orderDetails.orderDate"
            )?.value as { from: Date; to: Date }
          ).to
        )
      : undefined,
    orderType:
      (columnFilters.find(
        (filter) => filter.id === "status"
      )?.value as string) === "ALL"
        ? undefined
        : (columnFilters.find(
            (filter) => filter.id === "status"
          )?.value as string),
    orderId: columnFilters.find(
      (filter) => filter.id === "orderDetails.orderId"
    )?.value as string,
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    sort: "desc",
  });

  React.useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    refetch();
  }, [columnFilters, refetch]);

  React.useEffect(() => {
    refetch();
  }, [pagination, refetch]);

  const columns: ColumnDef<Order>[] = [
    {
      id: "orderDetails.orderId",
      accessorKey: "orderDetails.orderId",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="px-0 hover:bg-transparent"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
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
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Order Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) =>
        new Date(row.getValue("orderDetails.orderDate")).toLocaleString(),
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
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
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
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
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
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Weight
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => `${row.getValue("orderDetails.shipments.weight")} kg`,
      enableResizing: true,
      size: 100,
    },
    {
      id: "status",
      accessorKey: "orderDetails.shipmentStatus",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="px-0 hover:bg-transparent"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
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
        row.original.orderDetails.shipmentStatus === "PENDING" ? (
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
    <div className="overflow-x-auto">
      <OrderTable
        columns={columns}
        data={orders}
        state={{
          sorting,
          columnVisibility,
          rowSelection,
          columnFilters,
          pagination,
        }}
        onRowSelectionChange={setRowSelection}
        onColumnFiltersChange={setColumnFilters}
        onColumnVisibilityChange={setColumnVisibility}
        onSortingChange={setSorting}
        manualFiltering={true}
        manualSorting={false}
        manualPagination={true}
        pageCount={paginationInfo?.totalPages}
        onPaginationChange={setPagination}
        rowCount={paginationInfo?.totalItems}
        isLoading={isLoading}
      />
    </div>
  );
};

export default OrdersTable;
