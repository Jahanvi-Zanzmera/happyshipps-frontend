import { AdminOrderQueryFilters } from "@/api/admin/types";
import { formatDate } from "@/lib/date-helper";
import {
    ColumnFiltersState,
    OnChangeFn,
    PaginationState,
    SortingState,
    VisibilityState,
} from "@tanstack/react-table";
import { useState } from "react";
import { useShippingCharges } from "./user-shipping-charge";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const useAdminBillingTable = (type: string, apiFunc: (params: AdminOrderQueryFilters) => Promise<any>, params?: AdminOrderQueryFilters) => {
    const [rowSelection, setRowSelection] = useState({});

    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
        "service-name": false,
    });

    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([
        {
            id: "shipment-status",
            value: params?.orderType,
        },
    ]);

    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });

    const [sorting, setSorting] = useState<SortingState>([]);
    const apiParams = {
        startDate: (
            columnFilters.find((filter) => filter.id === "billing-date")
                ?.value as { from: Date; to: Date }
        )?.from
            ? formatDate(
                (
                    columnFilters.find((filter) => filter.id === "billing-date")
                        ?.value as { from: Date; to: Date }
                ).from
            )
            : undefined,
        endDate: (
            columnFilters.find((filter) => filter.id === "billing-date")
                ?.value as { from: Date; to: Date }
        )?.to
            ? formatDate(
                (
                    columnFilters.find((filter) => filter.id === "billing-date")
                        ?.value as { from: Date; to: Date }
                ).to
            )
            : undefined,
        searchText: columnFilters.find((filter) => filter.id === "billingId")
            ?.value as string || undefined,
        page: pagination.pageIndex + 1,
        limit: pagination.pageSize,
        sort: "desc",
        ...params // Merge any additional params passed to the hook
    }

    const {
        orders,
        isLoading,
        refetch,
        pagination: paginationInfo,
    } = useShippingCharges(type, apiParams, apiFunc);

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
        refetch
    };
};
