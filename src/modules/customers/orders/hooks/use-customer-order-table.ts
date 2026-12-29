import { formatDate } from "@/lib/date-helper";
import {
    ColumnFiltersState,
    OnChangeFn,
    PaginationState,
    SortingState,
    VisibilityState,
} from "@tanstack/react-table";
import { useState } from "react";
import { UseListUserOrdersParams, useUserOrders } from "./use-user-orders";

export const useCustomerOrderTable = (params?: UseListUserOrdersParams) => {
    const [rowSelection, setRowSelection] = useState({});

    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
        "Carrier": true,
    });

    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([
        {
            id: "status",
            value: params?.orderType,
        },
    ]);

    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });

    const [sorting, setSorting] = useState<SortingState>([]);

    const {
        orders,
        isLoading,
        refetch,
        pagination: paginationInfo,
    } = useUserOrders({
        userId: params?.userId || "",
        startDate: (
            columnFilters.find(
                (filter) => filter.id === "order-date"
            )?.value as { from: Date; to: Date }
        )?.from
            ? formatDate(
                (
                    columnFilters.find(
                        (filter) => filter.id === "order-date"
                    )?.value as { from: Date; to: Date }
                ).from
            )
            : undefined,
        endDate: (
            columnFilters.find(
                (filter) => filter.id === "order-date"
            )?.value as { from: Date; to: Date }
        )?.to
            ? formatDate(
                (
                    columnFilters.find(
                        (filter) => filter.id === "order-date"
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
        searchText: columnFilters.find((filter) => filter.id === "order-id")
            ?.value as string,
        page: pagination.pageIndex + 1,
        limit: pagination.pageSize,
        service: columnFilters.find((filter) => filter.id === "Carrier")?.value
            ? Array.isArray(columnFilters.find((filter) => filter.id === "Carrier")?.value)
                ? (columnFilters.find((filter) => filter.id === "Carrier")?.value as string[]).join(',')
                : columnFilters.find((filter) => filter.id === "Carrier")?.value as string
            : undefined,
        sort: "desc",
    });

    const onPaginationChange: OnChangeFn<PaginationState> = (getPayload) => {
        const payload = (getPayload as CallableFunction)(pagination);
        setPagination(payload);
        refetch();
        return payload;
    };

    const onColumnFiltersChange: OnChangeFn<ColumnFiltersState> = (
        getPayload
    ) => {
        const payload = (getPayload as CallableFunction)(columnFilters);
        setColumnFilters(payload);
        setPagination({ pageIndex: 0, pageSize: pagination.pageSize });
        refetch();
        return payload;
    };

    const onColumnVisibilityChange: OnChangeFn<VisibilityState> = (
        getPayload
    ) => {
        const payload = (getPayload as CallableFunction)(columnVisibility);
        setColumnVisibility(payload);
        refetch();
        return payload;
    };

    const forceRefresh = () => {
        setPagination({ ...pagination });
        refetch();
    };

    return {
        sorting,
        columnVisibility,
        rowSelection,
        columnFilters,
        pagination,
        onRowSelectionChange: setRowSelection,
        onColumnFiltersChange,
        onColumnVisibilityChange,
        onPaginationChange,
        setSorting: setSorting,
        data: orders,
        isLoading,
        paginationInfo,
        refetch: forceRefresh
    };
};
